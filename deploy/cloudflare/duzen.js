// Şifreli düzenleme: CV dosyalarını GitHub'daki depoda okur ve yazar.
// Secret GH_TOKEN: yalnızca hakanerbasss/cv deposuna "Contents: Read and write" izinli token.
// Her kayıt ayrı bir commit'tir; "geri al" son kaydı bir öncekine döndürür.
import { uygula, coz, metinOku } from "../../duzen-motor.js";

const DEPO = "https://api.github.com/repos/hakanerbasss/cv";
export const BELGELER = {
  hakan: { yol: "index.html", foto: "foto.jpg", src: /src="foto\.jpg[^"]*"/, yeniSrc: (v) => `src="foto.jpg?v=${v}"` },
  emel: { yol: "emel/index.html", foto: "emel/foto.jpg", src: /src="\/cv\/emel\/foto\.jpg[^"]*"/, yeniSrc: (v) => `src="/cv/emel/foto.jpg?v=${v}"` },
  ats: { yol: "ats.html" },
};
const IMZA = "cv-duzen:";

class Hata extends Error { constructor(durum, mesaj) { super(mesaj); this.durum = durum; } }

async function gh(env, yol, secenek = {}) {
  const r = await fetch(DEPO + yol, {
    ...secenek,
    headers: { Authorization: `Bearer ${env.GH_TOKEN}`, Accept: "application/vnd.github+json", "User-Agent": "cv-site-worker", "X-GitHub-Api-Version": "2022-11-28" },
    body: secenek.body ? JSON.stringify(secenek.body) : undefined,
  });
  if (!r.ok) {
    if (r.status === 401 || r.status === 403) throw new Hata(503, "GitHub anahtari gecersiz ya da izni eksik");
    if (r.status === 422 && yol.startsWith("/git/refs/")) throw new Hata(409, "sayfa bu arada degisti, yeniden ac");
    throw new Hata(502, "GitHub hatasi " + r.status);
  }
  return r.json();
}
const b64Coz = (s) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/\s/g, "")), (c) => c.charCodeAt(0)));
const dosya = (env, yol, ref) => gh(env, `/contents/${yol}?ref=${ref}`);
const bas = async (env) => (await gh(env, "/git/ref/heads/main")).object.sha;

async function commit(env, ust, mesaj, agacGirdileri) {
  const ustCommit = await gh(env, `/git/commits/${ust}`);
  const agac = await gh(env, "/git/trees", { method: "POST", body: { base_tree: ustCommit.tree.sha, tree: agacGirdileri } });
  const yeni = await gh(env, "/git/commits", { method: "POST", body: { message: mesaj, tree: agac.sha, parents: [ust] } });
  await gh(env, "/git/refs/heads/main", { method: "PATCH", body: { sha: yeni.sha } }); // force yok
}

// Referans adı/telefonu herkese açık sayfaya ya da depoya yazılamaz.
const sade = (s) => s.toLocaleLowerCase("tr").normalize("NFD").replace(/ı/g, "i").replace(/[^\p{L}\p{N}]+/gu, "");
function referansIceriyor(env, yazi) {
  const hedef = sade(yazi), rakam = yazi.replace(/\D/g, "");
  return [env.REFERANS, env.REF_HAKAN, env.REF_EMEL].filter(Boolean).join("\n").split("\n").some((satir) => {
    const p = satir.split("|").map((x) => x.trim()).filter(Boolean);
    if (!p.length) return false;
    const tel = p[p.length - 1].replace(/\D/g, "").slice(-10);
    return (p[0].length > 4 && hedef.includes(sade(p[0]))) || (tel.length === 10 && rakam.includes(tel));
  });
}

async function oku(env, b) {
  const d = await dosya(env, b.yol, await bas(env));
  return { kaynak: b64Coz(d.content), sha: d.sha };
}

async function kaydet(env, b, g) {
  const islemler = Array.isArray(g.islemler) ? g.islemler : [];
  if (islemler.length > 300 || (!islemler.length && !g.foto)) throw new Hata(400, "degisiklik yok ya da cok fazla");
  const ust = await bas(env);
  const d = await dosya(env, b.yol, ust);
  if (d.sha !== g.sha) throw new Hata(409, "sayfa bu arada degisti, yeniden ac");
  let kaynak = b64Coz(d.content);
  try {
    for (const i of islemler) {
      if (i && i.tip === "yaz" && typeof i.deger === "string" && referansIceriyor(env, i.deger)) throw new Error("referans bilgisi acik sayfaya yazilamaz");
      kaynak = uygula(kaynak, i);
      if (kaynak.length > 400000) throw new Error("sayfa cok buyudu");
    }
  } catch (e) { throw new Hata(400, e.message); }
  // Parça parça yazılmış referansı da yakala
  if (referansIceriyor(env, coz(kaynak).filter((x) => x.tur === "t").map((x) => metinOku(x.ham)).join(" "))) throw new Hata(400, "referans bilgisi acik sayfaya yazilamaz");

  // Güncelleme tarihi burada yazılır; PDF işi sayfayı tekrar değiştirmesin (yoksa sonraki kayıt çakışır).
  const bugun = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Istanbul" }).format(new Date());
  kaynak = kaynak.replace(/(<span class="gd" data-date=")[^"]*(")/g, `$1${bugun}$2`);
  const girdiler = [];
  if (g.foto) {
    if (!b.foto || typeof g.foto !== "string" || g.foto.length > 600000 || !/^\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(g.foto)) throw new Hata(400, "fotograf JPEG olmali ve 400 KB'yi gecmemeli");
    const blob = await gh(env, "/git/blobs", { method: "POST", body: { content: g.foto, encoding: "base64" } });
    girdiler.push({ path: b.foto, mode: "100644", type: "blob", sha: blob.sha });
    kaynak = kaynak.replace(b.src, b.yeniSrc(Date.now()));
  }
  girdiler.push({ path: b.yol, mode: "100644", type: "blob", content: kaynak });
  await commit(env, ust, `${IMZA} ${b.yol}`, girdiler);
}

async function geriAl(env, b) {
  const ust = await bas(env);
  const liste = await gh(env, `/commits?path=${b.yol}&sha=${ust}&per_page=20`);
  const son = liste.find((c) => !c.commit.message.startsWith("cv: PDF"));
  if (!son || !son.commit.message.startsWith(IMZA)) throw new Hata(400, "geri alinacak bir kayit yok (son degisiklik bu sayfadan yapilmamis)");
  const ayrinti = await gh(env, `/commits/${son.sha}`);
  const onceki = son.parents[0].sha, girdiler = [];
  for (const f of ayrinti.files) {
    if (f.filename !== b.yol && f.filename !== b.foto) continue;
    const eski = await dosya(env, f.filename, onceki);
    girdiler.push({ path: f.filename, mode: "100644", type: "blob", sha: eski.sha });
  }
  await commit(env, ust, `${IMZA} geri al ${b.yol}`, girdiler);
}

// Şifre çağıran tarafta doğrulanmış olmalı.
export async function duzenApi(islem, g, env, yanit) {
  if (!env.GH_TOKEN) return yanit(503, "GH_TOKEN tanimli degil");
  const b = Object.hasOwn(BELGELER, g.kisi) ? BELGELER[g.kisi] : null;
  if (!b) return yanit(404, "yok");
  try {
    if (islem === "oku") return new Response(JSON.stringify(await oku(env, b)), { headers: { "Content-Type": "application/json", "Cache-Control": "no-store" } });
    if (islem === "kaydet") await kaydet(env, b, g);
    else if (islem === "geri") await geriAl(env, b);
    else return yanit(404, "yok");
    return yanit(200, "tamam");
  } catch (e) {
    return yanit(e instanceof Hata ? e.durum : 500, e instanceof Hata ? e.message : "beklenmeyen hata");
  }
}

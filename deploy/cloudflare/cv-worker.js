// cv.wizaicorp.com (Worker: cv-site): GitHub Pages ters vekili + referanslı PDF.
// main dalına gönderilen her değişiklik Cloudflare Workers Builds ile kendiliğinden yayınlanır (wrangler.jsonc).
// Referans bilgisi ve şifre bu dosyada YOKTUR. Cloudflare panelinde tanımlanır:
//   Secret  CV_SIFRE   ilk şifre (/cv/emel/sifre.html ile değiştirilince KV'deki özet geçerli olur)
//   Secret  REFERANS   her satır bir referans: Ad Soyad | Unvan | Telefon (iki CV için ortak)
//                      (kişiye özel istenirse: REF_HAKAN, REF_EMEL)
//   Secret  GH_TOKEN   /cv/duzenle.html için (bkz. duzen.js)
//   KV      CV_KV      deneme sayacı ve değiştirilen şifrenin özeti
// Şifre unutulursa: KV'deki "sifre" kaydını silin, CV_SIFRE yeniden geçerli olur.
import { duzenApi } from "./duzen.js";

const ORIGIN = "hakanerbasss.github.io";
const KISILER = {
  hakan: { ref: "REF_HAKAN", ad: "Hakan Erbaş", pdf: { tr: "/cv/Hakan-Erbas-CV.pdf", en: "/cv/Hakan-Erbas-CV-EN.pdf" } },
  emel: { ref: "REF_EMEL", ad: "Emel Ezgi Erbaş", pdf: { tr: "/cv/emel/Emel-Ezgi-Erbas-CV.pdf", en: "/cv/emel/Emel-Ezgi-Erbas-CV-EN.pdf" } },
};
const IP_SINIR = 5;      // 15 dakikada yanlış deneme
const GUN_SINIR = 60;    // günde toplam yanlış deneme
const enc = new TextEncoder();
const yanit = (durum, metin) => new Response(metin, { status: durum, headers: { "Cache-Control": "no-store", "Content-Type": "text/plain; charset=utf-8" } });
const hex = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");

async function ozet(sifre, tuz) {
  const k = await crypto.subtle.importKey("raw", enc.encode(sifre), "PBKDF2", false, ["deriveBits"]);
  return hex(await crypto.subtle.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: enc.encode(tuz), iterations: 20000 }, k, 256));
}
function esit(a, b) {
  let f = a.length ^ b.length;
  for (let i = 0; i < a.length; i++) f |= a.charCodeAt(i) ^ b.charCodeAt(i % (b.length || 1));
  return f === 0;
}
// Doğruysa null, değilse hata yanıtı döner. Sayaç doğrulamadan ÖNCE artırılır.
async function sifreKontrol(sifre, request, env) {
  const ip = request.headers.get("CF-Connecting-IP") || "?";
  const ipKey = "d:" + ip, gunKey = "g:" + new Date().toISOString().slice(0, 10);
  const [n, g] = await Promise.all([env.CV_KV.get(ipKey), env.CV_KV.get(gunKey)]);
  if (+n >= IP_SINIR || +g >= GUN_SINIR) return yanit(429, "cok fazla deneme");
  const kayit = await env.CV_KV.get("sifre", "json");
  let dogru = false;
  if (typeof sifre === "string" && sifre.length <= 200) {
    if (kayit) dogru = esit(await ozet(sifre, kayit.tuz), kayit.ozet);
    else if (env.CV_SIFRE) dogru = esit(await ozet(sifre, "ilk"), await ozet(env.CV_SIFRE, "ilk"));
  }
  if (dogru) return null;
  await Promise.all([
    env.CV_KV.put(ipKey, String((+n || 0) + 1), { expirationTtl: 900 }),
    env.CV_KV.put(gunKey, String((+g || 0) + 1), { expirationTtl: 172800 }),
  ]);
  return yanit(401, "sifre yanlis");
}

// Liberation Sans Regular alt kümesi (SIL Open Font License), Türkçe harfler dahil.
const FONT = {"m":{" ":[1,278],"!":[2,278],"\"":[3,355],"#":[4,556],"$":[5,556],"%":[6,889],"&":[7,667],"'":[8,191],"(":[9,333],")":[10,333],"*":[11,389],"+":[12,584],",":[13,278],"-":[14,333],".":[15,278],"/":[16,278],"0":[17,556],"1":[18,556],"2":[19,556],"3":[20,556],"4":[21,556],"5":[22,556],"6":[23,556],"7":[24,556],"8":[25,556],"9":[26,556],":":[27,278],";":[28,278],"<":[29,584],"=":[30,584],">":[31,584],"?":[32,556],"@":[33,1015],"A":[34,667],"B":[35,667],"C":[36,722],"D":[37,722],"E":[38,667],"F":[39,611],"G":[40,778],"H":[41,722],"I":[42,278],"J":[43,500],"K":[44,667],"L":[45,556],"M":[46,833],"N":[47,722],"O":[48,778],"P":[49,667],"Q":[50,778],"R":[51,722],"S":[52,667],"T":[53,611],"U":[54,722],"V":[55,667],"W":[56,944],"X":[57,667],"Y":[58,667],"Z":[59,611],"[":[60,278],"\\":[61,278],"]":[62,278],"^":[63,469],"_":[64,556],"`":[65,333],"a":[66,556],"b":[67,556],"c":[68,500],"d":[69,556],"e":[70,556],"f":[71,278],"g":[72,556],"h":[73,556],"i":[74,222],"j":[75,222],"k":[76,500],"l":[77,222],"m":[78,833],"n":[79,556],"o":[80,556],"p":[81,556],"q":[82,556],"r":[83,333],"s":[84,500],"t":[85,278],"u":[86,556],"v":[87,500],"w":[88,722],"x":[89,500],"y":[90,500],"z":[91,500],"{":[92,334],"|":[93,260],"}":[94,334],"~":[95,584],"Ç":[102,722],"ç":[110,500],"Ğ":[116,778],"ğ":[117,556],"İ":[118,278],"ı":[119,278],"Ö":[105,778],"ö":[113,556],"Ş":[120,667],"ş":[121,500],"Ü":[107,722],"ü":[115,556],"Â":[100,667],"â":[108,556],"Î":[104,278],"î":[112,278],"Û":[106,722],"û":[114,556],"Ä":[101,667],"ä":[109,556],"É":[103,667],"é":[111,556],"·":[98,333],"–":[125,556],"—":[126,1000],"’":[128,222],"‘":[127,222],"“":[129,333],"”":[130,333],"•":[131,350],"…":[132,1000]},"bbox":[-24,-212,1000,874],"asc":905,"desc":-212,"b64":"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"};
// Chrome'un ürettiği PDF'te "#referans" bağlantısının kapladığı yıldızlı alanı beyazla kapatıp
// gerçek referansı AYNI sayfaya, Türkçe harfleri içeren gömülü yazı tipiyle yazar (artımlı güncelleme).
const sayi = (n) => +n.toFixed(2);
const h4 = (n) => n.toString(16).padStart(4, "0");
const temiz = (s) => s.normalize("NFC").replace(/\s+/g, " ").trim();
const kod = (c) => FONT.m[c] || FONT.m["?"];
const metin = (s) => "<" + [...s].map((c) => h4(kod(c)[0])).join("") + ">";
const genislik = (s, boyut) => [...s].reduce((t, c) => t + kod(c)[1], 0) * boyut / 1000;

function referansYaz(bytes, referanslar) {
  const eski = new TextDecoder("latin1").decode(bytes); // bayt = karakter (ofsetler için yeterli)
  const prev = +eski.match(/startxref\s+(\d+)\s+%%EOF\s*$/)[1];
  const trailer = eski.slice(eski.lastIndexOf("trailer"));
  let boyut = +trailer.match(/\/Size\s+(\d+)/)[1];
  const kok = +trailer.match(/\/Root\s+(\d+)\s+0\s+R/)[1];

  const nesneler = new Map();
  for (const m of eski.matchAll(/(?:^|\n)(\d+) 0 obj\s*<<([\s\S]*?)>>\s*(?=endobj|stream)/g)) nesneler.set(+m[1], m[2]);
  const isaretli = [...nesneler].filter(([, g]) => /\/Subtype\s*\/Link/.test(g) && g.includes("#referans"));
  if (!isaretli.length) return null;
  const kutular = isaretli.map(([, g]) => g.match(/\/Rect\s*\[([^\]]+)\]/)[1].trim().split(/\s+/).map(Number));
  const x0 = Math.min(...kutular.map((k) => k[0])), y0 = Math.min(...kutular.map((k) => k[1]));
  const x1 = Math.max(...kutular.map((k) => k[2])), y1 = Math.max(...kutular.map((k) => k[3]));
  const sayfa = [...nesneler].find(([, g]) => /\/Type\s*\/Page\b/.test(g) && new RegExp("/Annots\\s*\\[[^\\]]*\\b" + isaretli[0][0] + " 0 R").test(g));
  if (!sayfa) return null;
  const [sayfaNo, sayfaGovde] = sayfa;
  const icerik = sayfaGovde.match(/\/Contents\s*(\[[^\]]*\]|\d+ 0 R)/)[1].replace(/[\[\]]/g, "");

  // Metin yerleşimi
  let cizim = `Q\nq 1 g ${sayi(x0 - 1)} ${sayi(y0 - 1)} ${sayi(x1 - x0 + 2)} ${sayi(y1 - y0 + 2)} re f Q\n`;
  const yaz = (s, x, y, b, renk, kalin) => {
    cizim += `q ${renk} rg ${renk} RG ${kalin ? "2 Tr 0.3 w " : ""}BT /RefF ${sayi(b)} Tf ${sayi(x)} ${sayi(y)} Td ${metin(s)} Tj ET Q\n`;
  };
  const koyu = "0.071 0.208 0.29", siyah = "0.106 0.141 0.188";
  // Her referans en çok 3 satır (ad / unvan / telefon); birden çok referans yan yana.
  // Satır yüksekliği yıldızlı alana göre hesaplanır, yani yazı o alanın dışına taşamaz.
  const refler = referanslar.map((r) => r.split("|").map(temiz).filter(Boolean)).map((p) =>
    p.length > 3 ? [p[0], p.slice(1, -1).join(" "), p[p.length - 1]] : p);
  const sutun = (x1 - x0) / refler.length, lh = Math.min(13, (y1 - y0) / 3);
  refler.forEach((parcalar, s) => {
    parcalar.forEach((p, i) => {
      let b = Math.min(i ? 9.5 : 10.5, lh * (i ? 0.8 : 0.86));
      b = Math.min(b, b * (sutun - 8) / genislik(p, b));
      yaz(p, x0 + s * sutun, y1 - lh * (i + 0.72), b, i ? siyah : koyu, !i);
    });
  });

  const [qNo, cNo, fNo, cidNo, tanimNo, dosyaNo, uniNo] = [0, 1, 2, 3, 4, 5, 6].map((i) => boyut + i);
  boyut += 7;
  const akis = (s, ekstra = "") => `<< /Length ${s.length}${ekstra} >>\nstream\n${s}\nendstream`;
  const harfler = Object.entries(FONT.m);
  const uni = "/CIDInit /ProcSet findresource begin 12 dict begin begincmap /CMapName /RefU def /CMapType 2 def\n" +
    "1 begincodespacerange <0000> <FFFF> endcodespacerange\n" +
    Array.from({ length: Math.ceil(harfler.length / 100) }, (_, i) => harfler.slice(i * 100, i * 100 + 100))
      .map((g) => `${g.length} beginbfchar\n${g.map(([c, [gid]]) => `<${h4(gid)}> <${h4(c.codePointAt(0))}>`).join("\n")}\nendbfchar`).join("\n") +
    "\nendcmap CMapName currentdict /CMap defineresource pop end end";
  const dosya = [...Uint8Array.from(atob(FONT.b64), (c) => c.charCodeAt(0))].map((x) => x.toString(16).padStart(2, "0")).join("") + ">";
  const yeniSayfa = sayfaGovde
    .replace(/\/Contents\s*(\[[^\]]*\]|\d+ 0 R)/, `/Contents [${qNo} 0 R ${icerik} ${cNo} 0 R]`)
    .replace(/\/Font\s*<</, `/Font <</RefF ${fNo} 0 R `)
    // yıldızlı alandaki site bağlantısını kaldır
    .replace(/\/Annots\s*\[([^\]]*)\]/, (_, a) => `/Annots [${isaretli.reduce((s, [no]) => s.replace(new RegExp("\\b" + no + " 0 R"), ""), a)}]`);
  const yeni = [
    [sayfaNo, `<<${yeniSayfa}>>`],
    [qNo, akis("q")],
    [cNo, akis(cizim)],
    [fNo, `<< /Type /Font /Subtype /Type0 /BaseFont /REFAAA+LiberationSans /Encoding /Identity-H /DescendantFonts [${cidNo} 0 R] /ToUnicode ${uniNo} 0 R >>`],
    [cidNo, `<< /Type /Font /Subtype /CIDFontType2 /BaseFont /REFAAA+LiberationSans /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /CIDToGIDMap /Identity /FontDescriptor ${tanimNo} 0 R /W [${harfler.map(([, [g, w]]) => `${g} [${w}]`).join(" ")}] >>`],
    [tanimNo, `<< /Type /FontDescriptor /FontName /REFAAA+LiberationSans /Flags 32 /FontBBox [${FONT.bbox.join(" ")}] /ItalicAngle 0 /Ascent ${FONT.asc} /Descent ${FONT.desc} /CapHeight ${FONT.asc} /StemV 80 /FontFile2 ${dosyaNo} 0 R >>`],
    [dosyaNo, akis(dosya, ` /Filter /ASCIIHexDecode /Length1 ${atob(FONT.b64).length}`)],
    [uniNo, akis(uni)],
  ].sort((a, b) => a[0] - b[0]);

  let ek = "\n";
  const ofset = [];
  for (const [no, govde] of yeni) {
    ofset.push([no, bytes.length + ek.length]);
    ek += `${no} 0 obj\n${govde}\nendobj\n`;
  }
  const xref = bytes.length + ek.length;
  ek += "xref\n0 1\n0000000000 65535 f \n" + ofset.map(([no, o]) => `${no} 1\n${String(o).padStart(10, "0")} 00000 n \n`).join("");
  ek += `trailer\n<< /Size ${boyut} /Root ${kok} 0 R /Prev ${prev} >>\nstartxref\n${xref}\n%%EOF\n`;
  const son = new Uint8Array(bytes.length + ek.length);
  son.set(bytes);
  for (let i = 0; i < ek.length; i++) son[bytes.length + i] = ek.charCodeAt(i) & 255; // yeniden kullanılan sayfa sözlüğü latin1
  return son;
}

async function api(url, request, env) {
  if (request.method !== "POST") return yanit(405, "yalniz POST");
  if (request.headers.get("Origin") !== url.origin) return yanit(403, "yasak");
  if (!env.CV_KV) return yanit(503, "kurulmadi");
  let g;
  try {
    const ham = await request.text();
    if (ham.length > 900000) return yanit(413, "cok buyuk");
    g = JSON.parse(ham);
    if (!g || typeof g !== "object") throw new Error();
  } catch { return yanit(400, "bozuk istek"); }
  if (url.pathname === "/cv/api/sifre") {
    if (typeof g.yeni !== "string" || g.yeni.length < 10 || g.yeni.length > 200) return yanit(400, "en az 10 karakter");
    const hata = await sifreKontrol(g.eski, request, env);
    if (hata) return hata;
    const tuz = hex(crypto.getRandomValues(new Uint8Array(16)));
    await env.CV_KV.put("sifre", JSON.stringify({ tuz, ozet: await ozet(g.yeni, tuz) }));
    return yanit(200, "tamam");
  }
  if (url.pathname.startsWith("/cv/api/duzen/")) {
    const hata = await sifreKontrol(g.sifre, request, env);
    if (hata) return hata;
    return duzenApi(url.pathname.slice("/cv/api/duzen/".length), g, env, yanit);
  }
  if (url.pathname === "/cv/api/referans-pdf") {
    const kisi = Object.hasOwn(KISILER, g.kisi) ? KISILER[g.kisi] : null;
    if (!kisi) return yanit(404, "yok");
    const hata = await sifreKontrol(g.sifre, request, env);
    if (hata) return hata;
    const refler = (env[kisi.ref] || env.REFERANS || "").split("\n").map((s) => s.trim()).filter(Boolean);
    if (!refler.length) return yanit(503, "referans tanimli degil");
    const res = await fetch(`https://${ORIGIN}${kisi.pdf[g.lang === "en" ? "en" : "tr"]}?v=${Date.now()}`);
    if (!res.ok) return yanit(502, "pdf yok");
    const pdf = referansYaz(new Uint8Array(await res.arrayBuffer()), refler);
    if (!pdf) return yanit(503, "pdf henuz guncellenmedi");
    return new Response(pdf, { headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store", "Content-Disposition": "attachment", "X-Robots-Tag": "noindex" } });
  }
  return yanit(404, "yok");
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/cv/api/")) return api(url, request, env);
    if (request.method !== "GET" && request.method !== "HEAD") {
      return new Response("Method Not Allowed", { status: 405, headers: { Allow: "GET, HEAD" } });
    }
    if (url.pathname === "/") return Response.redirect(`${url.origin}/cv/`, 301);
    const target = new URL(request.url);
    target.protocol = "https:";
    target.hostname = ORIGIN;
    target.port = "";
    const res = await fetch(target.toString(), { method: request.method, headers: request.headers, redirect: "manual" });
    const out = new Response(res.body, res);
    // Sayfa ile script/stil sürümleri karışmasın: tarayıcı her açılışta yenisini sorsun.
    if (/\/$|\.(html|js|css|pdf)$/.test(url.pathname)) out.headers.set("Cache-Control", "no-cache");
    const loc = out.headers.get("Location");
    if (loc) out.headers.set("Location", loc.replace(`https://${ORIGIN}`, url.origin));
    return out;
  },
};

// cv.wizaicorp.com (Worker: cv-site): GitHub Pages ters vekili + referanslı PDF.
// Referans bilgisi ve şifre bu dosyada YOKTUR. Cloudflare panelinde tanımlanır:
//   Secret  CV_SIFRE   ilk şifre (/cv/emel/sifre.html ile değiştirilince KV'deki özet geçerli olur)
//   Secret  REFERANS   her satır bir referans: Ad Soyad | Unvan | Telefon (iki CV için ortak)
//                      (kişiye özel istenirse: REF_HAKAN, REF_EMEL)
//   KV      CV_KV      deneme sayacı ve değiştirilen şifrenin özeti
// Şifre unutulursa: KV'deki "sifre" kaydını silin, CV_SIFRE yeniden geçerli olur.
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

// Chrome'un ürettiği PDF'e artımlı güncelleme ile bir referans sayfası ekler.
const TR = { "Ğ": 0xd0, "ğ": 0xf0, "İ": 0xdd, "ı": 0xfd, "Ş": 0xde, "ş": 0xfe };
const pdfMetin = (s) => "<" + [...s].map((c) => {
  let k = TR[c] ?? c.charCodeAt(0);
  if (k > 255) k = 63;
  return k.toString(16).padStart(2, "0");
}).join("") + ">";

export function referansEkle(bytes, baslik, satirlar) {
  const eski = new TextDecoder("latin1").decode(bytes); // bayt = karakter (ofsetler için yeterli)
  const prev = +eski.match(/startxref\s+(\d+)\s+%%EOF\s*$/)[1];
  const trailer = eski.slice(eski.lastIndexOf("trailer"));
  const boyut = +trailer.match(/\/Size\s+(\d+)/)[1];
  const kok = +trailer.match(/\/Root\s+(\d+)\s+0\s+R/)[1];
  const nesne = (no) => eski.match(new RegExp("(?:^|[\\r\\n])" + no + " 0 obj\\s*<<([\\s\\S]*?)>>\\s*endobj"))[1];
  const sayfalarNo = +nesne(kok).match(/\/Pages\s+(\d+)\s+0\s+R/)[1];
  const sayfalar = nesne(sayfalarNo)
    .replace(/\/Count\s+(\d+)/, (_, c) => "/Count " + (+c + 1))
    .replace(/\/Kids\s*\[([^\]]*)\]/, (_, k) => `/Kids [${k} ${boyut} 0 R]`);
  let akis = `BT /F1 16 Tf 50 780 Td ${pdfMetin(baslik)} Tj ET\n0.06 0.42 0.56 RG 1.5 w 50 768 m 545 768 l S\n`;
  satirlar.forEach((s, i) => { akis += `BT /F1 12 Tf 50 ${740 - i * 24} Td ${pdfMetin(s)} Tj ET\n`; });
  const fark = "208 /Gbreve 221 /Idotaccent /Scedilla 240 /gbreve 253 /dotlessi /scedilla";
  const yeni = [
    [boyut, `<< /Type /Page /Parent ${sayfalarNo} 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 ${boyut + 2} 0 R >> >> /Contents ${boyut + 1} 0 R >>`],
    [boyut + 1, `<< /Length ${akis.length} >>\nstream\n${akis}endstream`],
    [boyut + 2, `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding << /Type /Encoding /BaseEncoding /WinAnsiEncoding /Differences [${fark}] >> >>`],
    [sayfalarNo, `<<${sayfalar}>>`],
  ];
  let ek = "\n";
  const ofset = {};
  for (const [no, govde] of yeni) {
    ofset[no] = bytes.length + ek.length;
    ek += `${no} 0 obj\n${govde}\nendobj\n`;
  }
  const xref = bytes.length + ek.length;
  const satir = (no) => String(ofset[no]).padStart(10, "0") + " 00000 n \n";
  ek += `xref\n0 1\n0000000000 65535 f \n${sayfalarNo} 1\n${satir(sayfalarNo)}${boyut} 3\n${satir(boyut)}${satir(boyut + 1)}${satir(boyut + 2)}`;
  ek += `trailer\n<< /Size ${boyut + 3} /Root ${kok} 0 R /Prev ${prev} >>\nstartxref\n${xref}\n%%EOF\n`;
  const son = new Uint8Array(bytes.length + ek.length);
  son.set(bytes);
  son.set(enc.encode(ek), bytes.length); // ek yalnızca ASCII
  return son;
}

async function api(url, request, env) {
  if (request.method !== "POST") return yanit(405, "yalniz POST");
  if (request.headers.get("Origin") !== url.origin) return yanit(403, "yasak");
  if (!env.CV_KV) return yanit(503, "kurulmadi");
  let g;
  try { g = await request.json(); } catch { return yanit(400, "bozuk istek"); }
  if (url.pathname === "/cv/api/sifre") {
    if (typeof g.yeni !== "string" || g.yeni.length < 10 || g.yeni.length > 200) return yanit(400, "en az 10 karakter");
    const hata = await sifreKontrol(g.eski, request, env);
    if (hata) return hata;
    const tuz = hex(crypto.getRandomValues(new Uint8Array(16)));
    await env.CV_KV.put("sifre", JSON.stringify({ tuz, ozet: await ozet(g.yeni, tuz) }));
    return yanit(200, "tamam");
  }
  if (url.pathname === "/cv/api/referans-pdf") {
    const kisi = Object.hasOwn(KISILER, g.kisi) ? KISILER[g.kisi] : null;
    if (!kisi) return yanit(404, "yok");
    const hata = await sifreKontrol(g.sifre, request, env);
    if (hata) return hata;
    const refler = (env[kisi.ref] || env.REFERANS || "").split("\n").map((s) => s.trim()).filter(Boolean);
    if (!refler.length) return yanit(503, "referans tanimli degil");
    const res = await fetch(`https://${ORIGIN}${kisi.pdf[g.lang === "en" ? "en" : "tr"]}`);
    if (!res.ok) return yanit(502, "pdf yok");
    const baslik = (g.lang === "en" ? "References - " : "Referanslar - ") + kisi.ad;
    const pdf = referansEkle(new Uint8Array(await res.arrayBuffer()), baslik, refler.map((r) => r.replace(/\s*\|\s*/g, "  ·  ")));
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
    const loc = out.headers.get("Location");
    if (loc) out.headers.set("Location", loc.replace(`https://${ORIGIN}`, url.origin));
    return out;
  },
};

// CV düzenleme motoru: hem düzenleme sayfası (tarayıcı) hem de Worker kullanır.
// HTML yeniden yazılmaz; yalnızca istenen yazı parçası değiştirilir ya da var olan bir öğe
// silinir/kopyalanır. Girilen yazı her zaman kaçışlanır, yani sayfaya etiket/kod eklenemez.
const BOS = new Set(['img', 'br', 'meta', 'link', 'input', 'hr', 'source', 'wbr']);
const KORUNAN_SINIF = /(^|\s)(page|cv|wrap|edu|tabs|kat|topnav)(\s|$)/;

export function coz(kaynak) {
  const re = /<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>|<![^>]*>|<\/?[a-zA-Z](?:"[^"]*"|'[^']*'|[^'">])*>|<|[^<]+/g;
  const dugum = [], yigin = [];
  let m, govde = null;
  while ((m = re.exec(kaynak))) {
    const s = m[0], bas = m.index, son = bas + s.length;
    if (s[0] === '<') {
      if (s.length === 1 || s[1] === '!' || m[1]) continue;
      if (s[1] === '/') {
        const ad = s.slice(2).match(/^[\w-]+/)[0].toLowerCase();
        for (let i = yigin.length - 1; i >= 0; i--) {
          if (yigin[i].ad === ad) { yigin[i].kapa = bas; yigin[i].son = son; yigin.length = i; break; }
        }
        continue;
      }
      const ad = s.slice(1).match(/^[\w-]+/)[0].toLowerCase();
      const e = { tur: 'e', ad, ac: s, bas, acSon: son, son, ust: yigin[yigin.length - 1] || null };
      if (ad === 'body') govde = e;
      if (govde) dugum.push(e);
      if (!BOS.has(ad) && !s.endsWith('/>')) yigin.push(e);
    } else if (govde && s.trim()) {
      dugum.push({ tur: 't', bas, son, ham: s, ust: yigin[yigin.length - 1] });
    }
  }
  dugum.forEach((d, i) => { d.no = i; });
  return dugum;
}

const oznitelik = (e, ad) => (e.ac.match(new RegExp('\\s' + ad + '="([^"]*)"')) || [])[1] || '';

// Üst menü, sekmeler, referans, tarih ve QR düzenlenmez.
export function kilitli(d) {
  for (let e = d.tur === 't' ? d.ust : d; e; e = e.ust) {
    if (e.ad === 'nav' || e.ad === 'svg' || e.ad === 'button') return true;
    if (oznitelik(e, 'id') === 'referans' || oznitelik(e, 'id') === 'menuKat') return true;
    if (/(^|\s)(gd|qr|tabs|kat)(\s|$)/.test(oznitelik(e, 'class'))) return true;
  }
  return false;
}
export function yapisal(kaynak, e) {
  if (!e || e.tur !== 'e' || kilitli(e)) return true;
  if (e.ad === 'body' || e.ad === 'main' || e.ad === 'aside' || e.ad === 'h1' || KORUNAN_SINIF.test(oznitelik(e, 'class'))) return true;
  if (/width:\s*794px|width:\s*232px|flex:\s*1;/.test(oznitelik(e, 'style'))) return true;
  return /<(img|script|a class="qr")|id="|class="(page|cv|gd)[\s"]/.test(kaynak.slice(e.bas, e.son));
}

const VARLIK = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", nbsp: '\u00a0' };
export const metinOku = (ham) => ham.trim().replace(/\s+/g, ' ').replace(/&(amp|lt|gt|quot|#39|nbsp);/g, (_, a) => VARLIK[a]);
const kacis = (s) => s.replace(/[\u0000-\u001f\u007f\u2028\u2029]+/g, ' ').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// islem: {tip:'yaz', no, deger} | {tip:'sil', no} | {tip:'kopyala', no}
export function uygula(kaynak, islem) {
  const d = coz(kaynak)[islem.no];
  if (!d) throw new Error('oge yok');
  if (islem.tip === 'yaz') {
    if (d.tur !== 't' || kilitli(d)) throw new Error('duzenlenemez');
    if (typeof islem.deger !== 'string' || islem.deger.length > 1500) throw new Error('yazi cok uzun');
    const on = d.ham.match(/^\s*/)[0], art = d.ham.match(/\s*$/)[0];
    return kaynak.slice(0, d.bas) + on + kacis(islem.deger.trim()) + art + kaynak.slice(d.son);
  }
  if (yapisal(kaynak, d)) throw new Error('bu bolum silinemez/kopyalanamaz');
  if (islem.tip === 'sil') return kaynak.slice(0, d.bas) + kaynak.slice(d.son);
  if (islem.tip === 'kopyala') return kaynak.slice(0, d.son) + '\n' + kaynak.slice(d.bas, d.son) + kaynak.slice(d.son);
  throw new Error('bilinmeyen islem');
}

// Önizleme için: her öğeye data-n, her yazı parçasına <e-t data-n> ekler; script'leri atar.
export function isaretle(kaynak) {
  const ekler = [];
  for (const d of coz(kaynak)) {
    if (d.tur === 'e') { const i = d.bas + 1 + d.ad.length; ekler.push([i, ` data-n="${d.no}"`]); }
    else if (!kilitli(d)) ekler.push([d.bas, `<e-t data-n="${d.no}">`], [d.son, '</e-t>']);
  }
  ekler.sort((a, b) => a[0] - b[0]);
  let cikti = '', son = 0;
  for (const [i, s] of ekler) { cikti += kaynak.slice(son, i) + s; son = i; }
  return (cikti + kaynak.slice(son)).replace(/<script\b[\s\S]*?<\/script>/gi, '');
}

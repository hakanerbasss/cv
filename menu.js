// Üst çubuk: ☰ kutulu menü ve paylaş kartı. Hangi sekme açıksa onun linki ve PDF'i paylaşılır.
(function () {
  var E = location.pathname.indexOf('/cv/emel') === 0;
  var AD = E ? 'Emel Ezgi Erbaş' : 'Hakan Erbaş';
  var U = E ? 'https://cv.wizaicorp.com/cv/emel/' : 'https://cv.wizaicorp.com/';
  var hb = document.getElementById('hbtn'), menu = document.getElementById('menuKat'), sb = document.getElementById('shareBtn');
  if (!hb || !menu || !sb) return;
  function L() { return document.documentElement.getAttribute('data-lang') === 'en'; }
  function T(tr, en) { return '<span class="i18n-tr">' + tr + '</span><span class="i18n-en">' + en + '</span>'; }
  function svg(d) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>'; }
  function kutu(k, d, tr, en) { return '<button type="button" class="kutu" data-a="' + k + '">' + svg(d) + '<span>' + T(tr, en) + '</span></button>'; }
  var pay = document.createElement('div');
  pay.className = 'kat'; pay.id = 'payKat';
  pay.innerHTML = '<div class="kart"><div class="kbas"><span>' + T('Paylaş', 'Share') + ' · ' + AD + '</span><button type="button" data-kapat aria-label="Kapat / Close">✕</button></div><div class="kutular">' +
    kutu('pdf', '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M12 18v-7M9 13l3-3 3 3"/>', "PDF'i paylaş", 'Share PDF') +
    kutu('link', '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>', 'Linki paylaş', 'Share link') +
    kutu('copy', '<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V5a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h2"/>', 'Linki kopyala', 'Copy link') +
    kutu('print', '<path d="M7 9V3h10v6M7 18H4v-7h16v7h-3M7 14h10v7H7z"/>', 'Yazdır', 'Print') +
    '</div></div>';
  document.body.appendChild(pay);

  function kapat() { menu.classList.remove('open'); pay.classList.remove('open'); hb.textContent = '☰'; hb.classList.remove('on'); sb.classList.remove('on'); hb.setAttribute('aria-expanded', 'false'); }
  function ac(k, b) {
    var acik = k.classList.contains('open');
    kapat();
    if (acik) return;
    // kart üst çubuğun altında kalan alanda ortalanır
    k.style.top = document.querySelector('.topnav').getBoundingClientRect().bottom + 'px';
    k.classList.add('open'); b.classList.add('on');
    if (k === menu) { hb.textContent = '✕'; hb.setAttribute('aria-expanded', 'true'); }
  }
  hb.addEventListener('click', function () { ac(menu, hb); });
  sb.addEventListener('click', function () { ac(pay, sb); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') kapat(); });
  [menu, pay].forEach(function (k) {
    k.addEventListener('click', function (e) {
      if (e.target === k || e.target.closest('[data-kapat]') || e.target.closest('a.kutu')) kapat();
    });
  });

  function pdfPath() { return document.getElementById('dlCv').getAttribute('href'); }
  function toast(t) { var d = document.createElement('div'); d.textContent = t; d.style.cssText = 'position:fixed;left:50%;bottom:28px;transform:translateX(-50%);background:#12354a;color:#fff;padding:10px 16px;border-radius:10px;font:600 14px system-ui;z-index:60'; document.body.appendChild(d); setTimeout(function () { d.remove(); }, 2200); }
  function copy() {
    function elle() { prompt(L() ? 'Copy link:' : 'Linki kopyala:', U); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(U).then(function () { toast(L() ? 'Link copied ✓' : 'Link kopyalandı ✓'); }, elle);
    else elle();
  }
  function link() {
    var text = E ? AD + ' – CV' : (L() ? 'Hakan Erbaş – Biomedical Engineer, CV and apps' : 'Hakan Erbaş – Biyomedikal Mühendisi, CV ve uygulamalarım');
    if (navigator.share) navigator.share({ title: AD + ' – CV', text: text, url: U }).catch(function () {});
    else copy();
  }
  function pdf() {
    var yol = pdfPath();
    fetch(yol).then(function (r) { return r.blob(); }).then(function (bl) {
      var f = new File([bl], yol.split('/').pop(), { type: 'application/pdf' });
      if (navigator.canShare && navigator.canShare({ files: [f] })) return navigator.share({ files: [f], title: AD + ' – CV' }).catch(function () {});
      toast(L() ? 'This device cannot share PDFs, sharing link instead' : 'Bu cihaz PDF paylaşmayı desteklemiyor, link paylaşılıyor'); link();
    }).catch(function () { toast(L() ? 'Could not open PDF' : 'PDF açılamadı'); });
  }
  pay.addEventListener('click', function (e) {
    var b = e.target.closest('[data-a]'); if (!b) return;
    var k = b.getAttribute('data-a'); kapat();
    if (k === 'pdf') pdf(); else if (k === 'link') link(); else if (k === 'copy') copy(); else window.print();
  });
})();

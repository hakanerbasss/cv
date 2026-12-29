// Referanslı PDF indirme. Burada referans bilgisi ve şifre YOKTUR; ikisi de sunucudadır.
(function () {
  var dl = document.getElementById('dlCv');
  if (!dl) return;
  var kisi = dl.getAttribute('data-kisi');
  function en() { return document.documentElement.getAttribute('data-lang') === 'en'; }
  function t(tr, e) { return en() ? e : tr; }
  dl.addEventListener('click', function (ev) {
    ev.preventDefault();
    var url = dl.getAttribute('href');
    var k = document.createElement('div');
    k.style.cssText = 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:80;display:flex;align-items:center;justify-content:center;padding:16px;font:15px/1.45 system-ui,sans-serif';
    k.innerHTML = '<form style="background:#fff;color:#1b2430;border-radius:14px;padding:18px;width:100%;max-width:340px;display:flex;flex-direction:column;gap:10px">' +
      '<b>' + t('CV indir', 'Download CV') + '</b>' +
      '<span>' + t('Referans bilgileri için şifre girin. Şifreniz yoksa referanssız indirebilirsiniz.', 'Enter the password to include reference details, or download without them.') + '</span>' +
      '<input type="password" autocomplete="off" placeholder="' + t('Şifre', 'Password') + '" style="padding:11px;border:1px solid #b9cbd7;border-radius:8px;font-size:16px">' +
      '<span data-h style="color:#b3261e;font-size:13px"></span>' +
      '<button type="submit" style="padding:11px;border:0;border-radius:8px;background:#0f6a8e;color:#fff;font-weight:700">' + t('Referanslı indir', 'Download with references') + '</button>' +
      '<button type="button" data-a style="padding:11px;border:1px solid #0f6a8e;border-radius:8px;background:#fff;color:#0f6a8e;font-weight:700">' + t('Referanssız indir', 'Download without') + '</button>' +
      '<a href="/cv/sifre.html" style="font-size:13px;color:#0f6a8e;text-align:center">' + t('Şifre değiştir', 'Change password') + '</a></form>';
    document.body.appendChild(k);
    var form = k.querySelector('form'), inp = k.querySelector('input'), h = k.querySelector('[data-h]');
    function kaydet(href, ad) { var a = document.createElement('a'); a.href = href; a.download = ad; document.body.appendChild(a); a.click(); a.remove(); k.remove(); }
    var ad = url.split('/').pop();
    k.addEventListener('click', function (e) { if (e.target === k) k.remove(); });
    k.querySelector('[data-a]').addEventListener('click', function () { kaydet(url, ad); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!inp.value) { h.textContent = t('Şifre girin.', 'Enter the password.'); return; }
      h.textContent = t('Hazırlanıyor…', 'Preparing…');
      fetch('/cv/api/referans-pdf', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kisi: kisi, lang: en() ? 'en' : 'tr', sifre: inp.value }) })
        .then(function (r) {
          if (r.ok) return r.blob().then(function (b) { var u = URL.createObjectURL(b); kaydet(u, ad.replace('.pdf', '-Referansli.pdf')); setTimeout(function () { URL.revokeObjectURL(u); }, 60000); });
          h.textContent = r.status === 401 ? t('Şifre yanlış.', 'Wrong password.') : r.status === 429 ? t('Çok fazla deneme. Sonra tekrar deneyin.', 'Too many attempts. Try later.') : t('Referanslı indirme şu an kullanılamıyor.', 'Not available right now.');
        })
        .catch(function () { h.textContent = t('Bağlantı hatası.', 'Connection error.'); });
    });
    inp.focus();
  });
})();

// CV büyüdükçe sayfanın altından hiçbir şey kesilmesin: taşan sütun sığana kadar küçültülür.
(function () {
  var pdf = /[?&]pdf=1/.test(location.search);
  if (pdf) {
    var st = document.createElement('style');
    st.textContent = '.po{display:block!important}.po-hide,.edu,.topnav,.tabs{display:none!important}.page{zoom:1!important}';
    document.head.appendChild(st);
  }
  function sigdir() {
    document.querySelectorAll('.page>div>*').forEach(function (col) {
      var page = col.closest('.page'), kids = col.children, z = 1;
      if (!kids.length) return;
      function ayarla() { for (var i = 0; i < kids.length; i++) kids[i].style.zoom = z === 1 ? '' : z; }
      function tasiyor() { return kids[kids.length - 1].getBoundingClientRect().bottom > page.getBoundingClientRect().bottom - 8; }
      ayarla();
      while (z > 0.75 && tasiyor()) { z = Math.round((z - 0.02) * 100) / 100; ayarla(); }
    });
  }
  sigdir();
  if (document.fonts) document.fonts.ready.then(sigdir);
  addEventListener('load', sigdir);
  new MutationObserver(sigdir).observe(document.documentElement, { attributes: true, attributeFilter: ['data-lang'] });
})();

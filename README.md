# CV — cv.wizaicorp.com

Hakan Erbaş'ın kişisel CV sitesi. Statik HTML + PWA, GitHub Pages ile
`https://hakanerbasss.github.io/cv/` adresinde yayınlanır;
`https://cv.wizaicorp.com/` ise `hakanerbasss/hakanerbasss.github.io`
reposundaki `deploy/cloudflare/cv-worker.js` Cloudflare Worker'ı ile buraya
ters vekil (reverse proxy) olarak bağlanır.

Bu repo daha önce `hakanerbasss.github.io` monorepo'sunun bir alt klasörüydü
(`cv/`); git geçmişiyle birlikte buraya ayrıştırıldı.

## Dosyalar

- `index.html` — tüm CV sayfası (ekran + yazdırma görünümü, üst menü mobilde
  hamburger ile toplanır)
- `Hakan-Erbas-CV.pdf` — `index.html`'den otomatik üretilen PDF
  (`.github/workflows/cv-pdf.yml`, her `main`'e push'ta Chrome headless ile
  yeniden üretir ve commit'ler)
- `manifest.json`, `sw.js`, `pwa.js`, `icons/` — "Ana ekrana ekle" PWA desteği

## Yayın

GitHub Pages: Settings → Pages → Build and deployment → **Deploy from a
branch** → `main` / `(root)`.

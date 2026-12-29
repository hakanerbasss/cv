# CV — cv.wizaicorp.com

Hakan Erbaş'ın kişisel CV sitesi. Statik HTML + PWA, GitHub Pages ile
`https://hakanerbasss.github.io/cv/` adresinde yayınlanır;
`https://cv.wizaicorp.com/` ise `hakanerbasss/hakanerbasss.github.io`
reposundaki `deploy/cloudflare/cv-worker.js` Cloudflare Worker'ı ile buraya
ters vekil (reverse proxy) olarak bağlanır.

İkinci sekme `emel/` (Emel Ezgi Erbaş). Güncel Worker kodu `deploy/cloudflare/cv-worker.js`;
referanslı PDF için gereken secret ve KV tanımları o dosyanın başında yazar.

Bu repo daha önce `hakanerbasss.github.io` monorepo'sunun bir alt klasörüydü
(`cv/`); git geçmişiyle birlikte buraya ayrıştırıldı.

## Dosyalar

- `index.html` — tüm CV sayfası (ekran + yazdırma görünümü, üst menü mobilde
  hamburger ile toplanır). Türkçe/İngilizce dil desteği var: üst menüdeki
  TR/EN düğmesiyle değiştirilir, ziyaretçinin konumuna (IP üzerinden ülke,
  yedek olarak saat dilimi) göre varsayılan dil otomatik seçilir, seçim
  `localStorage`'da saklanır. `?lang=tr` / `?lang=en` adres parametresiyle
  dil zorlanabilir (PDF üretiminde kullanılır).
- `ats.html` — online başvuru formları için sade, ATS dostu CV; aynı
  `?lang=` parametresiyle Türkçe/İngilizce üretilir.
- `Hakan-Erbas-CV.pdf`, `Hakan-Erbas-CV-EN.pdf` — `index.html`'den otomatik
  üretilen Türkçe/İngilizce PDF'ler (`.github/workflows/cv-pdf.yml`, her
  `main`'e push'ta Chrome headless ile yeniden üretir ve commit'ler)
- `Hakan-Erbas-CV-ATS.pdf`, `Hakan-Erbas-CV-ATS-EN.pdf` — `ats.html`'den
  aynı şekilde otomatik üretilen Türkçe/İngilizce ATS PDF'leri
- `manifest.json`, `sw.js`, `pwa.js`, `icons/` — "Ana ekrana ekle" PWA desteği

## Yayın

GitHub Pages: Settings → Pages → Build and deployment → **Deploy from a
branch** → `main` / `(root)`.

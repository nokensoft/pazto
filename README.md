# Pazto Specialty Coffee — Website

Website multi-page untuk **Pazto Specialty Coffee, Timika**.
Live: https://nokensoft.github.io/pazto/

## Halaman
| File | Isi |
|---|---|
| `/` (`index.html`) | Beranda: hero, menu andalan, promo, tentang singkat, galeri, Google Review, lokasi |
| `/menu/` | Menu lengkap dengan filter kategori, pencarian, harga HOT/ICED, dan menu cetak |
| `/tentang/` | Cerita Pazto dan profil biji kopi |
| `/galeri/` | Galeri foto dengan lightbox |
| `/kontak/` | Alamat, jam buka, media sosial, Google Review, peta |
| `/links/` | Halaman "link in bio" untuk Instagram |

## Teknologi
HTML, Tailwind CSS (CDN), Alpine.js, Font Awesome (JS). Tanpa build step.

Font mengikuti menu dan logo: **Archivo Black** (judul tebal seperti "BEVERAGE MENU"),
**Nunito** (label kategori dan teks), **Montserrat** dengan spasi lebar (wordmark "PAZTO").
Warna: emas `#C9933A`, charcoal `#3A3638`, cream `#F7F2EA`.

## Control panel (Google Sheet)
Konten diatur dari Google Sheet **"00 Control Panel - Pazto Website"** di folder Google Drive
"115 Pazto Cafe (Timika)". Tab yang dibaca website:

- **Pengaturan**: alamat, jam buka, link Instagram/TikTok/WhatsApp, Google Review, Google Maps.
- **Menu**: kategori, nama, harga (dalam ribuan), deskripsi, gambar, `unggulan`, `tampil`.
- **Promo**: promo yang tampil di Beranda.

Supaya website bisa membaca sheet, sheet harus dibagikan sebagai
"Siapa saja yang memiliki link → Pelihat". ID sheet ada di `assets/js/app.js` (`PAZTO_CONFIG.sheetId`).
Jika sheet tidak bisa dibaca, website otomatis memakai data cadangan di folder `data/`.

## Jalankan lokal
```bash
python3 -m http.server 8080
# buka http://localhost:8080
```

## URL & SEO
Setiap halaman ada di subfolder sendiri (`menu/index.html`, dst.) sehingga URL tanpa `.html`,
misalnya `https://nokensoft.github.io/pazto/menu/`. Tiap halaman punya title, description,
canonical, Open Graph, dan Twitter Card sendiri. Beranda berisi data terstruktur
`CafeOrCoffeeShop` (JSON-LD). Tersedia `sitemap.xml`, `robots.txt`, dan `404.html`.
Gambar OG ada di `assets/img/og-*.jpg` (1200×630).

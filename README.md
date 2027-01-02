# Serpong Garden Village

Landing page statis dengan Astro, TypeScript, dan Tailwind CSS. React dan komponen shadcn/ui menangani pemilih tipe serta dialog pencarian. GSAP menangani animasi hero dan scroll. Motion menangani transisi pemilih tipe.

## Pengembangan

```sh
npm ci
npm run astro -- dev --background
npm run check
npm run build
npm run preview
```

Pagefind mengindeks HTML dalam `dist/` setelah build Astro. Gunakan preview hasil build untuk mencoba pencarian.

Salin [.env.example](.env.example) ke `.env` untuk membaca data terbit dari Sanity. `SANITY_READ_TOKEN` hanya diperlukan untuk dataset privat dan disimpan sebagai secret build. Gunakan `SANITY_PROJECT_ID= npm run build` untuk menguji situs dengan aset lokal.

## Memperbarui konten

Buka [Studio](studio/README.md) melalui `npm --prefix studio run dev`. Studio menyediakan empat menu:

- **Kontak sales** untuk nomor WhatsApp yang dipakai tombol dan formulir.
- **Lokasi kawasan** untuk menempel satu pasang koordinat yang disalin dari Google Maps.
- **Galeri video** untuk tautan video umum dan pilihan satu video di beranda.
- **Tipe unit** untuk nama, harga, deskripsi, spesifikasi, foto fasad, denah, dan galeri foto.

Situs memakai [katalog lokal](src/lib/landing.ts) jika belum ada unit terbit di Sanity. Teks beranda dan aset kawasan dikelola di [halaman Astro](src/pages/index.astro) dan `public/media/landing/`. Artikel dikelola di [katalog artikel lokal](src/lib/articles.ts).

Klik **Publish** untuk menyimpan perubahan Studio. Frontend membaca versi terbit ketika Astro melakukan build. Periksa hasil build Cloudflare untuk memastikan versi yang baru sudah tayang.

## Cloudflare Workers dan webhook

1. Hubungkan repo GitHub ke Worker yang namanya sama dengan [wrangler.jsonc](wrangler.jsonc), dengan direktori root repo ini. Atur Node.js 24.15 atau versi LTS yang kompatibel, build command `npm run build`, dan deploy command `npx wrangler deploy`.
2. Isi `SANITY_PROJECT_ID`, `SANITY_DATASET`, dan `SITE_URL` dengan domain produksi di environment build Workers. `SITE_URL` dipakai untuk canonical URL, Open Graph, dan sitemap.
3. Buat [Cloudflare Deploy Hook](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/) untuk branch produksi. Pasang URL-nya sebagai endpoint POST pada [webhook Sanity](https://www.sanity.io/docs/content-lake/webhooks) untuk create, update, dan delete. Gunakan filter berikut agar perubahan konten situs memicu build.

   ```groq
   coalesce(after()._type, before()._type) in [
     "siteSettings", "homePage", "project", "unitType"
   ]
   ```

4. Publikasikan perubahan uji di Studio dan periksa build yang dipicu hook. Simpan URL hook di pengaturan Sanity karena URL tersebut berfungsi sebagai kredensial.

## Pendataan formulir kontak

Worker menyimpan nama, tipe rumah, keperluan, dan waktu masuk ke tabel `leads` di D1. Setelah penyimpanan berhasil, situs membuka WhatsApp jika nomor sales sudah diatur. Admin bisa melihat permintaan di Cloudflare Dashboard melalui **D1 → sgv-leads → Console**.

Untuk menguji formulir secara lokal, pakai Wrangler agar endpoint Worker dan D1 ikut berjalan:

```sh
SANITY_PROJECT_ID= npm run build
npx wrangler d1 migrations apply LEADS_DB --local
npx wrangler dev
```

Buka situs dari URL yang dicetak Wrangler, lalu cek datanya dengan:

```sh
npx wrangler d1 execute LEADS_DB --local --command="SELECT name, unit_title, purpose, created_at FROM leads ORDER BY created_at DESC LIMIT 20"
```

Untuk produksi, buat database `sgv-leads` di akun Cloudflare yang menjalankan Worker, isi `database_id` pada binding `LEADS_DB` di `wrangler.jsonc`, lalu jalankan `npx wrangler d1 migrations apply LEADS_DB --remote` sebelum deploy. Pakai langkah migrasi yang sama saat ada perubahan skema database.

## Meta Pixel

Build produksi memakai Pixel `1852841476022357`. Gunakan **Events Manager → Test Events** untuk memeriksa `PageView` saat membuka halaman, `Lead` setelah form berhasil disimpan, dan `WhatsAppClick` saat pengunjung mengklik tautan ke WhatsApp. Pengalihan otomatis ke WhatsApp setelah form berhasil hanya dihitung sebagai `Lead`.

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

Salin [.env.example](.env.example) ke `.env` untuk membaca data Sanity yang sudah diterbitkan. `SANITY_READ_TOKEN` hanya diperlukan untuk dataset privat dan disimpan sebagai secret build. Pengaturan situs, homepage, proyek, unit, dan artikel diatur di [Studio](studio/README.md). Untuk pratinjau katalog dengan data contoh lokal, jalankan `SANITY_PROJECT_ID= npm run build`. Dengan project ID terisi, katalog dan promo memakai konten terbit. Isi nomor WhatsApp sales di pengaturan situs untuk menerima permintaan survei melalui WhatsApp.

## Memperbarui landing page

Jalankan `npm --prefix studio run dev` dari direktori ini untuk membuka Studio lokal. Frontend mengambil konten yang telah dipublikasikan saat Astro melakukan build.

- **Pengaturan situs** mengatur nama, logo, WhatsApp, alamat, dan teks footer.
- **Homepage** mengatur judul, deskripsi, foto hero, keunggulan, urutan tipe unggulan, dan promo bertanggal.
- **Tipe unit** mengatur harga, foto fasad, denah, dan foto galeri di tab masing-masing. Urutan galeri mengikuti urutan foto di Studio.
- **Proyek** mengatur masterplan, tautan peta, dan daftar lokasi terdekat.

Untuk menguji koneksi produksi, ubah satu caption galeri di Studio dan klik Publish. Periksa build baru di Cloudflare lalu buka tab tipe tersebut pada situs yang telah dideploy. Draf dan perubahan yang belum melalui build tidak muncul di situs publik.

## Cloudflare Workers dan webhook

1. Hubungkan repo GitHub ke Worker yang namanya sama dengan [wrangler.jsonc](wrangler.jsonc), dengan direktori root repo ini. Atur Node.js 24.15 atau versi LTS yang kompatibel, build command `npm run build`, dan deploy command `npx wrangler deploy`.
2. Isi `SANITY_PROJECT_ID`, `SANITY_DATASET`, dan `SITE_URL` dengan domain produksi di environment build Workers. `SITE_URL` dipakai untuk canonical URL, Open Graph, dan sitemap.
3. Buat [Cloudflare Deploy Hook](https://developers.cloudflare.com/workers/ci-cd/builds/deploy-hooks/) untuk branch produksi. Pasang URL-nya sebagai endpoint POST pada [webhook Sanity](https://www.sanity.io/docs/content-lake/webhooks) untuk create, update, dan delete. Gunakan filter berikut agar perubahan konten situs memicu build.

   ```groq
   coalesce(after()._type, before()._type) in [
     "siteSettings", "homePage", "project", "unitType", "article", "author", "category"
   ]
   ```

4. Publikasikan perubahan uji di Studio dan periksa build yang dipicu hook. Simpan URL hook di pengaturan Sanity karena URL tersebut berfungsi sebagai kredensial.

Artikel bertanggal mendatang dan promo di luar masa berlaku disaring pada saat build. Jika perubahan tanggal harus tampil tepat waktu tanpa edit dari Studio, jadwalkan pemanggilan deploy hook.

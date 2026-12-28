# Sanity Clean Content Studio

Congratulations, you have now installed the Sanity Content Studio, an open-source real-time content editing environment connected to the Sanity backend.

Now you can do the following things:

- [Read “getting started” in the docs](https://www.sanity.io/docs/introduction/getting-started?utm_source=readme)
- [Join the Sanity community](https://www.sanity.io/community/join?utm_source=readme)
- [Extend and build plugins](https://www.sanity.io/docs/content-studio/extending?utm_source=readme)

## Model konten real estate

| Schema | Penggunaan |
| --- | --- |
| `siteSettings` | Singleton: brand, logo, kontak sales, media sosial, footer, SEO default. |
| `homePage` | Singleton: hero, CTA, keunggulan, pilihan proyek/unit/artikel, galeri, promo, testimoni, FAQ. |
| `project` | Informasi perumahan, lokasi, fasilitas, galeri/progres pembangunan, denah kawasan, brosur. |
| `unitType` | Tipe rumah dalam satu proyek: spesifikasi, harga mulai dalam IDR, ketersediaan, denah, galeri. |
| `article` | Artikel dengan referensi penulis/kategori dan isi Portable Text yang menerima foto/video. |
| `author` | Profil penulis artikel. |
| `category` | Kategori artikel. |

Mulai dengan mengisi pengaturan situs, proyek, tipe unit, lalu homepage. Buat penulis dan
kategori sebelum menerbitkan artikel. Pilihan konten di homepage menggunakan reference;
urutan array menentukan urutan pilihan tersebut. `unitType.project` menentukan proyek
pemilik tipe unit; tipe unit bukan inventori rumah individual.

Objek bersama: `seo`, `contentImage`, `video`, `callToAction`, `faq`, `testimonial`, dan
`promotion`. Galeri, FAQ, promo, dan testimoni diedit di dokumen pemiliknya. File foto
tetap dapat digunakan kembali melalui pemilih asset Sanity. Foto memiliki hotspot,
teks alternatif, caption, dan kategori opsional (aktual, rendering, progres, atau denah).
Video menyimpan URL HTTPS YouTube/Vimeo; brosur menggunakan asset file PDF.

Harga yang kosong berarti harga belum ditampilkan, bukan harga nol. Frontend nantinya
perlu menyediakan fallback kontak sales, menggabungkan SEO halaman dengan SEO default,
merender blok foto/video Portable Text, serta menyaring artikel berdasarkan
`publishedAt` dan promo berdasarkan `startsAt`/`endsAt`. Field tanggal tidak otomatis
menjadwalkan publikasi atau menghapus konten dari website. Schema ini belum mencakup
integrasi frontend, webhook rebuild, atau deployment.

## Impor konten landing page lokal

Jalankan `npm run import:landing` dari direktori Studio menggunakan akun CLI yang memiliki akses tulis ke project `nw4i9fgg`, dataset `production`. Jika CLI meminta autentikasi, jalankan `npx sanity login` dengan akun proyek lalu ulangi perintah impor.

Impor menyiapkan draf pengaturan situs, homepage, proyek, dan empat tipe rumah dari data contoh lokal. Aset gambar diunggah ke dataset. Unit dicocokkan berdasarkan proyek beserta ID, slug, atau nama tipe asal. Nama yang berubah tetap dapat dicocokkan melalui slug asal. Field yang sudah terisi dipertahankan dan item galeri baru ditambahkan di akhir.

Setelah verifikasi impor berhasil, periksa draf di Studio. Konfirmasi status pemasaran proyek, ketersediaan unit, harga, dan tanggal berlaku promo dari sales. Sumber lokal tidak menetapkan status atau tanggal tersebut. Untuk menayangkan konten, publikasikan proyek, tipe unit, pengaturan situs, kemudian homepage.

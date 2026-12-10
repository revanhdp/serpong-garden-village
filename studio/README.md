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

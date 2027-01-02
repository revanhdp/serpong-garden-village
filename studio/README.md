# Studio Serpong Garden Village

Jalankan `npm --prefix studio run dev` dari root repo untuk membuka Studio lokal.

| Menu | Konten yang bisa diedit |
| --- | --- |
| Kontak sales | Nomor WhatsApp sales dalam format internasional, misalnya `628123456789`. |
| Lokasi kawasan | Satu input koordinat Google Maps. Klik kanan pada pin, klik angka koordinat untuk menyalinnya, lalu tempel di Studio. |
| Galeri video | Semua video proyek dan pilihan satu video untuk beranda. |
| Tipe unit | Nama, harga, deskripsi, spesifikasi, foto fasad, denah, dan galeri foto tiap unit. |

Untuk klip dari perangkat, pilih **Unggah file video** dan gunakan MP4 dengan codec H.264 atau WebM. Kolom tautan boleh kosong setelah file diunggah. Jika kedua sumber diisi, situs memutar file unggahan. Untuk video dari media sosial, tempel tautan publik dari YouTube, Instagram, TikTok, Facebook, atau Vimeo. Galeri menampilkan gambar sampul TikTok jika tersedia. Klik kartu untuk membuka player. Gambar sampul dari Studio bisa dipakai untuk mengganti sampul otomatis.

Nyalakan **Tampilkan di beranda** pada satu video. Jika belum ada pilihan, video pertama di daftar akan dipakai. Halaman Galeri menampilkan semua video, termasuk video yang sudah terbit dari struktur lama.

Tambahkan teks alternatif pada setiap foto. Untuk mengubah urutannya di situs, geser foto di galeri unit. Saat foto fasad, denah, atau galeri unit kosong, situs memakai aset lokal sesuai tipe.

Klik **Publish** setelah selesai. Perubahan akan tampil setelah situs dibangun ulang. Teks beranda dan artikel diedit di kode. Dokumen dan field lama tetap tersimpan di dataset produksi.

## Impor aset contoh

`npm run import:landing` dari folder Studio memakai akses tulis akun CLI untuk mengunggah aset contoh ke dataset `production` dan mengisi draf. Jalankan hanya bila perlu mengisi ulang aset awal. Impor lama juga menyimpan salinan teks dan spesifikasi pada field arsip. Periksa draf dan klik **Publish** pada dokumen yang dibutuhkan.

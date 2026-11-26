# KasirKu Mikro

Aplikasi kasir sederhana untuk UMKM mikro. Membantu mencatat penjualan, pengeluaran, stok, HPP, dan perkiraan keuntungan melalui web yang nyaman digunakan di ponsel dan dapat dipasang sebagai PWA.

## Menjalankan

Aplikasi tidak memerlukan proses build atau dependensi. Sajikan berkas repository melalui web server statis (contoh: GitHub Pages), lalu buka URL-nya di browser.

> Service worker dan pemasangan PWA memerlukan HTTPS (localhost juga didukung). Membuka `index.html` langsung melalui `file://` hanya menjalankan halaman web; pengaya edit memerlukan aplikasi yang disajikan melalui HTTPS atau localhost agar service worker aktif.

## Fitur versi awal

- Dashboard penjualan, pengeluaran, estimasi laba, dan stok menipis.
- Daftar produk dengan harga jual, modal/HPP, dan stok.
- Pencatatan penjualan dengan pengurangan stok otomatis.
- Pencatatan pengeluaran berdasarkan kategori.
- Riwayat transaksi dan ekspor laporan CSV.
- Edit produk dan transaksi. Perubahan penjualan mengembalikan stok lama lalu menerapkan stok berdasarkan perubahan.
- Penyimpanan lokal di browser dan cache offline melalui service worker.
- Tampilan responsif dan manifest PWA untuk pemasangan di perangkat Android.

## Penyimpanan dan batasan

Data disimpan di `localStorage` browser pada perangkat yang digunakan. Data tidak otomatis tersinkron ke perangkat lain atau cloud. Hapus data browser dapat menghilangkan catatan; fitur backup/restore dan akun cloud belum tersedia. Fitur edit memerlukan service worker aktif dan halaman dibuka melalui HTTPS/localhost. Data transaksi yang tersimpan sebelum versi ini masih dapat diedit, selama produk terkait masih tersedia.

Pencatatan QRIS manual dan OCR melalui API belum diaktifkan. Integrasi QRIS asli maupun OCR API memerlukan pemilihan penyedia, kredensial, server/backend untuk melindungi kunci API, serta konfigurasi pembayaran dan callback; jangan menaruh secret API di berkas frontend.

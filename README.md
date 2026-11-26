# KasirKu Mikro

Aplikasi kasir sederhana untuk UMKM mikro. Membantu mencatat penjualan, pengeluaran, stok, HPP, dan perkiraan keuntungan melalui web yang nyaman digunakan di ponsel dan dapat dipasang sebagai PWA.

## Menjalankan

Aplikasi ini tidak memerlukan proses build atau dependensi. Sajikan berkas repository melalui web server statis (contoh: GitHub Pages), lalu buka URL-nya di browser.

> Service worker dan pemasangan PWA memerlukan HTTPS (localhost juga didukung). Membuka `index.html` langsung melalui `file://` hanya menjalankan aplikasi sebagai halaman web.

## Fitur versi awal

- Dashboard penjualan, pengeluaran, estimasi laba, dan stok menipis.
- Daftar produk dengan harga jual, modal/HPP, dan stok.
- Pencatatan penjualan dengan pengurangan stok otomatis.
- Pencatatan pengeluaran berdasarkan kategori.
- Riwayat transaksi dan ekspor laporan CSV.
- Penyimpanan lokal di browser dan cache offline melalui service worker.
- Tampilan responsif dan manifest PWA untuk pemasangan di perangkat Android.

## Penyimpanan dan batasan

Data versi awal disimpan di `localStorage` browser pada perangkat yang digunakan. Data tidak otomatis tersinkron ke perangkat lain atau cloud. Hapus data browser dapat menghilangkan catatan; fitur backup/restore dan akun cloud belum tersedia. PWA dapat dipasang dari menu browser yang mendukung instalasi aplikasi.

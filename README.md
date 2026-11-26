# KasirKu Mikro

Aplikasi kasir sederhana untuk UMKM mikro. Membantu mencatat penjualan, pengeluaran, stok, HPP, dan perkiraan keuntungan melalui web yang nyaman digunakan di ponsel dan dapat dipasang sebagai PWA.

## Menjalankan

Aplikasi tidak memerlukan proses build atau dependensi. Di Vercel, impor repository ini sebagai proyek statis dengan Vercel Functions pada direktori `api/`.

> PWA dan service worker memerlukan HTTPS (localhost juga didukung). Untuk uji lokal Vercel Functions, gunakan Vercel CLI (`vercel dev`).

## Fitur versi awal

- Dashboard penjualan, pengeluaran, estimasi laba, dan stok menipis.
- Daftar produk dengan harga jual, modal/HPP, dan stok.
- Pencatatan penjualan dengan pengurangan stok otomatis.
- Pencatatan pengeluaran berdasarkan kategori.
- Riwayat transaksi dan ekspor laporan CSV.
- Edit produk dan transaksi.
- Pembayaran QRIS melalui Midtrans Snap Sandbox, status diverifikasi kembali ke server Midtrans, lalu transaksi dicatat di browser setelah pembayaran terkonfirmasi.
- Penyimpanan lokal di browser dan cache offline melalui service worker.
- Tampilan responsif dan manifest PWA untuk pemasangan di perangkat Android.

## Deploy ke Vercel dan konfigurasi Midtrans Sandbox

1. Di Vercel, buat/import proyek dari `rahayucukur/Kasirku-Mikro` (atau sambungkan proyek yang ada di **Settings → Git**). Atur root proyek ke folder repository.
2. Di **Project Settings → Environment Variables**, tambahkan:
   - `MIDTRANS_SERVER_KEY` — Server Key Sandbox dari dashboard Midtrans. Simpan sebagai secret; jangan pernah menaruhnya di frontend atau Git.
   - `MIDTRANS_IS_PRODUCTION` — set `false` (fungsi menolak bila nilainya `true`).
   - `APP_URL` — URL deployment kanonis, misalnya `https://nama-proyek.vercel.app`.
3. Deploy ulang setelah menyimpan environment variables.
4. Di pengaturan notifikasi Midtrans Sandbox, atur Payment Notification URL ke `https://nama-proyek.vercel.app/api/payments/notification`.
5. Pastikan QRIS diaktifkan untuk akun Sandbox Midtrans. Buka aplikasi melalui URL HTTPS deployment dan tekan **Bayar QRIS**.

Client Key dan Merchant ID tidak diperlukan untuk alur ini: backend memakai Server Key untuk membuat Snap redirect dan memeriksa status dari Midtrans. Jangan pernah mengirim Server Key melalui chat atau meng-commit secret ke repository.

## Alur dan batasan pembayaran

Backend membuat pesanan Snap dengan metode QRIS saja. Setelah pembeli kembali ke aplikasi, frontend meminta status ke `/api/payments/status`; transaksi baru dimasukkan ke catatan lokal setelah status Midtrans menunjukkan `settlement` (atau `capture` yang diterima) dan nominal cocok. Notification endpoint memvalidasi signature SHA-512 Midtrans; status final tetap diperiksa langsung dari API Midtrans.

Versi ini belum memiliki database bersama atau rekonsiliasi cloud: catatan penjualan disimpan pada browser/perangkat yang memulai transaksi. Pembayaran yang berhasil dari perangkat lain tidak otomatis masuk ke perangkat kasir. Endpoint Sandbox ini sengaja menolak mode produksi. Sebelum penggunaan produksi, diperlukan review dan konfigurasi terpisah, penyimpanan backend persisten/idempotensi, pemantauan, batasan request, dan pengujian menyeluruh. OCR API belum terintegrasikan.

## Keamanan dan data

Data kasir disimpan di `localStorage` browser pada perangkat yang digunakan. Data tidak otomatis tersinkron ke perangkat lain atau cloud. Hapus data browser dapat menghilangkan catatan; lakukan backup berkala.

# Alur Penggunaan Undangin

Panduan langkah demi langkah memakai web Undangin, dari calon pengantin yang baru melihat-lihat sampai tamu yang membuka undangan. Bagian akhir berisi cara menjalankan aplikasi dan catatan teknis.

---

## Ringkasan alur

```
Lihat katalog → Pratinjau template → Pakai template
      → Masuk / Daftar (sekali saja)
      → Isi nama & tanggal → Editor (simpan otomatis)
      → Terbitkan → Bayar paket → Terbitkan
      → Bagikan tautan ke tamu → Tamu RSVP & kirim ucapan
      → Pantau di Kelola & Tamu
```

Prinsipnya: **gratis untuk mencoba dan mendesain, bayar hanya saat siap terbit.** Pengguna tidak perlu memilih paket di awal.

---

## 1. Pengunjung (belum punya akun)

| Halaman | Alamat | Yang bisa dilakukan |
|---|---|---|
| Beranda | `/#/` | Mengenal fitur, melihat contoh undangan |
| Katalog Desain | `/#/template` | Mencari template berdasarkan gaya, adat, atau warna |
| Pratinjau Template | `/#/template/<slug>` | Mencoba template layar penuh dengan data contoh, mengganti sampul 3D |
| Paket & Biaya | `/#/harga` | Membandingkan paket, mengecek kode promo |

Data contoh di pratinjau (pasangan "Laras & Bima") hanya untuk peragaan dan **tidak** disimpan ke database.

## 2. Mulai membuat undangan

1. Di halaman pratinjau atau katalog, tekan **Pakai Template**.
2. Bila belum masuk, Anda diarahkan ke **Masuk**. Ada keterangan bahwa setelah masuk Anda langsung lanjut membuat undangan.
   - Belum punya akun → **Daftar gratis**: nama, email, dan kata sandi (minimal 8 karakter). Cukup satu langkah, tanpa kode OTP.
3. Setelah masuk/daftar Anda kembali otomatis ke **Dasbor** (`/#/app`) dengan form **Buat Undangan** yang sudah terbuka, dan template yang tadi dipilih sudah terpilih.
4. Isi **nama panggilan wanita**, **nama panggilan pria**, dan **tanggal acara**, lalu tekan **Buat & Buka Editor**.

> Pengguna baru yang mendaftar tanpa memilih template juga langsung diajak membuat undangan pertama.

## 3. Mendesain di editor

Alamat: `/#/app/undangan/<id>/editor`

- Panel kiri adalah formulir: mempelai, acara, kisah cinta, galeri, musik, amplop digital, tampilan, dan pengaturan tautan.
- Panel kanan adalah pratinjau langsung (desktop atau ponsel).
- **Perubahan tersimpan otomatis** sekitar 1 detik setelah Anda berhenti mengetik. Bila gagal (misalnya koneksi putus atau tautan sudah dipakai orang lain), muncul pemberitahuan dan status menjadi "belum tersimpan".
- Template bisa diganti kapan saja tanpa kehilangan isi.
- **Sambutan suara pengantin** (bagian *5. Musik & Sambutan Suara*): tekan **Rekam Suara** (izinkan mikrofon) atau **Unggah File**, maksimal 60 detik / 3 MB. Dengar ulang, lalu tekan **Simpan Sambutan**. Sambutan bisa dinonaktifkan tanpa dihapus.
  - **Subtitle**: saat merekam di Chrome/Edge, subtitle dibuat otomatis lengkap dengan waktunya. Ejaan dan waktunya bisa diperbaiki baris demi baris. Untuk file unggahan, tempel teks lengkap lalu tekan **Bagi jadi subtitle**.
  - **Lihat Sambutan** menampilkan layar sambutan persis seperti yang dilihat tamu.
- Di halaman pratinjau template, tampilan pratinjau tetap seperti biasa. Menekan **Buka Undangan** di sampul membuka halaman penuh sambutan dari pasangan contoh: teksnya dibacakan suara peramban (bila tersedia suara bahasa Indonesia, misalnya di Edge/Chrome) dan subtitlenya berjalan. Tombol **Selesai** kembali ke pratinjau. Ini hanya contoh; di undangan sungguhan yang terdengar adalah rekaman pengantin, dan undangan terbuka otomatis setelah sambutan selesai.
- Isi awal (acara, kutipan, galeri) adalah **contoh yang perlu diganti**. Nama orang tua sengaja dikosongkan supaya wajib diisi sendiri.

## 4. Menerbitkan dan membayar

1. Tekan **Terbitkan** di editor. Muncul checklist:
   - **Kelengkapan data wajib**: klik item yang masih kurang untuk langsung lompat ke kolomnya.
   - **Status paket**: bila belum dibayar, tekan **Bayar Paket …**.
2. Halaman **Pembayaran** (`/#/app/checkout/<id>`):
   - Paket bisa diganti (Basic / Premium / Eksklusif); harga dihitung ulang oleh server.
   - Kode promo opsional (contoh bawaan: `HEMAT10`).
   - Cara bayar mengikuti pengaturan server (lihat bagian *Mode pembayaran* di bawah).
3. Setelah **lunas**, tekan **Lanjut Terbitkan Undangan**. Editor terbuka dengan dialog terbitkan yang sudah siap, lalu tekan **Terbitkan Sekarang**.

Undangan hanya bisa terbit bila ada pesanan berstatus **lunas** untuk undangan tersebut. Aturan ini dicek di server, bukan hanya di tampilan.

## 5. Mengelola tamu, RSVP, dan ucapan

Dari Dasbor tekan **Kelola & Tamu** (`/#/app/undangan/<id>/kelola`):

| Tab | Fungsi |
|---|---|
| Ringkasan | Statistik tamu, kehadiran, dan ucapan |
| Tamu | Tambah tamu satu per satu atau **Impor Excel/CSV**; kirim tautan personal lewat WhatsApp (status otomatis jadi *terkirim*) |
| RSVP | Daftar konfirmasi kehadiran, filter, dan ekspor |
| Ucapan | Sembunyikan atau hapus ucapan yang tidak pantas |
| Pengaturan | Ubah tautan (`/u/<slug>`), kata sandi undangan, tanggal kedaluwarsa, hapus undangan/akun |

Kartu undangan di Dasbor menampilkan jumlah **Tamu / RSVP / Ucapan** asli dari database.

## 6. Tamu membuka undangan

- Tautan: `/#/u/<slug>?to=Nama+Tamu`. Nama tamu tampil di sampul dan otomatis terisi di form.
- Bila pengantin merekam sambutan, setelah tamu menekan **Buka Undangan** muncul layar sambutan: foto pasangan dengan cincin progres, tulisan "Pesan suara untuk <nama tamu>", dan suara pengantin langsung diputar. Undangan terbuka otomatis saat sambutan selesai, atau lebih cepat lewat **Lanjut ke undangan**. Musik latar baru mulai setelahnya. Berlaku di semua template; di Sekar Kencana sambutan muncul setelah animasi amplop terbuka, di Nusa 3D setelah tombol **Masuk ke Desa**. Subtitle tampil bergantian mengikuti suara.
- Tamu tidak perlu akun. Mereka bisa **RSVP** (hadir / tidak / ragu + jumlah orang) dan **mengirim ucapan**, dan keduanya langsung masuk ke database.
- Bila undangan diberi **kata sandi**, tamu harus memasukkannya dulu. Kata sandi dicek di server dan tidak pernah dikirim ke peramban.
- Undangan yang masih **draf** tidak bisa dibuka tamu; pemiliknya tetap bisa melihat pratinjau.
- Alat uji ganti tema/sampul di pojok kanan atas hanya muncul untuk pemilik undangan.

## 7. Administrator

Masuk dengan akun admin (dibuat otomatis dari `ADMIN_EMAIL` / `ADMIN_PASSWORD`) → diarahkan ke **Panel Admin** (`/#/admin`):

- Statistik platform (pengguna, undangan terbit, pendapatan).
- Kelola template, harga paket, dan kode promo.
- **Pengguna & Transaksi**: tangguhkan akun dan **verifikasi pembayaran** (Tandai Lunas / Tolak) untuk mode manual.
- Moderasi konten: tindak laporan, sembunyikan ucapan, nonaktifkan (takedown) undangan.

---

## Mode pembayaran

Diatur di `backend/.env` lewat `PAYMENT_MODE`:

| Mode | Perilaku | Cocok untuk |
|---|---|---|
| `simulasi` (bawaan) | Tombol **Bayar (mode uji)** langsung menandai lunas | Pengembangan & demo |
| `manual` | Halaman bayar menampilkan rekening dari `PAYMENT_ACCOUNTS`; pengguna menekan **Saya sudah transfer**, lalu admin menekan **Tandai Lunas** di panel admin | Produksi sebelum ada payment gateway |

Contoh `PAYMENT_ACCOUNTS=BCA|1234567890|PT Undangin;Mandiri|0987654321|PT Undangin`

Integrasi payment gateway otomatis (Midtrans/Xendit) belum dibuat. Titik pasangnya ada di `POST /api/orders/:id/bayar` (`backend/src/routes/orders.routes.ts`).

---

## Menjalankan aplikasi

Prasyarat: **Node.js 22.5 atau lebih baru** dan **MySQL 8** (mis. Laragon). Isi `DB_*` di `backend/.env`; database `weddinginv_db` dan tabelnya dibuat otomatis.

```bash
npm run install:all
```

```bash
cp backend/.env.example backend/.env
```

Edit `backend/.env`: isi `JWT_SECRET` dengan string acak panjang, lalu atur `ADMIN_EMAIL` / `ADMIN_PASSWORD`. (Bila lupa, `npm run dev` akan menyalinnya otomatis dari contoh.)

Jalankan backend dan frontend sekaligus dari folder utama:

```bash
npm run dev
```

Frontend saja tidak cukup: tanpa backend, katalog akan menampilkan pesan "Server sedang tidak dapat dihubungi". Bila ingin terpisah, pakai `npm run dev:backend` dan `npm run dev:frontend` di dua terminal.

Buka http://localhost:3000. Saat dev, Vite meneruskan semua panggilan `/api` ke backend di port 5000, jadi tidak perlu pengaturan CORS.

Database tersimpan di `backend/data/undangin.db`. Hapus file itu untuk mulai dari awal; katalog template, paket, kode promo, dan akun admin akan diisi ulang otomatis saat server berjalan.

## Catatan teknis singkat

- **Backend**: Express + TypeScript (`backend/src`). Kata sandi di-hash dengan scrypt dan sesi memakai token JWT (berlaku 30 hari).
- **Frontend**: semua akses data lewat `frontend/src/lib/dataLayer.ts`, yang memanggil API melalui `frontend/src/lib/api.ts`. Data pengguna tidak lagi disimpan di localStorage; yang disimpan hanya token sesi.
- **Keamanan data**: harga dan diskon dihitung di server; pengguna hanya bisa melihat dan mengubah undangan, tamu, dan pesanan miliknya sendiri; endpoint admin dicek perannya di server.
- Daftar endpoint lengkap ada di `backend/README.md`.

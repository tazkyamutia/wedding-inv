# Analisis Kebutuhan Database `wedding_inv`

Analisis ini diturunkan dari fitur yang sudah ada di web (lihat `ALUR_PENGGUNAAN.md`, `backend/src/types.ts`, dan form editor di `frontend/src/engine/schema/invitationSchema.ts`). Skema siap pakai ada di [`wedding_inv.sql`](wedding_inv.sql) (MySQL 8, InnoDB, utf8mb4).

## Aktor dan kebutuhan data

| Aktor | Yang dilakukan | Data yang dibutuhkan |
|---|---|---|
| Pengunjung | Lihat katalog, pratinjau, harga, cek promo | template, paket, kode promo |
| Pasangan | Daftar/masuk, buat & edit undangan, bayar, kelola tamu | akun, undangan + seluruh isinya, file unggahan, pesanan, tamu |
| Tamu | Buka undangan, RSVP, kirim ucapan | tamu (tautan `?to=`), RSVP, ucapan |
| Admin | Statistik, kelola katalog, verifikasi bayar, moderasi | semua tabel + laporan moderasi, rekening platform |

## Daftar tabel (23)

### 1. Akun
| Tabel | Isi | Relasi |
|---|---|---|
| `users` | Pengguna: nama, email, WhatsApp opsional (`+628…`), `password_hash` (akun Google diisi hash acak), peran (`pasangan`/`admin`/`kreator`), status (`aktif`/`ditangguhkan`) | — |

### 2. Katalog
| Tabel | Isi | Relasi |
|---|---|---|
| `plans` | Paket Basic/Premium/Eksklusif: harga, harga coret, batas tamu & foto, masa aktif, `tingkat` untuk membandingkan paket | — |
| `plan_features` | Poin fitur di kartu harga (termasuk / tidak) | N:1 `plans` |
| `templates` | Tema desain: slug, kategori, paket minimal, thumbnail, warna dominan & varian sampul (JSON), punya 3D, populer | N:1 `plans`, N:1 `users` (kreator) |
| `template_features` | Poin fitur unggulan tiap template | N:1 `templates` |

### 3. File
| Tabel | Isi | Relasi |
|---|---|---|
| `media_files` | Catatan setiap file unggahan (foto, audio sambutan, musik, QRIS): nama file di disk, mime, ukuran, URL | N:1 `users` |

### 4. Undangan dan isinya
| Tabel | Isi | Kardinalitas |
|---|---|---|
| `invitations` | Inti undangan: pemilik, template, slug, status (`draf`/`terbit`/`kedaluwarsa`/`takedown`), tanggal acara, kata sandi (hash), kedaluwarsa, bahasa, zona waktu, teks kustom, musik, QRIS & alamat kado, pengaturan tampilan | N:1 `users`, N:1 `templates` |
| `couple_profiles` | Mempelai pria & wanita: nama lengkap, panggilan, orang tua, foto, Instagram | tepat 2 per undangan (`UNIQUE invitation_id + jenis`) |
| `events` | Rangkaian acara: nama, tanggal, jam, lokasi, alamat, link peta | 1:N |
| `love_stories` | Linimasa kisah cinta | 1:N |
| `gallery_photos` | Galeri foto + caption + urutan | 1:N (maks. `plans.batas_foto`) |
| `gift_accounts` | Rekening amplop digital pasangan | 1:N |
| `voice_greetings` | Sambutan suara: audio, durasi, teks, aktif | 1:0..1 |
| `voice_greeting_subtitles` | Baris subtitle sambutan + detik mulai | 1:N dari `voice_greetings` |
| `invitation_sections` | Urutan & visibilitas 10 section (cover … closing) | 1:N |
| `invitation_versions` | Riwayat versi: snapshot lengkap isi undangan (JSON) untuk dipulihkan | 1:N |

### 5. Tamu
| Tabel | Isi | Relasi |
|---|---|---|
| `guests` | Daftar tamu: nama, kelompok, kontak WA, kode tautan personal, status kirim (`belum_dikirim`/`terkirim`/`dibuka`) | N:1 `invitations` |
| `rsvps` | Konfirmasi hadir/tidak/ragu, jumlah orang, catatan | N:1 `invitations`, N:0..1 `guests` |
| `wishes` | Ucapan & doa, flag `tampil` untuk disembunyikan | N:1 `invitations`, N:0..1 `guests` |

### 6. Transaksi
| Tabel | Isi | Relasi |
|---|---|---|
| `promo_codes` | Kode promo, diskon %, kuota, masa berlaku | — |
| `orders` | Pesanan paket per undangan: harga saat beli, promo, diskon, total, metode, status (`menunggu`/`lunas`/`gagal`), bukti & waktu konfirmasi, admin verifikator | N:1 `users`, `invitations`, `plans`, `promo_codes` |
| `payment_accounts` | Rekening tujuan transfer milik platform (mode manual), pengganti `PAYMENT_ACCOUNTS` di `.env` | — |

### 7. Moderasi
| Tabel | Isi | Relasi |
|---|---|---|
| `moderation_reports` | Laporan ucapan/undangan tidak pantas, status & catatan tindakan | N:0..1 `wishes`, `invitations`, `users` (admin) |

## Diagram relasi

```
users ─┬─< invitations >── templates >── plans ──< plan_features
       │        │                │
       │        │                └──< template_features
       │        ├──< couple_profiles (2)
       │        ├──< events
       │        ├──< love_stories
       │        ├──< gallery_photos
       │        ├──< gift_accounts
       │        ├──o voice_greetings ──< voice_greeting_subtitles
       │        ├──< invitation_sections
       │        ├──< invitation_versions
       │        ├──< guests ──< rsvps / wishes (guest_id opsional)
       │        ├──< rsvps
       │        ├──< wishes ──< moderation_reports
       │        └──< orders >── plans, promo_codes
       ├──< orders
       └──< media_files
```

## Keputusan desain

- **Dinormalisasi, bukan satu kolom JSON.** Backend sekarang (MySQL, lewat `backend/src/db.ts`) menyimpan isi undangan sebagai satu kolom JSON `config`. Di MySQL, bagian yang berulang (acara, galeri, kisah cinta, rekening, subtitle, section) dipecah jadi tabel sendiri supaya bisa di-query, dihitung (mis. batas foto per paket), dan dijaga foreign key. Pengaturan bernilai tunggal (tampilan, musik, teks) cukup jadi kolom di `invitations`.
- **JSON hanya untuk dua hal:** daftar warna/varian sampul template (array kecil yang tidak pernah dicari) dan snapshot `invitation_versions` (memang harus utuh agar bisa dipulihkan).
- **Kata sandi selalu di-hash.** `users.password_hash` dan `invitations.kata_sandi_hash` diisi dengan `password_hash()` dan dicek dengan `password_verify()` di PHP. Kolom 255 karakter sesuai rekomendasi PHP.
- **Harga dibekukan di pesanan.** `orders.harga_paket`, `diskon`, `jumlah` menyimpan nilai saat transaksi, jadi perubahan harga paket nanti tidak mengubah riwayat.
- **Hapus berantai.** Menghapus undangan ikut menghapus isi, tamu, RSVP, dan ucapannya (`ON DELETE CASCADE`), tapi pesanan tetap ada (`invitation_id` jadi `NULL`) untuk laporan pendapatan.
- **Akun admin tidak di-seed di SQL** agar kata sandi tidak tertulis di file. Buat lewat skrip PHP sekali jalan memakai `password_hash()`.

## Query penting

```sql
-- Boleh terbit? (harus ada pesanan lunas)
SELECT 1 FROM orders WHERE invitation_id = ? AND status = 'lunas' LIMIT 1;

-- Kartu dasbor: jumlah tamu / RSVP / ucapan per undangan milik user
SELECT i.id, i.slug, i.status,
  (SELECT COUNT(*) FROM guests g WHERE g.invitation_id = i.id) AS tamu,
  (SELECT COUNT(*) FROM rsvps  r WHERE r.invitation_id = i.id) AS rsvp,
  (SELECT COUNT(*) FROM wishes w WHERE w.invitation_id = i.id) AS ucapan
FROM invitations i WHERE i.user_id = ?;

-- Ringkasan kehadiran
SELECT kehadiran, COUNT(*) AS jumlah_rsvp, SUM(jumlah_orang) AS jumlah_orang
FROM rsvps WHERE invitation_id = ? GROUP BY kehadiran;

-- Paket aktif undangan (untuk cek batas foto/tamu)
SELECT p.* FROM orders o JOIN plans p ON p.id = o.plan_id
WHERE o.invitation_id = ? AND o.status = 'lunas'
ORDER BY p.tingkat DESC LIMIT 1;
```

## Contoh koneksi PHP (PDO)

```php
<?php
$pdo = new PDO(
    'mysql:host=127.0.0.1;dbname=wedding_inv;charset=utf8mb4',
    'root', '',
    [PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
     PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC]
);
```

Selalu pakai prepared statement (`$pdo->prepare(...)->execute([...])`) untuk mencegah SQL injection.

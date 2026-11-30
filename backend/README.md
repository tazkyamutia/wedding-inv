# Undangin Backend API

REST API untuk platform undangan pernikahan digital Undangin. Dibangun dengan Express + TypeScript, dengan penyimpanan permanen di PostgreSQL (mis. Supabase) bila `DATABASE_URL` diisi. Bila kosong, server memakai SQLite bawaan Node (`node:sqlite`, Node ≥ 22.5) untuk pengembangan lokal tanpa server database.

Alur penggunaan web dari sisi pengguna ada di [`../ALUR_PENGGUNAAN.md`](../ALUR_PENGGUNAAN.md).

## Menjalankan

```bash
npm install
cp .env.example .env   # lalu isi JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run dev            # http://localhost:5000
```

Produksi: `npm run build`, lalu `npm start`.

### Database Supabase

1. Buat project di [supabase.com](https://supabase.com), lalu buka **Connect** → **Session pooler** dan salin connection string-nya (mode ini mendukung IPv4; koneksi *Direct* hanya IPv6).
2. Isi `DATABASE_URL` di `backend/.env` dengan string tersebut, ganti `[YOUR-PASSWORD]` dengan kata sandi database.
3. Jalankan `npm run dev`. Tabel, indeks, unique key, dan foreign key dibuat otomatis, Row Level Security diaktifkan tanpa policy sehingga tabel tidak bisa dibaca lewat Data API/anon key, hanya lewat server ini.

   Setiap tabel berbentuk kolom & baris biasa (mis. `users.email`, `orders.jumlah`, `wishes.waktu`); hanya isi yang bersarang (konfigurasi undangan, daftar fitur, palet warna) disimpan sebagai kolom `jsonb`. Skema kolom tiap tabel ada di `src/store.ts`. Database format lama (`id + data` JSON) dipindahkan otomatis saat server menyala, dan tabel lamanya disimpan sebagai `<nama>_lama`; hapus tabel `_lama` itu bila data sudah dicek.
4. Punya data lama di SQLite? Pindahkan sekali dengan `npm run db:migrate` (dokumen yang sudah ada di Supabase dilewati; tambahkan `-- --timpa` untuk menimpa).

Di Node 22.5–23.x, mode SQLite dan `db:migrate` butuh `NODE_OPTIONS=--experimental-sqlite`. Mode PostgreSQL tidak butuh flag ini.

Foto unggahan dikirim ke CDN Kroombox bila `CDN_API_URL` dan `CDN_API_KEY` (atau `CDN_JWT_TOKEN`) terisi; alamat fotonya `<CDN_PUBLIC_URL>/api/bridge/view/<fileId>`. Audio, dan foto saat CDN tidak aktif, disimpan di disk server (`UPLOAD_DIR`), bukan di database. Status CDN dicetak saat server mulai (`[cdn] Penyimpanan foto: …`).

Saat pertama kali jalan, server mengisi katalog template, paket harga, kode promo `HEMAT10`, dan akun admin dari `.env`. Tidak ada pengguna atau tamu palsu.

## Environment

| Variabel | Keterangan |
|---|---|
| `PORT` | Port server (bawaan `5000`) |
| `CLIENT_URL` | Origin frontend untuk CORS; boleh beberapa, pisahkan dengan koma |
| `JWT_SECRET` | Kunci penandatangan token sesi (wajib, minimal 16 karakter) |
| `DATABASE_URL` | Connection string PostgreSQL/Supabase (Session pooler). Kosong = SQLite lokal |
| `DATABASE_SSL` | Kosong: TLS tanpa verifikasi sertifikat (cocok untuk Supabase; mati otomatis untuk localhost). `verify` = verifikasi sertifikat, `disable` = tanpa TLS |
| `DB_POOL_MAX` | Jumlah maksimum koneksi pool PostgreSQL (bawaan `10`) |
| `DB_FILE` | Lokasi file SQLite bila `DATABASE_URL` kosong (bawaan `data/undangin.db`) |
| `UPLOAD_DIR` | Folder file unggahan lokal: sambutan suara & musik, juga foto bila CDN tidak aktif (bawaan `data/uploads`) |
| `CDN_API_URL` | Alamat API CDN Kroombox, mis. `https://api-cdn.kroombox.com`. Kosong = foto disimpan di disk |
| `CDN_PUBLIC_URL` | Alamat publik untuk menampilkan foto (custom domain CDN). Kosong = `CDN_API_URL` |
| `CDN_API_KEY` | API key proyek CDN (`kb_…`), dikirim sebagai header `x-api-key`. Diutamakan bila terisi |
| `CDN_JWT_TOKEN` / `CDN_REFRESH_TOKEN` | Alternatif API key: token JWT dari `POST /api/auth/login` CDN (header `Authorization: Bearer`). Refresh token dipakai otomatis saat access token kedaluwarsa |
| `CDN_PROJECT_ID` | Proyek CDN tujuan saat memakai JWT; kosong = diambil dari klaim `projectId` di token |
| `CDN_FOLDER_ID` | Folder tujuan di CDN (opsional) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Akun admin yang dibuat otomatis bila belum ada |
| `GOOGLE_CLIENT_ID` | OAuth Client ID (Web) untuk tombol "Lanjutkan dengan Google"; tambahkan origin frontend ke *Authorized JavaScript origins* |
| `PAYMENT_MODE` | `simulasi` (bayar langsung lunas) atau `manual` (diverifikasi admin). Kosong: `simulasi` hanya bila `NODE_ENV=development`. Produksi selalu `manual` |
| `SEED_DEMO_ACCOUNTS` | `true` untuk membuat akun demo berkata sandi bawaan (bukan di produksi; di produksi akun lama berkata sandi bawaan ditangguhkan) |
| `PAYMENT_ACCOUNTS` | Rekening tujuan transfer mode manual: `Bank\|Nomor\|Atas Nama;...` |
| `DATA_SECRET` | Kunci enkripsi kata sandi undangan (bawaan: `JWT_SECRET`). Jangan diganti setelah dipakai |
| `APP_URL` | Alamat aplikasi web untuk tautan reset sandi dan `/s/<slug>` (bawaan: alamat pertama `CLIENT_URL`) |
| `PUBLIC_API_URL` | Alamat publik backend untuk `og:image` bila berbeda dari host yang menerima `/s/<slug>` |
| `SMTP_URL`, `MAIL_FROM` | Pengiriman email reset sandi. Kosong: email tidak dikirim (dev: dicetak ke konsol) |
| `TRUST_PROXY` | Isi (mis. `1`) bila di balik reverse proxy, agar batas percobaan memakai IP asli |

## Struktur

```
src/
  server.ts        titik masuk (seed + listen)
  app.ts           middleware, routing, error handler
  db.ts            lapisan tabel berkolom (PostgreSQL atau SQLite), skema tiap tabel di store.ts
  scripts/         migrate-sqlite-to-postgres.ts (npm run db:migrate)
  store.ts         daftar koleksi + seed awal
  auth.ts          hash kata sandi (scrypt), token JWT, middleware peran
  http.ts          helper error & validasi
  routes/          auth, catalog, invitations (tamu/RSVP/ucapan), orders, admin
  seed/            templates.json & plans.json (diekspor dari katalog frontend)
```

## Endpoint

Header `Authorization: Bearer <token>` diperlukan kecuali ditandai **publik**.

**Auth**
- `POST /api/auth/register` — `{ nama, email, password }` → `{ token, user }` (publik)
- `POST /api/auth/login` — `{ email, password }` → `{ token, user }` (publik)
- `GET /api/auth/me` · `PATCH /api/auth/me` · `DELETE /api/auth/me` (hapus akun + semua data)
- `POST /api/auth/lupa-sandi` — `{ email }` → selalu 200 (tidak membocorkan email terdaftar); tautan `<APP_URL>/#/reset-sandi?token=…` berlaku 1 jam (publik)
- `POST /api/auth/reset-sandi` — `{ token, password }` → `{ token, user }`; semua sesi lain dicabut (publik)
- `POST /api/auth/ganti-sandi` — `{ sandiLama, sandiBaru }` → `{ token, user }` · `POST /api/auth/keluar-semua` → `{ token }`
- Batas percobaan: masuk (10 kali salah per akun+IP / 15 menit), daftar, lupa sandi, RSVP, ucapan, unggahan, dan kata sandi undangan → 429 dengan header `Retry-After`

**Katalog**
- `GET /api/templates` · `GET /api/templates/:slugOrId` (publik) · `PUT /api/templates/:id` (admin)
- `GET /api/plans` (publik) · `PUT /api/plans/:id` (admin)
- `GET /api/promo-codes/:kode` (publik) · `GET /api/promo-codes` · `PUT /api/promo-codes/:kode` (admin)
- `GET /api/config` — mode pembayaran & rekening (publik)

**Undangan** (pemilik atau admin)
- `GET /api/invitations` (`?semua=1` untuk admin) · `POST /api/invitations`
- `GET|PUT|DELETE /api/invitations/:id` · `POST /api/invitations/:id/duplikat`
- `GET /api/invitations/publik/:slug` — versi tamu, hanya undangan terbit; header `X-Kata-Sandi` bila dikunci (publik)
- Kata sandi undangan disimpan terenkripsi (AES-256-GCM); 10 kali salah per IP → 429 selama 15 menit. RSVP, ucapan, dan daftar ucapan undangan terkunci juga butuh `X-Kata-Sandi`.
- Undangan yang melewati `privasi.kedaluwarsa` tidak lagi disajikan ke tamu (410).
- Isi `config` divalidasi bentuknya (400 bila rusak); foto/audio base64 di dalamnya otomatis dipindah menjadi alamat CDN (foto, bila CDN aktif) atau file `/api/media/…`.
- `POST /api/invitations/:id/takedown` (admin)
- `GET /s/:slug?to=Nama` — halaman bagikan berisi tag Open Graph (judul & foto undangan untuk pratinjau WhatsApp), lalu diarahkan ke `/#/u/:slug` (publik)
- Mengubah status menjadi `terbit` ditolak (402) bila belum ada pesanan lunas, paket lunas di bawah `paketMinimal` template, atau masa aktif paket sudah habis; ditolak (400) bila rekening/QRIS amplop masih data contoh.
- Kuota tamu mengikuti `batas.tamu` paket lunas (sebelum bayar: paket minimal template); melebihi kuota → 403.
- Undangan yang masa aktif paketnya habis tidak lagi disajikan ke tamu (410).
- Pesanan tidak bisa memakai paket di bawah `paketMinimal` template (400).
- Kode promo hanya sekali per pengguna dan bisa diberi `batasPakai` total (400 bila habis).

**Tamu, RSVP, ucapan**
- `GET|POST|DELETE /api/invitations/:id/tamu` · `POST /api/invitations/:id/tamu/impor`
- `PATCH|DELETE /api/guests/:id`
- `GET /api/invitations/:id/rsvp` · `POST /api/invitations/:id/rsvp` (publik, undangan terbit)
- `GET /api/invitations/:id/ucapan` (publik, hanya yang tampil; `?semua=1` untuk pemilik) · `POST` (publik)
- `PATCH|DELETE /api/wishes/:id`

**Pesanan**
- `GET /api/orders` (`?semua=1` untuk admin) · `GET /api/orders/:id`
- `POST /api/orders` — `{ invitationId, planId }`; harga dihitung server, pesanan yang masih menunggu dipakai ulang
- `PATCH /api/orders/:id` — `{ planId?, kodePromo?, metode? }`
- `POST /api/orders/:id/bayar` — lunas (simulasi) atau catat konfirmasi transfer (manual)
- `POST /api/orders/:id/verifikasi` — `{ terima: boolean }` (admin)

**Media**
- `POST /api/media` — `{ dataUrl }` foto (jpg/png/webp/gif, maks. 5 MB) atau audio (mp3/m4a/webm/ogg/wav/aac, maks. 8 MB) → `{ url }`; isi file dicek dari tanda tangan binernya, nama file = hash isi; foto diteruskan ke CDN bila aktif (`url` berupa alamat absolut CDN)
- `GET /api/media/:file` — menyajikan file yang diunggah (publik); disimpan di `UPLOAD_DIR` (bawaan `data/uploads`)

**Admin**
- `GET /api/admin/users` · `PATCH /api/admin/users/:id` — `{ status }`
- `POST /api/admin/users/:id/reset-sandi` → `{ url, berlakuSampai }` — tautan reset sekali pakai untuk dikirim manual
- `GET /api/admin/moderation-reports` · `PATCH /api/admin/moderation-reports/:id`
- `POST /api/admin/moderation-reports` — laporan dari pengguna yang masuk

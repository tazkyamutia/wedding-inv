# Dendang Backend API Server

REST API server mandiri untuk platform undangan pernikahan digital **Dendang**.

## Fitur
- **Autentikasi**: Endpoint login, registrasi, dan verifikasi akun (`/api/auth/*`).
- **Undangan**: Manajemen undangan pengantin, konfigurasi tema, sampul, dan musik (`/api/invitations/*`).
- **Katalog Template**: Penyedia data template pernikahan (`/api/templates/*`).
- **Buku Tamu & RSVP**: Pengelolaan daftar tamu personal, RSVP kehadiran, dan ucapan doa (`/api/guests/*`, `/api/rsvps/*`, `/api/wishes/*`).
- **Health Check**: Status server dan diagnostik (`/health`).

## Cara Menjalankan

```bash
# 1. Pasang dependensi
npm install

# 2. Jalankan mode pengembangan (watch mode)
npm run dev

# 3. Build produksi
npm run build

# 4. Jalankan produksi
npm start
```

## Environment Variables
- `PORT`: Port server (default: `5000`)
- `CLIENT_URL`: URL frontend client untuk CORS (default: `http://localhost:3000`)
- `JWT_SECRET`: Kunci rahasia untuk tanda tangan sesi token

## Endpoint Panel Admin (`/api/admin/*`)

Semua rute admin wajib header `Authorization: Bearer <token>` dari `POST /api/auth/login`
milik akun **admin berstatus aktif** (demo: `admin.utama@undangin.id`). Tanpa token → `401`,
bukan admin → `403`.

| Tab admin | Metode & rute | Keterangan |
| --- | --- | --- |
| Statistik Platform | `GET /stats` | Ringkasan pengguna, undangan, transaksi & pendapatan, template, moderasi |
| Template & Paket Tema | `GET /templates?q=&status=aktif\|nonaktif` | Termasuk template nonaktif |
| | `POST /templates` | Buat template (slug unik, paket & varian sampul divalidasi) |
| | `PUT /templates/:id` | Ubah sebagian field template |
| | `PATCH /templates/:id/status` | `{ "aktif": true\|false }` |
| Paket & Kode Promo | `GET /plans`, `PUT /plans/:id` | Harga > 0, harga coret ≥ harga, satu paket populer |
| | `GET /promo-codes`, `POST /promo-codes` | Buat/perbarui (kode huruf besar, diskon 1–100%) |
| | `PATCH /promo-codes/:kode/status` | `{ "aktif": true\|false }` |
| Pengguna & Transaksi | `GET /users?q=&peran=&status=` | |
| | `PATCH /users/:id/status` | `{ "status": "active"\|"suspended" }` (tidak bisa menangguhkan diri sendiri) |
| | `GET /orders?status=` | Terbaru dulu, plus `namaPengguna` & `judulUndangan` |
| Moderasi Konten | `GET /reports?status=`, `PATCH /reports/:id` | `{ "status": "ditindak"\|"diabaikan", "catatanTindakan" }` |
| | `GET /wishes?undanganId=` | Termasuk ucapan tersembunyi |
| | `PATCH /wishes/:id/visibility` | `{ "tampil": true\|false }` |
| | `GET /invitations`, `POST /invitations/:id/takedown` | `{ "alasan", "reportId"? }` → undangan `archived`, laporan `ditindak` |

Dampak ke endpoint publik: `GET /api/templates` hanya template aktif, `GET /api/wishes`
hanya ucapan yang tampil, `GET /api/plans` membaca paket yang diatur admin, dan akun
yang ditangguhkan tidak bisa login.

### Sinkron dengan frontend

- Panel admin frontend (`frontend/src/lib/adminApi.ts`) memanggil API ini lewat
  `VITE_API_URL` (bawaan `http://localhost:5000/api`) dan login otomatis dengan email
  admin yang sedang masuk. Bila backend tidak berjalan, panel memakai data lokal
  browser dan menampilkan penanda **Data lokal** di header.
- Katalog template backend (`src/data/templates.seed.json`) disalin dari
  `frontend/src/data/templates.ts`. Setelah katalog frontend berubah, jalankan:

  ```bash
  npm run sync:templates
  ```
- ID & email pengguna contoh sama dengan `frontend/src/data/users.ts`.

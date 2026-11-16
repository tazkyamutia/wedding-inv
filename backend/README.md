# Undangin Backend API

REST API untuk platform undangan pernikahan digital Undangin. Dibangun dengan Express + TypeScript, dengan penyimpanan permanen di SQLite bawaan Node (`node:sqlite`, Node ≥ 22.5), jadi tidak perlu memasang server database.

Alur penggunaan web dari sisi pengguna ada di [`../ALUR_PENGGUNAAN.md`](../ALUR_PENGGUNAAN.md).

## Menjalankan

```bash
npm install
cp .env.example .env   # lalu isi JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm run dev            # http://localhost:5000
```

Produksi: `npm run build`, lalu `npm start`.

Saat pertama kali jalan, server mengisi katalog template, paket harga, kode promo `HEMAT10`, dan akun admin dari `.env`. Tidak ada pengguna atau tamu palsu.

## Environment

| Variabel | Keterangan |
|---|---|
| `PORT` | Port server (bawaan `5000`) |
| `CLIENT_URL` | Origin frontend untuk CORS; boleh beberapa, pisahkan dengan koma |
| `JWT_SECRET` | Kunci penandatangan token sesi (wajib, minimal 16 karakter) |
| `DB_FILE` | Lokasi file SQLite (bawaan `data/undangin.db`) |
| `UPLOAD_DIR` | Folder file unggahan, mis. sambutan suara (bawaan `data/uploads`) |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Akun admin yang dibuat otomatis bila belum ada |
| `GOOGLE_CLIENT_ID` | OAuth Client ID (Web) untuk tombol "Lanjutkan dengan Google"; tambahkan origin frontend ke *Authorized JavaScript origins* |
| `PAYMENT_MODE` | `simulasi` (bayar langsung lunas) atau `manual` (diverifikasi admin) |
| `PAYMENT_ACCOUNTS` | Rekening tujuan transfer mode manual: `Bank\|Nomor\|Atas Nama;...` |

## Struktur

```
src/
  server.ts        titik masuk (seed + listen)
  app.ts           middleware, routing, error handler
  db.ts            koleksi dokumen JSON di atas SQLite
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

**Katalog**
- `GET /api/templates` · `GET /api/templates/:slugOrId` (publik) · `PUT /api/templates/:id` (admin)
- `GET /api/plans` (publik) · `PUT /api/plans/:id` (admin)
- `GET /api/promo-codes/:kode` (publik) · `GET /api/promo-codes` · `PUT /api/promo-codes/:kode` (admin)
- `GET /api/config` — mode pembayaran & rekening (publik)

**Undangan** (pemilik atau admin)
- `GET /api/invitations` (`?semua=1` untuk admin) · `POST /api/invitations`
- `GET|PUT|DELETE /api/invitations/:id` · `POST /api/invitations/:id/duplikat`
- `GET /api/invitations/publik/:slug` — versi tamu, hanya undangan terbit; header `X-Kata-Sandi` bila dikunci (publik)
- `POST /api/invitations/:id/takedown` (admin)
- Mengubah status menjadi `terbit` ditolak (402) bila belum ada pesanan lunas.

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
- `POST /api/media` — `{ dataUrl }` audio base64 (maks. 3 MB; mp3/m4a/webm/ogg/wav) → `{ url }`
- `GET /api/media/:file` — menyajikan file yang diunggah (publik); disimpan di `UPLOAD_DIR` (bawaan `data/uploads`)

**Admin**
- `GET /api/admin/users` · `PATCH /api/admin/users/:id` — `{ status }`
- `GET /api/admin/moderation-reports` · `PATCH /api/admin/moderation-reports/:id`
- `POST /api/admin/moderation-reports` — laporan dari pengguna yang masuk

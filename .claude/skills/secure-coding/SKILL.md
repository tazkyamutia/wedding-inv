---
name: secure-coding
description: "Aturan keamanan wajib untuk SETIAP perubahan kode di aplikasi undangan ini (backend Express/TS di backend/, frontend Vite/React di frontend/, database Supabase Postgres). Gunakan setiap kali menulis, mengubah, atau meninjau kode: route/API baru, auth & peran, upload file, query database, form, konfigurasi, seed, skrip, atau env. Termasuk larangan hardcode API key, token, kata sandi, username/email akun, dan connection string."
---

# Secure Coding: Aplikasi Undangan

Setiap baris kode yang ditambahkan atau diubah di repo ini **harus aman secara default**. Skill ini berlaku untuk semua tugas pengodean, bukan hanya tugas yang menyebut "keamanan".

## 1. Rahasia & kredensial: JANGAN hardcode

Yang dilarang ditulis langsung di kode sumber, seed, test, skrip, dokumentasi, atau komentar:

- API key, secret key, token (JWT secret, service role key Supabase, kunci CDN/SMTP/payment gateway, OAuth client secret).
- Kata sandi dan username/email akun nyata, termasuk akun admin.
- Connection string database (`DATABASE_URL`), URL berisi kredensial, private key, sertifikat.

Yang harus dilakukan:

- **Backend:** baca dari `process.env.NAMA_VARIABEL` dan simpan nilainya di `backend/.env`. File itu di-gitignore dan **hanya diisi oleh pemilik proyek**, bukan oleh Claude.
- **Variabel baru:** tambahkan **nama**-nya ke `backend/.env.example` dengan nilai kosong atau placeholder yang jelas palsu (mis. `JWT_SECRET=ganti-dengan-string-acak-min-32-karakter`). Nilai asli tidak boleh masuk ke `.env.example`.
- **Validasi saat start:** gagal dengan pesan jelas bila rahasia wajib kosong atau terlalu pendek. Contohnya `key()` di `backend/src/secrets.ts`, yang menolak `DATA_SECRET` di bawah 16 karakter. Jangan pernah fallback ke nilai default yang tertulis di kode.
- **Frontend (Vite):** semua `import.meta.env.VITE_*` **ikut terbundel ke browser dan bisa dibaca siapa pun**. Hanya nilai publik yang boleh di sana (mis. `VITE_API_URL`). Rahasia selalu tinggal di backend, dan frontend memanggil backend.
- **Akun admin/pengujian:** hanya dibuat dari env (`ADMIN_EMAIL`/`ADMIN_PASSWORD`, `TEST_USER_EMAIL`/`TEST_USER_PASSWORD`). Tidak boleh ada akun demo dengan email atau kata sandi tertulis di kode. Kata sandi bawaan yang pernah bocor diblokir lewat sidik jari SHA-256 di `isKnownDefaultPassword` (`backend/src/auth.ts`), bukan teks aslinya.
- **Saat bekerja:** jangan pernah mencetak, me-log, atau mengulang nilai rahasia di chat, log, pesan error, atau output perintah. Untuk memeriksa apakah sebuah env terisi, tampilkan **nama** dan **panjang**-nya saja.
- **Kalau menemukan rahasia yang sudah ter-commit:** hapus dari kode, pindahkan ke env, lalu beri tahu pengguna bahwa nilai itu harus **di-rotasi**. Riwayat git tetap menyimpannya.

## 2. Autentikasi & otorisasi

- **Route privat:** setiap route privat memanggil `requireAuth(req)`, dan route admin memanggil `requireAdmin(req)` (`backend/src/auth.ts`). Pemeriksaan peran di frontend (`ProtectedRoute`) hanya untuk UX, **bukan** pengaman.
- **Kepemilikan data:** selalu cek bahwa data yang diakses milik pengguna yang login (`ownerId === user.id`, kecuali admin). Kalau tidak cocok, kembalikan `forbidden()`/`notFound()`, dan jangan bocorkan apakah data itu ada.
- **Kata sandi:** hanya disimpan sebagai hash lewat `hashPassword`/`verifyPassword`. Jangan pernah dalam bentuk plaintext, dan jangan dikembalikan di response. Untuk data user, kirim lewat `toPublicUser()`.
- **Endpoint sensitif:** login, daftar, reset sandi, kirim email, dan upload wajib memakai `rateLimit`/`hit` dari `backend/src/rateLimit.ts`.
- **Pesan error login/reset:** gunakan pesan generik ("Email atau kata sandi salah") supaya tidak bisa dipakai untuk menebak akun.
- **Data rahasia yang perlu dibaca ulang** (mis. sandi undangan): enkripsi lewat `backend/src/secrets.ts`, jangan disimpan polos.

## 3. Validasi input

- **Semua input dianggap tidak tepercaya:** body, query, params, header, isi file, dan data dari database yang awalnya diisi pengguna.
- **Validasi di backend:** gunakan `requireString`/`optionalString` (`backend/src/http.ts`) dengan batas panjang, serta `validateConfig`/`sanitizeVersions` (`backend/src/validation.ts`). Gunakan whitelist field; jangan menyebar `req.body` langsung ke database (mass assignment).
- **Batasi ukuran dan tipe:** angka (min/max), enum (cek terhadap daftar yang diizinkan), panjang array.
- **Redirect:** hanya ke path internal. Ikuti pola `safeRedirect()` di `frontend/src/pages/AuthPages.tsx` untuk mencegah open redirect.

## 4. Database (Supabase Postgres)

- **Query:** selalu berparameter (`$1, $2`…). Dilarang menyusun SQL dengan template string atau konkatenasi dari input pengguna.
- **Kunci Supabase:** service role key hanya di backend. Bila memakai akses langsung dari klien, RLS wajib aktif pada tabel yang bersangkutan.
- **Migrasi:** tidak boleh berisi data rahasia atau akun dengan kata sandi tertulis.

## 5. Upload & file

- **Tipe file:** whitelist MIME dan ekstensi (mis. `image/png|jpeg|webp`), lalu cek ulang di backend, bukan hanya di frontend.
- **Ukuran:** batasi di frontend **dan** backend.
- **Nama file:** buat di server (`newId`). Jangan pakai nama dari klien sebagai path, untuk mencegah path traversal.
- **SVG/HTML:** jangan terima kecuali disanitasi, karena berisiko XSS.

## 6. Output & frontend

- **Render konten pengguna:** hindari `dangerouslySetInnerHTML`. Kalau benar-benar perlu, sanitasi dulu.
- **URL dari pengguna:** di `href`/`src`, hanya izinkan `https:`/`http:` (tolak `javascript:`).
- **Pesan error ke klien:** tidak boleh berisi stack trace, query SQL, path server, atau detail env. Rincian dicatat di log server saja, tanpa rahasia.
- **Token:** disimpan seperlunya, dan tidak pernah dimasukkan ke URL atau query string.

## 7. Konfigurasi server

- **CORS:** dibatasi ke origin dari env (`CLIENT_URL`/`APP_URL`). Jangan `*` untuk endpoint ber-auth.
- **`TRUST_PROXY`:** hanya diaktifkan bila memang di belakang proxy, supaya rate limit per-IP tidak bisa dipalsukan.
- **Fitur debug/dev** (mis. `/dev/3d`, seed demo): dikunci dengan `import.meta.env.DEV` atau `NODE_ENV !== 'production'`.
- **Dependensi baru:** hanya paket yang terawat dan dibutuhkan. Jangan tambahkan skrip `postinstall` dari sumber tak dikenal.

## 8. Checklist sebelum menyelesaikan perubahan

- [ ] Tidak ada rahasia, kata sandi, atau email akun nyata yang tertulis di diff. Periksa dengan `git diff | grep -iE "password|secret|api[_-]?key|token|postgres(ql)?://"`.
- [ ] Variabel env baru sudah ada di `.env.example` tanpa nilai asli.
- [ ] Route baru punya auth dan cek kepemilikan atau peran yang benar.
- [ ] Input divalidasi di backend, query berparameter, dan endpoint sensitif diberi rate limit.
- [ ] Response tidak membocorkan hash sandi, token, atau detail internal.
- [ ] Typecheck lolos: `npx tsc --noEmit -p .` di `frontend/` dan `backend/`.
- [ ] Bila ada temuan rahasia lama di repo, laporkan ke pengguna dan sarankan rotasi.

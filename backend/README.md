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

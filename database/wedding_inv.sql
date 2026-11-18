-- =============================================================================
-- Skema database Undangin (undangan pernikahan digital)
-- Target  : MySQL 8.x (diuji di MySQL 8.4) - InnoDB, utf8mb4
-- Pakai   : mysql -u root wedding_inv < database/wedding_inv.sql
--           atau Import lewat phpMyAdmin / HeidiSQL ke database wedding_inv
-- Catatan : Semua tabel di-DROP lalu dibuat ulang. Jangan jalankan ulang
--           di database yang sudah berisi data asli.
-- Penjelasan tiap tabel: database/ANALISIS_DATABASE.md
-- =============================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS moderation_reports, payment_accounts, orders, promo_codes,
  wishes, rsvps, guests, invitation_versions, invitation_sections,
  voice_greeting_subtitles, voice_greetings, gift_accounts, gallery_photos,
  love_stories, events, couple_profiles, invitations, media_files,
  template_features, templates, plan_features, plans, users;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- 1. AKUN
-- -----------------------------------------------------------------------------

-- Pengguna: pasangan (pemilik undangan), admin, kreator template
CREATE TABLE users (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  nama          VARCHAR(100)    NOT NULL,
  email         VARCHAR(150)    NOT NULL,
  whatsapp      VARCHAR(16)     NULL COMMENT 'opsional, disimpan seragam +628...',
  password_hash VARCHAR(255)    NOT NULL COMMENT 'hasil password_hash() PHP; akun Google diisi hash acak',
  peran         ENUM('pasangan','admin','kreator') NOT NULL DEFAULT 'pasangan',
  status        ENUM('aktif','ditangguhkan')       NOT NULL DEFAULT 'aktif',
  login_terakhir DATETIME       NULL,
  dibuat_pada   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diubah_pada   DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 2. KATALOG: PAKET & TEMPLATE
-- -----------------------------------------------------------------------------

-- Paket harga (Basic / Premium / Eksklusif)
CREATE TABLE plans (
  id            VARCHAR(20)   NOT NULL COMMENT 'basic | premium | eksklusif',
  nama          VARCHAR(50)   NOT NULL,
  deskripsi     VARCHAR(255)  NULL,
  harga         INT UNSIGNED  NOT NULL,
  harga_coret   INT UNSIGNED  NULL,
  populer       TINYINT(1)    NOT NULL DEFAULT 0,
  batas_tamu    INT UNSIGNED  NULL COMMENT 'NULL = tak terbatas',
  batas_foto    SMALLINT UNSIGNED NOT NULL,
  masa_aktif_bulan TINYINT UNSIGNED NOT NULL,
  tingkat       TINYINT UNSIGNED NOT NULL COMMENT '1=basic 2=premium 3=eksklusif, untuk membandingkan paket',
  aktif         TINYINT(1)    NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_plans_tingkat (tingkat)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Daftar fitur yang ditampilkan di kartu harga (termasuk / tidak termasuk)
CREATE TABLE plan_features (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  plan_id   VARCHAR(20)  NOT NULL,
  nama      VARCHAR(150) NOT NULL,
  termasuk  TINYINT(1)   NOT NULL DEFAULT 1,
  urutan    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_plan_features_plan (plan_id, urutan),
  CONSTRAINT fk_plan_features_plan FOREIGN KEY (plan_id) REFERENCES plans (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Template / tema desain undangan
CREATE TABLE templates (
  id              VARCHAR(60)  NOT NULL COMMENT 'mis. tpl-sekar-kencana',
  slug            VARCHAR(80)  NOT NULL,
  nama            VARCHAR(100) NOT NULL,
  kategori        ENUM('Minimalis','Floral & Elegan','Vintage','Adat Nusantara','Luxury','Animasi & Game') NOT NULL,
  paket_minimal   VARCHAR(20)  NOT NULL,
  deskripsi       TEXT         NULL,
  thumbnail       VARCHAR(255) NOT NULL,
  theme_slug      VARCHAR(80)  NULL COMMENT 'kunci tema di frontend',
  warna_dominan   JSON         NOT NULL COMMENT '["#FBF7EF", ...]',
  varian_sampul   JSON         NOT NULL COMMENT '["classic","gate3d", ...]',
  schema_version  SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  punya_3d        TINYINT(1)   NOT NULL DEFAULT 0,
  populer         INT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'jumlah pemakaian, untuk urutan "terpopuler"',
  aktif           TINYINT(1)   NOT NULL DEFAULT 1,
  dibuat_oleh     BIGINT UNSIGNED NULL COMMENT 'kreator template (opsional)',
  dibuat_pada     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_templates_slug (slug),
  KEY idx_templates_kategori (kategori, aktif),
  CONSTRAINT fk_templates_plan FOREIGN KEY (paket_minimal) REFERENCES plans (id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_templates_creator FOREIGN KEY (dibuat_oleh) REFERENCES users (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Poin fitur unggulan tiap template (ditampilkan di katalog)
CREATE TABLE template_features (
  id          INT UNSIGNED NOT NULL AUTO_INCREMENT,
  template_id VARCHAR(60)  NOT NULL,
  nama        VARCHAR(150) NOT NULL,
  urutan      SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_template_features_tpl (template_id, urutan),
  CONSTRAINT fk_template_features_tpl FOREIGN KEY (template_id) REFERENCES templates (id)
    ON UPDATE CASCADE ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 3. FILE UNGGAHAN
-- -----------------------------------------------------------------------------

-- Semua file yang diunggah pengguna (foto, audio sambutan, musik, QRIS)
CREATE TABLE media_files (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id     BIGINT UNSIGNED NOT NULL,
  jenis       ENUM('foto','audio','musik','qris','lainnya') NOT NULL,
  nama_file   VARCHAR(150) NOT NULL COMMENT 'nama acak di disk, mis. aud-8f3k2.webm',
  nama_asli   VARCHAR(255) NULL,
  mime_type   VARCHAR(80)  NOT NULL,
  ukuran_byte INT UNSIGNED NOT NULL,
  url         VARCHAR(255) NOT NULL,
  dibuat_pada DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_media_nama_file (nama_file),
  KEY idx_media_user (user_id),
  CONSTRAINT fk_media_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 4. UNDANGAN & ISINYA
-- -----------------------------------------------------------------------------

-- Undangan: satu baris per undangan, berisi pengaturan tunggal (1 nilai)
CREATE TABLE invitations (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id         BIGINT UNSIGNED NOT NULL COMMENT 'pemilik',
  template_id     VARCHAR(60)  NOT NULL,
  slug            VARCHAR(80)  NOT NULL COMMENT 'tautan /u/<slug>',
  status          ENUM('draf','terbit','kedaluwarsa','takedown') NOT NULL DEFAULT 'draf',
  tanggal_acara   DATE         NOT NULL COMMENT 'tanggal utama, untuk countdown & daftar',
  -- privasi
  kata_sandi_hash VARCHAR(255) NULL COMMENT 'NULL = undangan terbuka',
  kedaluwarsa     DATE         NULL,
  -- umum
  schema_version  SMALLINT UNSIGNED NOT NULL DEFAULT 1,
  bahasa          ENUM('id','en') NOT NULL DEFAULT 'id',
  zona_waktu      ENUM('WIB','WITA','WIT') NOT NULL DEFAULT 'WIB',
  foto_sampul     VARCHAR(255) NULL,
  -- teks kustom
  salam_pembuka   TEXT         NULL,
  kutipan         TEXT         NULL,
  sumber_kutipan  VARCHAR(150) NULL,
  penutup         TEXT         NULL,
  -- musik latar
  musik_judul     VARCHAR(150) NULL,
  musik_url       VARCHAR(255) NULL,
  musik_otomatis  TINYINT(1)   NOT NULL DEFAULT 1,
  musik_mulai_detik SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  -- amplop digital (rekening ada di tabel gift_accounts)
  qris_url        VARCHAR(255) NULL,
  alamat_kado     TEXT         NULL,
  -- tampilan
  warna_aksen     CHAR(7)      NOT NULL DEFAULT '#B8665A',
  font_judul      VARCHAR(60)  NOT NULL DEFAULT 'Playfair Display',
  font_isi        VARCHAR(60)  NOT NULL DEFAULT 'Plus Jakarta Sans',
  partikel        ENUM('none','petals','sparkles','leaves') NOT NULL DEFAULT 'none',
  jenis_sampul    VARCHAR(30)  NOT NULL DEFAULT 'classic',
  efek_3d         TINYINT(1)   NOT NULL DEFAULT 0,
  -- waktu
  diterbitkan_pada DATETIME    NULL,
  dibuat_pada     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  diubah_pada     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_invitations_slug (slug),
  KEY idx_invitations_user (user_id),
  KEY idx_invitations_status (status),
  CONSTRAINT fk_invitations_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_invitations_template FOREIGN KEY (template_id) REFERENCES templates (id)
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Profil mempelai: tepat 2 baris per undangan (pria & wanita)
CREATE TABLE couple_profiles (
  id             BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id  BIGINT UNSIGNED NOT NULL,
  jenis          ENUM('pria','wanita') NOT NULL,
  nama_lengkap   VARCHAR(150) NOT NULL,
  nama_panggilan VARCHAR(50)  NOT NULL,
  orang_tua      VARCHAR(255) NULL COMMENT 'mis. Putri pertama dari Bapak ... & Ibu ...',
  foto           VARCHAR(255) NULL,
  instagram      VARCHAR(60)  NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_couple_invitation_jenis (invitation_id, jenis),
  CONSTRAINT fk_couple_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rangkaian acara (akad, pemberkatan, resepsi, ...)
CREATE TABLE events (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  nama          VARCHAR(100) NOT NULL,
  tanggal       DATE         NOT NULL,
  jam_mulai     TIME         NOT NULL,
  jam_selesai   TIME         NULL COMMENT 'NULL = "Selesai"',
  lokasi        VARCHAR(150) NOT NULL,
  alamat        TEXT         NOT NULL,
  link_peta     VARCHAR(500) NULL,
  urutan        SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_events_invitation (invitation_id, urutan),
  CONSTRAINT fk_events_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Linimasa kisah cinta
CREATE TABLE love_stories (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  tahun         VARCHAR(20)  NOT NULL COMMENT 'boleh "2022" atau "Mei 2022"',
  judul         VARCHAR(150) NOT NULL,
  cerita        TEXT         NOT NULL,
  foto          VARCHAR(255) NULL,
  urutan        SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_love_stories_invitation (invitation_id, urutan),
  CONSTRAINT fk_love_stories_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Galeri foto (jumlah maksimal dibatasi plans.batas_foto)
CREATE TABLE gallery_photos (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  url           VARCHAR(255) NOT NULL,
  caption       VARCHAR(255) NULL,
  urutan        SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_gallery_invitation (invitation_id, urutan),
  CONSTRAINT fk_gallery_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rekening amplop digital milik pasangan
CREATE TABLE gift_accounts (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  bank          VARCHAR(80)  NOT NULL,
  nomor         VARCHAR(40)  NOT NULL,
  atas_nama     VARCHAR(100) NOT NULL,
  urutan        SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_gift_accounts_invitation (invitation_id, urutan),
  CONSTRAINT fk_gift_accounts_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Sambutan suara pengantin (0 atau 1 per undangan)
CREATE TABLE voice_greetings (
  invitation_id BIGINT UNSIGNED NOT NULL,
  aktif         TINYINT(1)   NOT NULL DEFAULT 1,
  audio_url     VARCHAR(255) NOT NULL,
  durasi_detik  DECIMAL(5,2) NULL COMMENT 'maks. 60 detik',
  teks          TEXT         NULL COMMENT 'teks pendamping bila tanpa subtitle',
  diubah_pada   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (invitation_id),
  CONSTRAINT fk_voice_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Baris-baris subtitle sambutan, tampil mulai detik ke-`mulai_detik`
CREATE TABLE voice_greeting_subtitles (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  mulai_detik   DECIMAL(5,2) NOT NULL,
  teks          VARCHAR(500) NOT NULL,
  PRIMARY KEY (id),
  KEY idx_subtitles_invitation (invitation_id, mulai_detik),
  CONSTRAINT fk_subtitles_voice FOREIGN KEY (invitation_id) REFERENCES voice_greetings (invitation_id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Urutan & visibilitas section (cover, couple, countdown, events, ...)
CREATE TABLE invitation_sections (
  invitation_id BIGINT UNSIGNED NOT NULL,
  section       ENUM('cover','couple','countdown','events','gallery','loveStory','rsvp','gift','wishes','closing') NOT NULL,
  aktif         TINYINT(1)   NOT NULL DEFAULT 1,
  urutan        SMALLINT UNSIGNED NOT NULL,
  PRIMARY KEY (invitation_id, section),
  CONSTRAINT fk_sections_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Riwayat versi: salinan utuh isi undangan (JSON) tiap kali disimpan/terbit
CREATE TABLE invitation_versions (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  config        JSON         NOT NULL COMMENT 'snapshot lengkap, untuk dipulihkan',
  keterangan    VARCHAR(100) NULL COMMENT 'mis. "Sebelum terbit"',
  dibuat_pada   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_versions_invitation (invitation_id, dibuat_pada),
  CONSTRAINT fk_versions_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 5. TAMU, RSVP, UCAPAN
-- -----------------------------------------------------------------------------

-- Daftar tamu + tautan personal (?to=)
CREATE TABLE guests (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  nama          VARCHAR(150) NOT NULL,
  kelompok      VARCHAR(60)  NULL COMMENT 'mis. Keluarga, Teman Kantor',
  kontak        VARCHAR(30)  NULL COMMENT 'nomor WhatsApp',
  kode_link     VARCHAR(40)  NOT NULL COMMENT 'kode unik di tautan personal',
  status_kirim  ENUM('belum_dikirim','terkirim','dibuka') NOT NULL DEFAULT 'belum_dikirim',
  dikirim_pada  DATETIME     NULL,
  dibuka_pada   DATETIME     NULL,
  dibuat_pada   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_guests_kode (invitation_id, kode_link),
  KEY idx_guests_status (invitation_id, status_kirim),
  CONSTRAINT fk_guests_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Konfirmasi kehadiran (boleh dari tamu terdaftar atau tamu umum)
CREATE TABLE rsvps (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  guest_id      BIGINT UNSIGNED NULL,
  nama          VARCHAR(150) NOT NULL,
  kehadiran     ENUM('hadir','tidak','ragu') NOT NULL,
  jumlah_orang  TINYINT UNSIGNED NOT NULL DEFAULT 1,
  catatan       VARCHAR(500) NULL,
  dibuat_pada   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_rsvps_invitation (invitation_id, kehadiran),
  KEY idx_rsvps_guest (guest_id),
  CONSTRAINT fk_rsvps_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_rsvps_guest FOREIGN KEY (guest_id) REFERENCES guests (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ucapan & doa dari tamu
CREATE TABLE wishes (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  invitation_id BIGINT UNSIGNED NOT NULL,
  guest_id      BIGINT UNSIGNED NULL,
  nama          VARCHAR(150) NOT NULL,
  isi           TEXT         NOT NULL,
  tampil        TINYINT(1)   NOT NULL DEFAULT 1 COMMENT '0 = disembunyikan pemilik/admin',
  dibuat_pada   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_wishes_invitation (invitation_id, tampil, dibuat_pada),
  CONSTRAINT fk_wishes_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_wishes_guest FOREIGN KEY (guest_id) REFERENCES guests (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 6. TRANSAKSI
-- -----------------------------------------------------------------------------

-- Kode promo
CREATE TABLE promo_codes (
  kode           VARCHAR(30)  NOT NULL,
  diskon_persen  TINYINT UNSIGNED NOT NULL,
  deskripsi      VARCHAR(255) NULL,
  kuota          INT UNSIGNED NULL COMMENT 'NULL = tanpa batas',
  terpakai       INT UNSIGNED NOT NULL DEFAULT 0,
  berlaku_sampai DATE         NULL,
  aktif          TINYINT(1)   NOT NULL DEFAULT 1,
  PRIMARY KEY (kode),
  CONSTRAINT chk_promo_diskon CHECK (diskon_persen BETWEEN 1 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Pesanan paket untuk satu undangan. Undangan boleh terbit bila ada order 'lunas'.
CREATE TABLE orders (
  id              BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  kode_order      VARCHAR(30)  NOT NULL COMMENT 'nomor tagihan, mis. INV-20261116-0001',
  user_id         BIGINT UNSIGNED NOT NULL,
  invitation_id   BIGINT UNSIGNED NULL COMMENT 'NULL bila undangannya sudah dihapus',
  plan_id         VARCHAR(20)  NOT NULL,
  harga_paket     INT UNSIGNED NOT NULL COMMENT 'harga saat pesanan dibuat',
  kode_promo      VARCHAR(30)  NULL,
  diskon          INT UNSIGNED NOT NULL DEFAULT 0,
  jumlah          INT UNSIGNED NOT NULL COMMENT 'total bayar = harga_paket - diskon',
  metode          VARCHAR(30)  NOT NULL COMMENT 'simulasi | transfer_manual | midtrans ...',
  status          ENUM('menunggu','lunas','gagal') NOT NULL DEFAULT 'menunggu',
  bukti_transfer  VARCHAR(255) NULL,
  konfirmasi_pada DATETIME     NULL COMMENT 'pengguna klik "Saya sudah transfer"',
  dibayar_pada    DATETIME     NULL,
  diverifikasi_oleh BIGINT UNSIGNED NULL COMMENT 'admin yang menandai lunas/tolak',
  dibuat_pada     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_orders_kode (kode_order),
  KEY idx_orders_user (user_id),
  KEY idx_orders_invitation (invitation_id, status),
  KEY idx_orders_status (status),
  CONSTRAINT fk_orders_user FOREIGN KEY (user_id) REFERENCES users (id)
    ON DELETE CASCADE,
  CONSTRAINT fk_orders_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE SET NULL,
  CONSTRAINT fk_orders_plan FOREIGN KEY (plan_id) REFERENCES plans (id)
    ON UPDATE CASCADE,
  CONSTRAINT fk_orders_promo FOREIGN KEY (kode_promo) REFERENCES promo_codes (kode)
    ON UPDATE CASCADE ON DELETE SET NULL,
  CONSTRAINT fk_orders_verifier FOREIGN KEY (diverifikasi_oleh) REFERENCES users (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Rekening tujuan transfer milik platform (mode pembayaran manual)
CREATE TABLE payment_accounts (
  id        INT UNSIGNED NOT NULL AUTO_INCREMENT,
  bank      VARCHAR(80)  NOT NULL,
  nomor     VARCHAR(40)  NOT NULL,
  atas_nama VARCHAR(100) NOT NULL,
  aktif     TINYINT(1)   NOT NULL DEFAULT 1,
  urutan    SMALLINT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- 7. MODERASI
-- -----------------------------------------------------------------------------

-- Laporan konten (ucapan/undangan tidak pantas) yang ditindak admin
CREATE TABLE moderation_reports (
  id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  tipe             ENUM('ucapan','undangan') NOT NULL,
  wish_id          BIGINT UNSIGNED NULL,
  invitation_id    BIGINT UNSIGNED NULL,
  target_ringkasan VARCHAR(255) NOT NULL COMMENT 'cuplikan konten saat dilaporkan',
  pelapor          VARCHAR(150) NOT NULL,
  alasan           VARCHAR(500) NOT NULL,
  status           ENUM('menunggu','ditindak','diabaikan') NOT NULL DEFAULT 'menunggu',
  catatan_tindakan VARCHAR(500) NULL,
  ditangani_oleh   BIGINT UNSIGNED NULL,
  dibuat_pada      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ditangani_pada   DATETIME     NULL,
  PRIMARY KEY (id),
  KEY idx_reports_status (status),
  CONSTRAINT fk_reports_wish FOREIGN KEY (wish_id) REFERENCES wishes (id)
    ON DELETE SET NULL,
  CONSTRAINT fk_reports_invitation FOREIGN KEY (invitation_id) REFERENCES invitations (id)
    ON DELETE SET NULL,
  CONSTRAINT fk_reports_admin FOREIGN KEY (ditangani_oleh) REFERENCES users (id)
    ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- DATA AWAL (katalog). Akun admin dibuat dari PHP dengan password_hash(),
-- bukan di sini, supaya kata sandi tidak tertulis di file SQL.
-- =============================================================================

INSERT INTO plans (id, nama, deskripsi, harga, harga_coret, populer, batas_tamu, batas_foto, masa_aktif_bulan, tingkat) VALUES
('basic',     'Basic',     'Cocok untuk acara akad atau pemberkatan intim bersama keluarga terdekat.', 99000, 149000, 0, 100, 6, 3, 1),
('premium',   'Premium',   'Pilihan terpopuler dengan fitur lengkap untuk resepsi pernikahan modern.', 179000, 279000, 1, 500, 12, 6, 2),
('eksklusif', 'Eksklusif', 'Pengalaman visual terbaik dengan sampul 3D interaktif dan tamu tanpa batas.', 299000, 449000, 0, NULL, 24, 12, 3);

INSERT INTO plan_features (plan_id, nama, termasuk, urutan) VALUES
('basic', 'Akses tema kategori Basic', 1, 1),
('basic', 'Hingga 100 nama tamu khusus (?to=)', 1, 2),
('basic', 'Galeri hingga 6 foto', 1, 3),
('basic', 'Konfirmasi kehadiran (RSVP) & ucapan', 1, 4),
('basic', 'Hitung mundur & tautan Google Maps', 1, 5),
('basic', 'Amplop digital & QRIS', 0, 6),
('basic', 'Sampul interaktif 3D (Gerbang & Amplop)', 0, 7),
('basic', 'Ekspor data tamu ke CSV', 0, 8),
('premium', 'Akses tema Basic & Premium', 1, 1),
('premium', 'Hingga 500 nama tamu khusus (?to=)', 1, 2),
('premium', 'Galeri hingga 12 foto + Kisah Cinta', 1, 3),
('premium', 'Konfirmasi kehadiran (RSVP) & moderasi ucapan', 1, 4),
('premium', 'Musik latar kustom & simpan kalender (.ics)', 1, 5),
('premium', 'Amplop digital (2 rekening + QRIS)', 1, 6),
('premium', 'Sampul Parallax 3D Dasar', 1, 7),
('premium', 'Ekspor data tamu & RSVP ke CSV', 1, 8),
('eksklusif', 'Akses seluruh tema termasuk Luxury & Adat 3D', 1, 1),
('eksklusif', 'Nama tamu khusus (?to=) tak terbatas', 1, 2),
('eksklusif', 'Galeri hingga 24 foto + Kisah Cinta', 1, 3),
('eksklusif', 'Konfirmasi kehadiran (RSVP) & moderasi ucapan', 1, 4),
('eksklusif', 'Musik latar kustom & simpan kalender (.ics)', 1, 5),
('eksklusif', 'Amplop digital lengkap + alamat kirim kado', 1, 6),
('eksklusif', 'Sampul 3D Penuh (gate3d, envelope3d, parallax3d)', 1, 7),
('eksklusif', 'Proteksi kata sandi & riwayat versi undangan', 1, 8);

INSERT INTO promo_codes (kode, diskon_persen, deskripsi) VALUES
('HEMAT10', 10, 'Potongan 10% untuk semua paket undangan pernikahan.');


-- Template katalog (dihasilkan dari backend/src/seed/templates.json)
INSERT INTO templates (id, slug, nama, kategori, paket_minimal, deskripsi, thumbnail, theme_slug, warna_dominan, varian_sampul, schema_version, punya_3d, populer, aktif, dibuat_pada) VALUES
('tpl-sekar-kencana', 'sekar-kencana', 'Sekar Kencana', 'Floral & Elegan', 'eksklusif', 'Taman bunga cat air yang hidup: amplop bersegel lilin terbuka, bunga mekar, kupu-kupu terbang, dan ilustrasi kedua mempelai di bawah gapura bunga.', 'https://picsum.photos/seed/sekar-kencana-garden/800/1000', 'sekar-kencana', '["#FBF7EF","#D9A5A0","#6F8668"]', '["classic"]', 1, 0, 428, 1, '2026-11-10'),
('tpl-desa-bahagia-3d', 'desa-bahagia-3d', 'Nusa 3D', 'Animasi & Game', 'eksklusif', 'Undangan bergaya game: tamu menjelajahi desa low-poly 3D — rumah limasan, sungai berjembatan, ayam dan bebek — lalu mendatangi pelaminan, balai acara, meja RSVP, dan kotak ucapan.', 'https://picsum.photos/seed/desa-bahagia-village/800/1000', 'desa-bahagia-3d', '["#8BC45A","#C9572E","#F8EFD6"]', '["classic"]', 1, 1, 512, 1, '2026-11-11'),
('tpl-01', 'minimal-ivory', 'Minimal Ivory', 'Minimalis', 'basic', 'Putih tulang hangat dengan tipografi besar, garis tipis, dan banyak ruang kosong.', 'https://picsum.photos/seed/minimal-ivory-arch/800/1000', 'minimal-ivory', '["#FBF7F2","#B8665A","#2B2320"]', '["parallax3d","envelope3d","classic"]', 1, 1, 342, 1, '2026-01-10'),
('tpl-02', 'jawa-watercolor', 'Jawa Watercolor', 'Adat Nusantara', 'premium', 'Sapuan cat air sage dan krem lembut dengan sulur daun dekoratif serta aksara elegan.', 'https://picsum.photos/seed/jawa-watercolor-sage/800/1000', 'jawa-watercolor', '["#F6F4EC","#5F7A61","#263027"]', '["classic","parallax3d"]', 1, 1, 389, 1, '2026-01-14'),
('tpl-03', 'midnight-luxe', 'Midnight Luxe', 'Luxury', 'eksklusif', 'Kemewahan malam navy gelap berpadu bingkai oktagon emas dan sampul interaktif parallax 3D.', 'https://picsum.photos/seed/midnight-luxe-gold/800/1000', 'midnight-luxe', '["#0A0F1C","#C9AD72","#F4EEE2"]', '["parallax3d","envelope3d","gate3d","classic"]', 1, 1, 412, 1, '2026-01-20'),
('tpl-04', 'gerbang-nusantara-3d', 'Gerbang Nusantara 3D', 'Adat Nusantara', 'eksklusif', 'Pintu gerbang ukiran 3D yang membuka anggun ke ruang pelaminan berpalet merah bata dan emas.', 'https://picsum.photos/seed/gerbang-nusantara-3d/800/1000', 'gerbang-nusantara-3d', '["#2C1412","#D6AE68","#FDF8F0"]', '["gate3d","parallax3d","classic"]', 1, 1, 365, 1, '2026-02-01'),
('tpl-05', 'rosewood-garden', 'Rosewood Conservatory', 'Floral & Elegan', 'eksklusif', 'Nuansa mawar senja yang hangat dengan pembuka amplop segel lilin 3D interaktif.', 'https://picsum.photos/seed/rosewood-conservatory/800/1000', 'rosewood-garden', '["#F7EAE8","#B8665A","#4A2E2A"]', '["envelope3d","parallax3d","classic"]', 1, 1, 274, 1, '2026-02-05'),
('tpl-06', 'vintage-parchment', 'Memoir 1924', 'Vintage', 'premium', 'Estetika surat kabar lawas dan prangko klasik untuk pasangan pecinta nostalgia.', 'https://picsum.photos/seed/memoir-vintage-letter/800/1000', 'vintage-parchment', '["#EFE6D5","#8C6239","#2E251D"]', '["envelope3d","parallax3d","classic"]', 1, 1, 168, 1, '2026-02-12'),
('tpl-07', 'sepia-poet', 'Sepia Sonnet', 'Vintage', 'basic', 'Lembaran puisi bernuansa coklat sepia dengan bingkai klasik tipis.', 'https://picsum.photos/seed/sepia-sonnet-book/800/1000', 'sepia-sonnet', '["#F5EDE0","#9E7B66","#3A2E28"]', '["parallax3d","envelope3d","classic"]', 1, 1, 119, 1, '2026-02-18'),
('tpl-10', 'palais-dor', 'Palais d’Or', 'Luxury', 'eksklusif', 'Nuansa ballroom malam berbintang dengan tipografi serif kontras tinggi.', 'https://picsum.photos/seed/palais-dor-chandelier/800/1000', 'palais-dor', '["#1E1B18","#C9A66B","#F5EFE6"]', '["parallax3d","gate3d","classic"]', 1, 1, 260, 1, '2026-03-15'),
('tpl-11', 'pearl-atelier', 'Pearl Atelier', 'Luxury', 'eksklusif', 'Kemewahan mutiara dan sutra putih dengan detail garis emas yang sangat halus.', 'https://picsum.photos/seed/pearl-atelier-silk/800/1000', 'pearl-atelier', '["#FAF8F5","#C9A66B","#2B2320"]', '["envelope3d","classic"]', 1, 1, 231, 1, '2026-03-22'),
('tpl-12', 'storybook-meadow', 'Meadow Diorama', 'Animasi & Game', 'eksklusif', 'Ilustrasi berlapis seperti buku cerita pop-up dengan gerakan paralaks lembut.', 'https://picsum.photos/seed/meadow-diorama-hills/800/1000', 'storybook-meadow', '["#E8F0E6","#7C8F7A","#2B2320"]', '["parallax3d","classic"]', 1, 1, 184, 1, '2026-04-02'),
('tpl-13', 'arcade-journey', 'Pixel Quest', 'Animasi & Game', 'premium', 'Tema kasual yang menyenangkan untuk menceritakan perjalanan cinta secara bertahap.', 'https://picsum.photos/seed/pixel-quest-retro/800/1000', 'pixel-quest', '["#FBF7F2","#B8665A","#3B4252"]', '["parallax3d","classic"]', 1, 1, 153, 1, '2026-04-10'),
('tpl-14', 'terracotta-breeze', 'Terracotta Sol', 'Floral & Elegan', 'basic', 'Hangatnya warna terakota Mediterania berpadu dengan lekuk kubah arsitektural.', 'https://picsum.photos/seed/terracotta-sol-arch/800/1000', 'terracotta-sol', '["#FBF4EE","#B8665A","#2B2320"]', '["gate3d","parallax3d","classic"]', 1, 1, 177, 1, '2026-04-18'),
('tpl-adat-01', 'adat-aceh-serambi', 'Serambi Aceh', 'Adat Nusantara', 'premium', 'Hijau zamrud Serambi Mekkah dengan ornamen pintu Aceh yang simetris dan khidmat.', 'https://picsum.photos/seed/adat-aceh-serambi/800/1000', 'adat-aceh-serambi', '["#F7F2E7","#1F6F5C","#23321F"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 150, 1, '2026-05-02'),
('tpl-adat-02', 'adat-batak-ulos', 'Ulos Batak', 'Adat Nusantara', 'eksklusif', 'Latar arang pekat dengan jalinan benang ulos merah yang hangat dan berwibawa.', 'https://picsum.photos/seed/adat-batak-ulos/800/1000', 'adat-batak-ulos', '["#1C1512","#C2473B","#F6EFE6"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 187, 1, '2026-05-02'),
('tpl-adat-03', 'adat-minang-songket', 'Swarna Minang', 'Adat Nusantara', 'eksklusif', 'Marun tua dan benang emas terinspirasi tenun songket serta gonjong rumah gadang.', 'https://picsum.photos/seed/adat-minang-songket/800/1000', 'adat-minang-songket', '["#5C1D24","#C9A66B","#FBF2E4"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 224, 1, '2026-05-02'),
('tpl-adat-04', 'adat-melayu-riau', 'Tepak Melayu Riau', 'Adat Nusantara', 'premium', 'Kuning tepak Melayu pada latar terang dengan sulur awan larat yang lembut.', 'https://picsum.photos/seed/adat-melayu-riau/800/1000', 'adat-melayu-riau', '["#F5F8F2","#D4A017","#243B2B"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 261, 1, '2026-05-02'),
('tpl-adat-05', 'adat-palembang-songket', 'Sriwijaya Songket', 'Adat Nusantara', 'eksklusif', 'Ungu kesultanan Sriwijaya berpadu kilau songket lepus bernuansa megah.', 'https://picsum.photos/seed/adat-palembang-songket/800/1000', 'adat-palembang-songket', '["#2A1A2E","#D9B45B","#F8F1E3"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 298, 1, '2026-05-02'),
('tpl-adat-06', 'adat-lampung-tapis', 'Tapis Lampung', 'Adat Nusantara', 'premium', 'Krem tapis dengan garis geometris merah khas kain sulam Lampung.', 'https://picsum.photos/seed/adat-lampung-tapis/800/1000', 'adat-lampung-tapis', '["#FAF4E8","#9B2C2C","#2E2420"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 155, 1, '2026-05-02'),
('tpl-adat-07', 'adat-betawi-abang-none', 'Abang None Betawi', 'Adat Nusantara', 'basic', 'Ceria merah delima Betawi dengan motif gigi balang yang ramah dan hangat.', 'https://picsum.photos/seed/adat-betawi-abang-none/800/1000', 'adat-betawi-abang-none', '["#FFF6E5","#D64545","#30241B"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 192, 1, '2026-05-02'),
('tpl-adat-08', 'adat-sunda-priangan', 'Priangan Sunda', 'Adat Nusantara', 'basic', 'Hijau pucuk teh Priangan dengan sulur daun halus bernuansa sejuk.', 'https://picsum.photos/seed/adat-sunda-priangan/800/1000', 'adat-sunda-priangan', '["#F6F7F0","#6B8B4E","#2C3326"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 229, 1, '2026-05-02'),
('tpl-adat-09', 'adat-jawa-solo-putri', 'Solo Putri', 'Adat Nusantara', 'premium', 'Krem gading keraton Surakarta dengan sulur emas bergaya Solo Putri.', 'https://picsum.photos/seed/adat-jawa-solo-putri/800/1000', 'adat-jawa-solo-putri', '["#F6F1E4","#8A6B2F","#2A2419"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 266, 1, '2026-05-02'),
('tpl-adat-10', 'adat-jogja-paes-ageng', 'Paes Ageng Jogja', 'Adat Nusantara', 'eksklusif', 'Hitam legam dan prada emas Paes Ageng Yogyakarta yang agung dan sakral.', 'https://picsum.photos/seed/adat-jogja-paes-ageng/800/1000', 'adat-jogja-paes-ageng', '["#1A1410","#C9A227","#F7EFDF"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 303, 1, '2026-05-02'),
('tpl-adat-11', 'adat-madura-pesisir', 'Pesisir Madura', 'Adat Nusantara', 'basic', 'Merah pesisir Madura dengan motif geometris tegas bernuansa berani.', 'https://picsum.photos/seed/adat-madura-pesisir/800/1000', 'adat-madura-pesisir', '["#FBF5EC","#B23A48","#2B241F"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 160, 1, '2026-05-02'),
('tpl-adat-12', 'adat-bali-puri', 'Puri Jepun Bali', 'Adat Nusantara', 'premium', 'Keanggunan tropis Pulau Dewata dengan siluet ukiran batu dan bunga kamboja.', 'https://picsum.photos/seed/adat-bali-puri/800/1000', 'adat-bali-puri', '["#F9F4EB","#C9A66B","#42382C"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 197, 1, '2026-05-02'),
('tpl-adat-13', 'adat-sasak-lombok', 'Sasak Lombok', 'Adat Nusantara', 'basic', 'Cokelat tanah Sasak dengan tenun Sukarara bergaris tenang.', 'https://picsum.photos/seed/adat-sasak-lombok/800/1000', 'adat-sasak-lombok', '["#F4F1E6","#7A5C3E","#2E2A22"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 234, 1, '2026-05-02'),
('tpl-adat-14', 'adat-dayak-borneo', 'Mandau Dayak', 'Adat Nusantara', 'eksklusif', 'Hijau rimba Borneo dan kuning mandau dengan ukiran tameng Dayak.', 'https://picsum.photos/seed/adat-dayak-borneo/800/1000', 'adat-dayak-borneo', '["#13211C","#E0A32E","#F4EDE0"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 271, 1, '2026-05-02'),
('tpl-adat-15', 'adat-banjar-kalsel', 'Banjar Bubungan', 'Adat Nusantara', 'premium', 'Hijau lumut Banjar dengan ukiran rumah bubungan tinggi yang teduh.', 'https://picsum.photos/seed/adat-banjar-kalsel/800/1000', 'adat-banjar-kalsel', '["#F7F3E9","#2F6B4F","#26302A"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 308, 1, '2026-05-02'),
('tpl-adat-16', 'adat-bugis-makassar', 'Bugis Bosara', 'Adat Nusantara', 'premium', 'Emas bosara Bugis Makassar di atas gading hangat penuh kehormatan.', 'https://picsum.photos/seed/adat-bugis-makassar/800/1000', 'adat-bugis-makassar', '["#FCF4E6","#B8860B","#2B2316"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 165, 1, '2026-05-02'),
('tpl-adat-17', 'adat-toraja-tongkonan', 'Tongkonan Toraja', 'Adat Nusantara', 'eksklusif', 'Hitam, merah, dan kuning ukiran Toraja dengan motif tanduk kerbau pa''tedong.', 'https://picsum.photos/seed/adat-toraja-tongkonan/800/1000', 'adat-toraja-tongkonan', '["#1B1614","#E0A32E","#F6EEE2"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 202, 1, '2026-05-02'),
('tpl-adat-18', 'adat-minahasa-sulut', 'Minahasa Kaweruan', 'Adat Nusantara', 'basic', 'Biru laut Minahasa yang bersih dengan sulur kaweruan bernuansa pesisir.', 'https://picsum.photos/seed/adat-minahasa-sulut/800/1000', 'adat-minahasa-sulut', '["#F4F8F6","#1F6FA8","#20292E"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 239, 1, '2026-05-02'),
('tpl-adat-19', 'adat-nusa-tenggara-timur', 'Tenun Ikat NTT', 'Adat Nusantara', 'premium', 'Cokelat tanah dan oranye senja dengan tenun ikat Sumba yang berkarakter.', 'https://picsum.photos/seed/adat-nusa-tenggara-timur/800/1000', 'adat-nusa-tenggara-timur', '["#2A1F1A","#C97B3C","#F6EDE2"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 276, 1, '2026-05-02'),
('tpl-adat-20', 'adat-maluku-pala', 'Pala Maluku', 'Adat Nusantara', 'basic', 'Nuansa rempah pala Maluku dengan sulur cengkih dan aksen bata lembut.', 'https://picsum.photos/seed/adat-maluku-pala/800/1000', 'adat-maluku-pala', '["#F5F7F4","#C05746","#2B2A24"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 313, 1, '2026-05-02'),
('tpl-adat-21', 'adat-papua-asmat', 'Asmat Papua', 'Adat Nusantara', 'eksklusif', 'Cokelat kayu dengan merah oker dan putih kapur khas ukiran Asmat: spiral, gerigi, dan rumah jew.', 'https://picsum.photos/seed/adat-papua-asmat/800/1000', 'adat-papua-asmat', '["#211814","#C0563A","#F4EADC"]', '["gate3d","parallax3d","envelope3d","classic"]', 1, 1, 170, 1, '2026-05-02');

INSERT INTO template_features (template_id, nama, urutan) VALUES
('tpl-sekar-kencana', 'Amplop Pembuka Animasi', 1),
('tpl-sekar-kencana', 'Ilustrasi 2D Pasangan', 2),
('tpl-sekar-kencana', 'Bunga Mekar & Kupu-kupu', 3),
('tpl-sekar-kencana', 'Linimasa Kisah Bergerak', 4),
('tpl-desa-bahagia-3d', 'Desa Isometrik 3D Interaktif', 1),
('tpl-desa-bahagia-3d', 'Karakter Tamu Bisa Berjalan', 2),
('tpl-desa-bahagia-3d', 'Joystick & Navigasi Cepat', 3),
('tpl-desa-bahagia-3d', 'RSVP, Ucapan & Kado di Dalam Desa', 4),
('tpl-01', 'Hitung Mundur', 1),
('tpl-01', 'RSVP Real-time', 2),
('tpl-01', 'Amplop Digital', 3),
('tpl-01', 'Sampul Parallax 3D & Amplop 3D', 4),
('tpl-02', 'Ornamen Daun & Bunga SVG', 1),
('tpl-02', 'Kisah Cinta Timeline', 2),
('tpl-02', 'Sampul Parallax 3D', 3),
('tpl-02', 'Amplop Digital', 4),
('tpl-03', 'Sampul Parallax 3D & Amplop 3D', 1),
('tpl-03', 'Partikel Kilau Emas', 2),
('tpl-03', 'Transisi Sinematik', 3),
('tpl-03', 'QRIS & Kado', 4),
('tpl-04', 'Sampul Pintu Gerbang 3D (gate3d)', 1),
('tpl-04', 'Palet Merah Bata & Emas', 2),
('tpl-04', 'Partikel Kilau', 3),
('tpl-04', 'Amplop Digital', 4),
('tpl-05', 'Sampul Amplop Lilin 3D (envelope3d)', 1),
('tpl-05', 'Partikel Kelopak', 2),
('tpl-05', 'Galeri Kolase', 3),
('tpl-05', 'Amplop Digital', 4),
('tpl-06', 'Gaya Surat Klasik', 1),
('tpl-06', 'Kisah Cinta Ilustratif', 2),
('tpl-06', 'Sampul Amplop 3D', 3),
('tpl-06', 'Musik Klasik', 4),
('tpl-07', 'Kutipan Puisi', 1),
('tpl-07', 'Hitung Mundur', 2),
('tpl-07', 'Sampul Parallax 3D', 3),
('tpl-07', 'Ucapan Hangat', 4),
('tpl-10', 'Sampul Parallax 3D & Gerbang 3D', 1),
('tpl-10', 'Partikel Kilau Emas', 2),
('tpl-10', 'Tipografi Haute', 3),
('tpl-10', 'Galeri Penuh', 4),
('tpl-11', 'Sampul Amplop 3D', 1),
('tpl-11', 'Monogram Pasangan', 2),
('tpl-11', 'Amplop Digital', 3),
('tpl-11', 'Kisah Cinta', 4),
('tpl-12', 'Efek Kedalaman Parallax 3D', 1),
('tpl-12', 'Partikel Daun', 2),
('tpl-12', 'Animasi Halus', 3),
('tpl-12', 'Musik Interaktif', 4),
('tpl-13', 'Timeline Level Cinta', 1),
('tpl-13', 'Sampul Parallax 3D', 2),
('tpl-13', 'RSVP Cepat', 3),
('tpl-13', 'Amplop Digital', 4),
('tpl-14', 'Siluet Arsitektur', 1),
('tpl-14', 'Hitung Mundur', 2),
('tpl-14', 'Sampul Gerbang 3D', 3),
('tpl-14', 'Ucapan Tamu', 4),
('tpl-adat-01', 'Pintu Aceh Geometris', 1),
('tpl-adat-01', 'Sampul Gerbang 3D', 2),
('tpl-adat-01', 'Amplop Digital', 3),
('tpl-adat-01', 'RSVP Real-time', 4),
('tpl-adat-02', 'Jalinan Ulos', 1),
('tpl-adat-02', 'Sampul Gerbang 3D', 2),
('tpl-adat-02', 'Amplop Digital', 3),
('tpl-adat-02', 'RSVP Real-time', 4),
('tpl-adat-03', 'Songket & Gonjong', 1),
('tpl-adat-03', 'Sampul Gerbang 3D', 2),
('tpl-adat-03', 'Amplop Digital', 3),
('tpl-adat-03', 'RSVP Real-time', 4),
('tpl-adat-04', 'Sulur Awan Larat', 1),
('tpl-adat-04', 'Sampul Gerbang 3D', 2),
('tpl-adat-04', 'Amplop Digital', 3),
('tpl-adat-04', 'RSVP Real-time', 4),
('tpl-adat-05', 'Songket Lepus', 1),
('tpl-adat-05', 'Sampul Gerbang 3D', 2),
('tpl-adat-05', 'Amplop Digital', 3),
('tpl-adat-05', 'RSVP Real-time', 4),
('tpl-adat-06', 'Sulam Tapis', 1),
('tpl-adat-06', 'Sampul Gerbang 3D', 2),
('tpl-adat-06', 'Amplop Digital', 3),
('tpl-adat-06', 'RSVP Real-time', 4),
('tpl-adat-07', 'Gigi Balang', 1),
('tpl-adat-07', 'Sampul Gerbang 3D', 2),
('tpl-adat-07', 'Amplop Digital', 3),
('tpl-adat-07', 'RSVP Real-time', 4),
('tpl-adat-08', 'Sulur Priangan', 1),
('tpl-adat-08', 'Sampul Gerbang 3D', 2),
('tpl-adat-08', 'Amplop Digital', 3),
('tpl-adat-08', 'RSVP Real-time', 4),
('tpl-adat-09', 'Sulur Keraton', 1),
('tpl-adat-09', 'Sampul Gerbang 3D', 2),
('tpl-adat-09', 'Amplop Digital', 3),
('tpl-adat-09', 'RSVP Real-time', 4),
('tpl-adat-10', 'Prada Emas', 1),
('tpl-adat-10', 'Sampul Gerbang 3D', 2),
('tpl-adat-10', 'Amplop Digital', 3),
('tpl-adat-10', 'RSVP Real-time', 4),
('tpl-adat-11', 'Geometris Pesisir', 1),
('tpl-adat-11', 'Sampul Gerbang 3D', 2),
('tpl-adat-11', 'Amplop Digital', 3),
('tpl-adat-11', 'RSVP Real-time', 4),
('tpl-adat-12', 'Ukiran Puri Bali', 1),
('tpl-adat-12', 'Sampul Gerbang 3D', 2),
('tpl-adat-12', 'Amplop Digital', 3),
('tpl-adat-12', 'RSVP Real-time', 4),
('tpl-adat-13', 'Tenun Sukarara', 1),
('tpl-adat-13', 'Sampul Gerbang 3D', 2),
('tpl-adat-13', 'Amplop Digital', 3),
('tpl-adat-13', 'RSVP Real-time', 4),
('tpl-adat-14', 'Ukiran Tameng', 1),
('tpl-adat-14', 'Sampul Gerbang 3D', 2),
('tpl-adat-14', 'Amplop Digital', 3),
('tpl-adat-14', 'RSVP Real-time', 4),
('tpl-adat-15', 'Ukiran Bubungan', 1),
('tpl-adat-15', 'Sampul Gerbang 3D', 2),
('tpl-adat-15', 'Amplop Digital', 3),
('tpl-adat-15', 'RSVP Real-time', 4),
('tpl-adat-16', 'Motif Bosara', 1),
('tpl-adat-16', 'Sampul Gerbang 3D', 2),
('tpl-adat-16', 'Amplop Digital', 3),
('tpl-adat-16', 'RSVP Real-time', 4),
('tpl-adat-17', 'Motif Tanduk Pa''tedong', 1),
('tpl-adat-17', 'Sampul Gerbang 3D', 2),
('tpl-adat-17', 'Amplop Digital', 3),
('tpl-adat-17', 'RSVP Real-time', 4),
('tpl-adat-18', 'Sulur Kaweruan', 1),
('tpl-adat-18', 'Sampul Gerbang 3D', 2),
('tpl-adat-18', 'Amplop Digital', 3),
('tpl-adat-18', 'RSVP Real-time', 4),
('tpl-adat-19', 'Tenun Ikat Sumba', 1),
('tpl-adat-19', 'Sampul Gerbang 3D', 2),
('tpl-adat-19', 'Amplop Digital', 3),
('tpl-adat-19', 'RSVP Real-time', 4),
('tpl-adat-20', 'Sulur Cengkih', 1),
('tpl-adat-20', 'Sampul Gerbang 3D', 2),
('tpl-adat-20', 'Amplop Digital', 3),
('tpl-adat-20', 'RSVP Real-time', 4),
('tpl-adat-21', 'Ukiran Asmat', 1),
('tpl-adat-21', 'Sampul Gerbang 3D', 2),
('tpl-adat-21', 'Amplop Digital', 3),
('tpl-adat-21', 'RSVP Real-time', 4);

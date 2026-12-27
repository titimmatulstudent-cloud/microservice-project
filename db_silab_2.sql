-- =====================================================================
-- DATABASE 1: `db_silab_2` (Master Referensi SSO + Master Lab + Transaksi)
-- Proyek : SI-LAB FT UNUJA
-- Tim    : TITIM MATUL QOMARIAH (2321500008) & AYU LESTARI (2321500134)
-- Auth   : Full API SSO UNUJA
-- =====================================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE DATABASE IF NOT EXISTS `db_silab_2` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `db_silab_2`;

CREATE TABLE IF NOT EXISTS `lembagas` (
  `id_lembaga` INT NOT NULL,
  `lembaga` VARCHAR(150) NOT NULL,
  `singkatan` VARCHAR(20) NOT NULL,
  PRIMARY KEY (`id_lembaga`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `strukturs` (
  `id_struktur` VARCHAR(50) NOT NULL,
  `id_lembaga` INT NOT NULL,
  `struktur` VARCHAR(150) NOT NULL,
  PRIMARY KEY (`id_struktur`),
  KEY `idx_strukturs_lembaga` (`id_lembaga`),
  CONSTRAINT `fk_strukturs_lembaga` FOREIGN KEY (`id_lembaga`) REFERENCES `lembagas`(`id_lembaga`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `prodis` (
  `id_sms` VARCHAR(50) NOT NULL,
  `id_fakultas` INT NOT NULL,
  `fakultas` VARCHAR(100) NOT NULL,
  `nama_prodi` VARCHAR(150) NOT NULL,
  PRIMARY KEY (`id_sms`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tahun_ajarans` (
  `id_smt` VARCHAR(10) NOT NULL,
  `nm_smt` VARCHAR(50) NOT NULL,
  `aktif` ENUM('y', 't', 'n') NOT NULL DEFAULT 't',
  PRIMARY KEY (`id_smt`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `dosens` (
  `id_penduduk` VARCHAR(50) NOT NULL,
  `telegram_id` VARCHAR(50) NULL,
  `nidn` VARCHAR(30) NULL,
  `nama_penduduk` VARCHAR(150) NOT NULL,
  `gelar_depan` VARCHAR(30) NULL,
  `gelar_belakang` VARCHAR(50) NULL,
  `jenis_kelamin` ENUM('L', 'P') NULL,
  `email` VARCHAR(150) NULL,
  `no_hp` VARCHAR(30) NULL,
  `id_fakultas` INT NULL,
  `fakultas` VARCHAR(100) NULL,
  `id_sms` VARCHAR(50) NULL,
  `prodi` VARCHAR(150) NULL,
  `jabatan_pimpinan` VARCHAR(100) NULL,
  `signature_path` VARCHAR(255) NULL,
  PRIMARY KEY (`id_penduduk`),
  UNIQUE KEY `uniq_dosens_nidn` (`nidn`),
  KEY `idx_dosens_prodi` (`id_sms`),
  CONSTRAINT `fk_dosens_prodi` FOREIGN KEY (`id_sms`) REFERENCES `prodis`(`id_sms`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `karyawans` (
  `id_penduduk` VARCHAR(50) NOT NULL,
  `telegram_id` VARCHAR(50) NULL,
  `nama_penduduk` VARCHAR(150) NOT NULL,
  `gelar_depan` VARCHAR(30) NULL,
  `gelar_belakang` VARCHAR(50) NULL,
  `email` VARCHAR(150) NULL,
  `no_hp` VARCHAR(30) NULL,
  `id_lembaga` INT NULL,
  `lembaga` VARCHAR(150) NULL,
  `id_struktur` VARCHAR(50) NULL,
  `struktur` VARCHAR(150) NULL,
  PRIMARY KEY (`id_penduduk`),
  KEY `idx_karyawans_lembaga` (`id_lembaga`),
  KEY `idx_karyawans_struktur` (`id_struktur`),
  CONSTRAINT `fk_karyawans_lembaga` FOREIGN KEY (`id_lembaga`) REFERENCES `lembagas`(`id_lembaga`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_karyawans_struktur` FOREIGN KEY (`id_struktur`) REFERENCES `strukturs`(`id_struktur`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `mahasiswas` (
  `nim` VARCHAR(30) NOT NULL,
  `nik` VARCHAR(30) NULL,
  `telegram_id` VARCHAR(50) NULL,
  `nama` VARCHAR(150) NOT NULL,
  `jenis_kelamin` ENUM('L', 'P') NULL,
  `email` VARCHAR(150) NULL,
  `no_hp` VARCHAR(30) NULL,
  `tempat_lahir` VARCHAR(100) NULL,
  `tanggal_lahir` VARCHAR(20) NULL,
  `tahun_masuk` VARCHAR(10) NULL,
  `tahun_keluar` VARCHAR(10) NULL,
  `id_fakultas` INT NULL,
  `fakultas` VARCHAR(100) NULL,
  `id_sms` VARCHAR(50) NULL,
  `prodi` VARCHAR(150) NULL,
  `id_kurikulum` VARCHAR(30) NULL,
  `id_wali` VARCHAR(50) NULL,
  `wali` VARCHAR(150) NULL,
  `nidn` VARCHAR(30) NULL,
  `ipk` DECIMAL(4,2) NULL,
  `sks_ketuntasan` INT NULL,
  `semester` INT NULL,
  PRIMARY KEY (`nim`),
  KEY `idx_mahasiswas_prodi` (`id_sms`),
  KEY `idx_mahasiswas_wali` (`id_wali`),
  CONSTRAINT `fk_mahasiswas_prodi` FOREIGN KEY (`id_sms`) REFERENCES `prodis`(`id_sms`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_mahasiswas_wali` FOREIGN KEY (`id_wali`) REFERENCES `dosens`(`id_penduduk`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `matakuliahs` (
  `id_matkul` VARCHAR(30) NOT NULL,
  `kode_matkul` VARCHAR(30) NOT NULL,
  `nama_matkul` VARCHAR(150) NOT NULL,
  `sks_mk` DECIMAL(4,1) NOT NULL DEFAULT 0.0,
  `sks_tm` DECIMAL(4,1) NOT NULL DEFAULT 0.0,
  `sks_prak` DECIMAL(4,1) NOT NULL DEFAULT 0.0,
  `sks_prak_lap` DECIMAL(4,1) NOT NULL DEFAULT 0.0,
  `id_sms` VARCHAR(50) NULL,
  `prodi` VARCHAR(150) NULL,
  `id_kurikulum` VARCHAR(30) NULL,
  `nama_kurikulum` VARCHAR(100) NULL,
  `semester` INT NULL,
  `id_matkul_prasyarat` VARCHAR(30) NULL,
  PRIMARY KEY (`id_matkul`),
  KEY `idx_matakuliahs_prodi` (`id_sms`),
  CONSTRAINT `fk_matakuliahs_prodi` FOREIGN KEY (`id_sms`) REFERENCES `prodis`(`id_sms`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `laboratoriums` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode_lab` VARCHAR(20) NOT NULL,
  `nama_lab` VARCHAR(150) NOT NULL,
  `gedung` VARCHAR(50) NOT NULL,
  `lantai` VARCHAR(20) NOT NULL,
  `kapasitas` INT NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_kode_lab` (`kode_lab`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sesi_jadwals` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `nama_sesi` VARCHAR(50) NOT NULL,
  `jam_mulai` TIME NOT NULL,
  `jam_selesai` TIME NOT NULL,
  `durasi_menit` INT NOT NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `sso_role_mappings` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `identifier` VARCHAR(50) NOT NULL COMMENT 'id_penduduk dari API SSO',
  `role` ENUM('pimpinan', 'admin') NOT NULL,
  `id_sms` VARCHAR(50) NULL COMMENT 'Diisi jika pimpinan tingkat prodi',
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_sso_identifier` (`identifier`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `tata_naskah_configs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `id_lembaga` INT NOT NULL DEFAULT 5,
  `format_nomor` VARCHAR(100) NOT NULL,
  `nomor_urut_terakhir` INT NOT NULL DEFAULT 0,
  `tahun_aktif` YEAR NOT NULL,
  `kop_header_path` VARCHAR(255) NULL,
  `stempel_path` VARCHAR(255) NULL,
  `is_active` TINYINT(1) NOT NULL DEFAULT 1,
  `updated_by` VARCHAR(50) NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tata_naskah_lembaga` (`id_lembaga`),
  CONSTRAINT `fk_tata_naskah_lembaga` FOREIGN KEY (`id_lembaga`) REFERENCES `lembagas`(`id_lembaga`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `pengajuan_labs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `kode_pengajuan` VARCHAR(50) NOT NULL,
  `nim` VARCHAR(30) NOT NULL,
  `id_sms` VARCHAR(50) NOT NULL,
  `id_smt` VARCHAR(10) NOT NULL,
  `id_matkul` VARCHAR(30) NULL,
  `laboratorium_id` BIGINT UNSIGNED NOT NULL,
  `sesi_jadwal_id` BIGINT UNSIGNED NOT NULL,
  `tanggal_pinjam` DATE NOT NULL,
  `jumlah_peserta` INT NOT NULL,
  `keperluan` TEXT NOT NULL,
  `berkas_pendukung_path` VARCHAR(255) NULL,
  `status` ENUM('menunggu_review', 'disetujui', 'ditolak') NOT NULL DEFAULT 'menunggu_review',
  `is_slot_booked` TINYINT(1) NULL DEFAULT 1,
  `nomor_surat` VARCHAR(100) NULL,
  `verification_token` CHAR(36) NULL,
  `pdf_path` VARCHAR(255) NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_kode_pengajuan` (`kode_pengajuan`),
  UNIQUE KEY `uniq_nomor_surat` (`nomor_surat`),
  UNIQUE KEY `uniq_verification_token` (`verification_token`),
  UNIQUE KEY `uniq_slot_aktif` (`laboratorium_id`, `tanggal_pinjam`, `sesi_jadwal_id`, `is_slot_booked`),
  KEY `idx_pengajuan_nim` (`nim`),
  KEY `idx_pengajuan_prodi` (`id_sms`),
  KEY `idx_pengajuan_smt` (`id_smt`),
  KEY `idx_pengajuan_mk` (`id_matkul`),
  KEY `idx_pengajuan_sesi` (`sesi_jadwal_id`),
  CONSTRAINT `fk_pengajuan_mhs` FOREIGN KEY (`nim`) REFERENCES `mahasiswas`(`nim`) ON UPDATE CASCADE,
  CONSTRAINT `fk_pengajuan_prodi` FOREIGN KEY (`id_sms`) REFERENCES `prodis`(`id_sms`) ON UPDATE CASCADE,
  CONSTRAINT `fk_pengajuan_smt` FOREIGN KEY (`id_smt`) REFERENCES `tahun_ajarans`(`id_smt`) ON UPDATE CASCADE,
  CONSTRAINT `fk_pengajuan_mk` FOREIGN KEY (`id_matkul`) REFERENCES `matakuliahs`(`id_matkul`) ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `fk_pengajuan_lab` FOREIGN KEY (`laboratorium_id`) REFERENCES `laboratoriums`(`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_pengajuan_sesi` FOREIGN KEY (`sesi_jadwal_id`) REFERENCES `sesi_jadwals`(`id`) ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `disposisi_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `pengajuan_id` BIGINT UNSIGNED NOT NULL,
  `actor_identifier` VARCHAR(50) NOT NULL,
  `aksi` ENUM('diajukan', 'disetujui', 'ditolak', 'pdf_dibuat') NOT NULL,
  `catatan` TEXT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_disposisi_pengajuan` (`pengajuan_id`),
  CONSTRAINT `fk_disposisi_pengajuan` FOREIGN KEY (`pengajuan_id`) REFERENCES `pengajuan_labs`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- SEED DATA `db_silab_2`
INSERT IGNORE INTO `lembagas` (`id_lembaga`, `lembaga`, `singkatan`) VALUES
(5, 'FAKULTAS TEKNIK', 'FT');

INSERT IGNORE INTO `strukturs` (`id_struktur`, `id_lembaga`, `struktur`) VALUES
('STR-TU-FT', 5, 'Tata Usaha Fakultas Teknik'),
('STR-LAB-FT', 5, 'Laboratorium Fakultas Teknik');

INSERT IGNORE INTO `prodis` (`id_sms`, `id_fakultas`, `fakultas`, `nama_prodi`) VALUES
('6bb7c485-08a3-465c-b549-e5223c2affe2', 2, 'Teknik', 'Teknologi Informasi'),
('0f6bb17f-efdd-493c-8939-30c215bd9fb1', 2, 'Teknik', 'Teknik Elektro');

INSERT IGNORE INTO `tahun_ajarans` (`id_smt`, `nm_smt`, `aktif`) VALUES
('20261', '2026/2027 Ganjil', 'y'),
('20262', '2026/2027 Genap', 't');

INSERT IGNORE INTO `dosens` (`id_penduduk`, `telegram_id`, `nidn`, `nama_penduduk`, `gelar_depan`, `gelar_belakang`, `jenis_kelamin`, `email`, `no_hp`, `id_fakultas`, `fakultas`, `id_sms`, `prodi`, `jabatan_pimpinan`, `signature_path`) VALUES
('aaaa080', '21****43', '0730038602', 'Dosen Wali / Kaprodi', NULL, 'M.Kom.', 'L', 'za**al@unuja.ac.id', '0823****7122', 2, 'Teknik', '6bb7c485-08a3-465c-b549-e5223c2affe2', 'Teknologi Informasi', 'Kaprodi Teknologi Informasi', 'assets/signatures/kaprodi_ti.png');

INSERT IGNORE INTO `karyawans` (`id_penduduk`, `telegram_id`, `nama_penduduk`, `gelar_depan`, `gelar_belakang`, `email`, `no_hp`, `id_lembaga`, `lembaga`, `id_struktur`, `struktur`) VALUES
('admin_ft', NULL, 'Admin LAB / TU FT', NULL, 'S.Kom.', 'admin.ft@unuja.ac.id', NULL, 5, 'FAKULTAS TEKNIK', 'STR-TU-FT', 'Tata Usaha Fakultas Teknik');

INSERT IGNORE INTO `mahasiswas` (`nim`, `nik`, `telegram_id`, `nama`, `jenis_kelamin`, `email`, `no_hp`, `tempat_lahir`, `tanggal_lahir`, `tahun_masuk`, `tahun_keluar`, `id_fakultas`, `fakultas`, `id_sms`, `prodi`, `id_kurikulum`, `id_wali`, `wali`, `nidn`, `ipk`, `sks_ketuntasan`, `semester`) VALUES
('2321500008', '3513********0002', '60****29', 'TITIM MATUL QOMARIAH', 'P', 'ti******nt@unuja.ac.id', NULL, 'P******O', '2004--', '20231', NULL, 2, 'Teknik', '6bb7c485-08a3-465c-b549-e5223c2affe2', 'Teknologi Informasi', '28ddf4d', 'aaaa080', '', '0730038602', NULL, 126, 7),
('2321500134', NULL, NULL, 'AYU LESTARI', 'P', 'ayulestari@unuja.ac.id', NULL, NULL, NULL, '20231', NULL, 2, 'Teknik', '6bb7c485-08a3-465c-b549-e5223c2affe2', 'Teknologi Informasi', '28ddf4d', 'aaaa080', '', '0730038602', NULL, 120, 7);

INSERT IGNORE INTO `matakuliahs` (`id_matkul`, `kode_matkul`, `nama_matkul`, `sks_mk`, `sks_tm`, `sks_prak`, `sks_prak_lap`, `id_sms`, `prodi`, `id_kurikulum`, `nama_kurikulum`, `semester`, `id_matkul_prasyarat`) VALUES
('0177f7f', 'MKP221301', 'Sistem Pentanahan dan Proteksi', 3.0, 3.0, 0.0, 0.0, '0f6bb17f-efdd-493c-8939-30c215bd9fb1', 'Teknik Elektro', '2c7a572', 'TE OBE 2024', 7, NULL);

INSERT IGNORE INTO `laboratoriums` (`id`, `kode_lab`, `nama_lab`, `gedung`, `lantai`, `kapasitas`, `is_active`) VALUES
(1, 'LAB-TI-01', 'Lab Pemrograman & RPL', 'Gedung FT', 'Lantai 2', 40, 1),
(2, 'LAB-TI-02', 'Lab Jaringan & Keamanan Siber', 'Gedung FT', 'Lantai 2', 35, 1),
(3, 'LAB-TE-01', 'Lab Sistem Pentanahan & Elektronika', 'Gedung FT', 'Lantai 1', 30, 1);

INSERT IGNORE INTO `sesi_jadwals` (`id`, `nama_sesi`, `jam_mulai`, `jam_selesai`, `durasi_menit`, `is_active`) VALUES
(1, 'Sesi 1 (Pagi)', '07:30:00', '09:30:00', 120, 1),
(2, 'Sesi 2 (Pagi-Siang)', '09:45:00', '11:45:00', 120, 1),
(3, 'Sesi 3 (Siang)', '13:00:00', '15:00:00', 120, 1),
(4, 'Sesi 4 (Sore)', '15:15:00', '17:15:00', 120, 1);

INSERT IGNORE INTO `sso_role_mappings` (`id`, `identifier`, `role`, `id_sms`, `is_active`) VALUES
(1, 'aaaa080', 'pimpinan', '6bb7c485-08a3-465c-b549-e5223c2affe2', 1),
(2, 'admin_ft', 'admin', NULL, 1);

INSERT IGNORE INTO `tata_naskah_configs` (`id`, `id_lembaga`, `format_nomor`, `nomor_urut_terakhir`, `tahun_aktif`, `kop_header_path`, `stempel_path`, `is_active`, `updated_by`) VALUES
(1, 5, '{nomor}/UNUJA-FT/LAB/{bln_romawi}/{tahun}', 0, 2026, 'assets/tata_naskah/kop_ft_unuja.png', 'assets/tata_naskah/stempel_ft_unuja.png', 1, 'admin_ft');

SET FOREIGN_KEY_CHECKS = 1;

-- =====================================================================
-- DATABASE 2: `db_silab_log` (Audit Trail & System Error Log)
-- Proyek : SI-LAB FT UNUJA
-- Tim    : TITIM MATUL QOMARIAH (2321500008) & AYU LESTARI (2321500134)
-- =====================================================================

SET NAMES utf8mb4;

CREATE DATABASE IF NOT EXISTS `db_silab_log` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `db_silab_log`;

CREATE TABLE IF NOT EXISTS `audit_trails` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_identifier` VARCHAR(50) NOT NULL COMMENT 'NIM atau id_penduduk dari SSO',
  `role` VARCHAR(20) NULL,
  `event` VARCHAR(100) NOT NULL,
  `table_name` VARCHAR(100) NOT NULL,
  `record_id` BIGINT UNSIGNED NULL,
  `old_values` JSON NULL,
  `new_values` JSON NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` TEXT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_audit_user` (`user_identifier`),
  KEY `idx_audit_event` (`event`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `login_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_identifier` VARCHAR(50) NOT NULL,
  `metode_login` VARCHAR(50) NOT NULL,
  `status` VARCHAR(30) NOT NULL,
  `ip_address` VARCHAR(45) NULL,
  `user_agent` TEXT NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_login_user` (`user_identifier`),
  KEY `idx_login_status` (`status`),
  KEY `idx_login_created_at` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `system_error_logs` (
  `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  `channel` VARCHAR(50) NOT NULL,
  `level` ENUM('info', 'warning', 'error', 'critical') NOT NULL DEFAULT 'error',
  `message` TEXT NOT NULL,
  `context` JSON NULL,
  `created_at` TIMESTAMP NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_error_channel` (`channel`),
  KEY `idx_error_level` (`level`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

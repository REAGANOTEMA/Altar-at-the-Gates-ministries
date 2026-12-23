-- Altar at the Gates Ministries Uganda
-- WEBSITE DATABASE (public content/media)
-- Database: altaratthegate_website
-- Run in phpMyAdmin or: mysql -u USER -p altaratthegate_website < database/website/001_create_website_schema.sql

SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- IMPORTANT: Select the target database in phpMyAdmin before import, OR edit the USE line below to your real DB name (cPanel names are usually prefixed).
-- Select the correct database before running this file.
-- For cPanel, replace with your prefixed DB name, e.g.: USE cpuser_altaratthegate_website;
USE altaratthegate_website;

CREATE TABLE IF NOT EXISTS ministry_settings (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  setting_key VARCHAR(120) NOT NULL UNIQUE,
  setting_value TEXT NULL,
  updated_at DATETIME NULL,
  created_at DATETIME NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS hero_slides (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subtitle TEXT NULL,
  cta_primary_label VARCHAR(120) NULL,
  cta_primary_link VARCHAR(255) NULL,
  cta_secondary_label VARCHAR(120) NULL,
  cta_secondary_link VARCHAR(255) NULL,
  media_type ENUM('image','video') NOT NULL DEFAULT 'image',
  media_url VARCHAR(500) NULL,
  fallback_image_url VARCHAR(500) NULL,
  duration_ms INT NOT NULL DEFAULT 7000,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_words (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  scripture_reference VARCHAR(255) NULL,
  scripture_text TEXT NULL,
  content LONGTEXT NOT NULL,
  author VARCHAR(180) NULL,
  featured_image_url VARCHAR(500) NULL,
  audio_url VARCHAR(500) NULL,
  video_url VARCHAR(500) NULL,
  prayer_points TEXT NULL,
  published_at DATETIME NULL,
  status ENUM('draft','review','published','archived') NOT NULL DEFAULT 'draft',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  amen_count INT UNSIGNED NOT NULL DEFAULT 0,
  created_by INT UNSIGNED NULL,
  created_at DATETIME NULL,
  updated_at DATETIME NULL,
  INDEX idx_daily_words_status_pub (status, published_at),
  INDEX idx_daily_words_featured (is_featured)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_word_reactions (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  daily_word_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  reaction_type VARCHAR(30) NOT NULL DEFAULT 'amen',
  session_key VARCHAR(120) NULL,
  created_at DATETIME NULL,
  UNIQUE KEY uniq_daily_word_reaction (daily_word_id, user_id, reaction_type),
  INDEX idx_dwr_word (daily_word_id),
  CONSTRAINT fk_dwr_word FOREIGN KEY (daily_word_id) REFERENCES daily_words(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_word_comments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  daily_word_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  name VARCHAR(180) NULL,
  email VARCHAR(180) NULL,
  comment TEXT NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME NULL,
  updated_at DATETIME NULL,
  INDEX idx_dwc_word_status (daily_word_id, status),
  CONSTRAINT fk_dwc_word FOREIGN KEY (daily_word_id) REFERENCES daily_words(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS events (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description LONGTEXT NULL,
  location VARCHAR(255) NULL,
  start_date DATE NULL,
  end_date DATE NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  banner_url VARCHAR(500) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  registration_enabled TINYINT(1) NOT NULL DEFAULT 0,
  is_paid TINYINT(1) NOT NULL DEFAULT 0,
  price DECIMAL(12,2) NULL,
  currency VARCHAR(10) NULL DEFAULT 'UGX',
  capacity INT UNSIGNED NULL,
  template_key VARCHAR(80) NULL,
  created_by INT UNSIGNED NULL,
  created_at DATETIME NULL,
  updated_at DATETIME NULL,
  INDEX idx_events_pub_date (is_published, start_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS event_registrations (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  name VARCHAR(180) NOT NULL,
  email VARCHAR(180) NOT NULL,
  phone VARCHAR(60) NULL,
  country VARCHAR(120) NULL,
  notes TEXT NULL,
  status ENUM('registered','confirmed','cancelled') NOT NULL DEFAULT 'registered',
  created_at DATETIME NULL,
  INDEX idx_event_reg_event (event_id),
  CONSTRAINT fk_event_reg_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS missions (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  location VARCHAR(255) NULL,
  gate VARCHAR(255) NULL,
  date_label VARCHAR(120) NULL,
  start_date DATE NULL,
  description LONGTEXT NULL,
  highlights_json JSON NULL,
  lead_minister VARCHAR(180) NULL,
  cover_image_url VARCHAR(500) NULL,
  gallery_json JSON NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS national_gates (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  location VARCHAR(255) NULL,
  leader_name VARCHAR(180) NULL,
  spiritual_significance TEXT NULL,
  scripture_ref VARCHAR(180) NULL,
  scripture_text TEXT NULL,
  description LONGTEXT NULL,
  activities_json JSON NULL,
  image_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS international_gates (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  slug VARCHAR(180) NOT NULL UNIQUE,
  location VARCHAR(255) NULL,
  country VARCHAR(120) NULL,
  leader_name VARCHAR(180) NULL,
  spiritual_significance TEXT NULL,
  scripture_ref VARCHAR(180) NULL,
  scripture_text TEXT NULL,
  description LONGTEXT NULL,
  activities_json JSON NULL,
  focus VARCHAR(255) NULL,
  image_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leadership_members (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  title VARCHAR(255) NULL,
  role_category ENUM('executive','board','national_gate','international_gate','staff','other') NOT NULL DEFAULT 'executive',
  bio TEXT NULL,
  photo_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS testimonies (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(180) NOT NULL,
  location VARCHAR(180) NULL,
  content TEXT NOT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS media_library (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  mime_type VARCHAR(120) NULL,
  file_size BIGINT UNSIGNED NULL,
  media_type ENUM('image','video','document','audio','other') NOT NULL DEFAULT 'image',
  alt_text VARCHAR(255) NULL,
  category VARCHAR(120) NULL,
  uploaded_by INT UNSIGNED NULL,
  created_at DATETIME NULL,
  updated_at DATETIME NULL,
  INDEX idx_media_type_cat (media_type, category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(180) NOT NULL UNIQUE,
  name VARCHAR(180) NULL,
  status ENUM('active','unsubscribed') NOT NULL DEFAULT 'active',
  source VARCHAR(80) NULL DEFAULT 'website',
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;



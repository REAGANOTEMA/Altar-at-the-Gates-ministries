-- Altar at the Gates Ministries Uganda
-- Database installation script (MySQL / MariaDB)
-- Run in phpMyAdmin or mysql CLI. Do not run against a production DB with conflicting data.

CREATE DATABASE IF NOT EXISTS `altar_at_the_gates` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `altar_at_the_gates`;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

CREATE TABLE IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(64) NOT NULL UNIQUE,
  label VARCHAR(120) NOT NULL,
  description TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS permissions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL UNIQUE,
  label VARCHAR(150) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id INT NOT NULL,
  permission_id INT NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_rp_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE,
  CONSTRAINT fk_rp_perm FOREIGN KEY (permission_id) REFERENCES permissions(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS users (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL UNIQUE,
  phone VARCHAR(60) NULL,
  country VARCHAR(100) NULL,
  avatar_url VARCHAR(500) NULL,
  password_hash VARCHAR(255) NOT NULL,
  status ENUM('active','disabled','pending') NOT NULL DEFAULT 'active',
  email_verified_at DATETIME NULL,
  last_login_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS user_roles (
  user_id BIGINT NOT NULL,
  role_id INT NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, role_id),
  CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS member_profiles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  bio TEXT NULL,
  city VARCHAR(120) NULL,
  prayer_interests TEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_mp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ministry_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(120) NOT NULL UNIQUE,
  `value` TEXT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS hero_slides (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  subtitle TEXT NULL,
  cta_primary_label VARCHAR(100) NULL,
  cta_primary_link VARCHAR(255) NULL,
  cta_secondary_label VARCHAR(100) NULL,
  cta_secondary_link VARCHAR(255) NULL,
  media_type ENUM('image','video') NOT NULL DEFAULT 'image',
  media_url VARCHAR(500) NULL,
  fallback_image_url VARCHAR(500) NULL,
  duration_ms INT NOT NULL DEFAULT 7000,
  sort_order INT NOT NULL DEFAULT 0,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS daily_words (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  scripture_reference VARCHAR(255) NOT NULL,
  scripture_text TEXT NOT NULL,
  content LONGTEXT NOT NULL,
  author VARCHAR(150) NOT NULL,
  featured_image_url VARCHAR(500) NULL,
  audio_url VARCHAR(500) NULL,
  video_url VARCHAR(500) NULL,
  prayer_points TEXT NULL,
  published_at DATETIME NULL,
  status ENUM('draft','review','published','archived') NOT NULL DEFAULT 'draft',
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  created_by BIGINT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_dw_status_date (status, published_at),
  CONSTRAINT fk_dw_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS events (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description LONGTEXT NULL,
  location VARCHAR(255) NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  start_time TIME NULL,
  end_time TIME NULL,
  banner_url VARCHAR(500) NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  registration_enabled TINYINT(1) NOT NULL DEFAULT 1,
  is_paid TINYINT(1) NOT NULL DEFAULT 0,
  price DECIMAL(12,2) NOT NULL DEFAULT 0,
  currency VARCHAR(10) NOT NULL DEFAULT 'UGX',
  capacity INT NULL,
  template_key VARCHAR(100) NULL,
  created_by BIGINT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_events_date (start_date, is_published),
  CONSTRAINT fk_ev_user FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_registrations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT NOT NULL,
  user_id BIGINT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(60) NULL,
  country VARCHAR(100) NULL,
  status ENUM('registered','cancelled','attended') NOT NULL DEFAULT 'registered',
  payment_status ENUM('not_required','pending','paid','failed') NOT NULL DEFAULT 'not_required',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_er_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  CONSTRAINT fk_er_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS national_gates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  location VARCHAR(255) NULL,
  leader_name VARCHAR(150) NULL,
  spiritual_significance TEXT NULL,
  scripture_ref VARCHAR(150) NULL,
  scripture_text TEXT NULL,
  description TEXT NULL,
  activities_json JSON NULL,
  image_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS international_gates (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  country VARCHAR(120) NULL,
  location VARCHAR(255) NULL,
  leader_name VARCHAR(150) NULL,
  spiritual_significance TEXT NULL,
  scripture_ref VARCHAR(150) NULL,
  scripture_text TEXT NULL,
  description TEXT NULL,
  focus TEXT NULL,
  activities_json JSON NULL,
  image_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS leadership_members (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  title VARCHAR(150) NOT NULL,
  role_category ENUM('executive','board','national_gate','international_gate') NOT NULL DEFAULT 'executive',
  bio TEXT NULL,
  photo_url VARCHAR(500) NULL,
  sort_order INT NOT NULL DEFAULT 0,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS missions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  location VARCHAR(255) NULL,
  gate VARCHAR(255) NULL,
  date_label VARCHAR(120) NULL,
  description LONGTEXT NULL,
  highlights_json JSON NULL,
  lead_minister VARCHAR(150) NULL,
  cover_image_url VARCHAR(500) NULL,
  gallery_json JSON NULL,
  is_published TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS testimonies (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(150) NULL,
  content TEXT NOT NULL,
  is_featured TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_test_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS prayer_requests (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NULL,
  phone VARCHAR(60) NULL,
  category VARCHAR(100) NULL,
  request_text TEXT NOT NULL,
  is_confidential TINYINT(1) NOT NULL DEFAULT 1,
  is_public_approved TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('new','in_prayer','responded','closed') NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_pr_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS contact_inquiries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(60) NULL,
  subject VARCHAR(255) NOT NULL,
  category VARCHAR(100) NULL,
  message TEXT NOT NULL,
  consent TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('new','read','responded','archived') NOT NULL DEFAULT 'new',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  donor_name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(60) NULL,
  country VARCHAR(100) NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(10) NOT NULL DEFAULT 'UGX',
  purpose VARCHAR(150) NOT NULL,
  message TEXT NULL,
  is_monthly TINYINT(1) NOT NULL DEFAULT 0,
  is_anonymous TINYINT(1) NOT NULL DEFAULT 0,
  consent TINYINT(1) NOT NULL DEFAULT 0,
  status ENUM('pending','completed','failed','reversed','cancelled') NOT NULL DEFAULT 'pending',
  merchant_reference VARCHAR(100) NOT NULL UNIQUE,
  order_tracking_id VARCHAR(120) NULL,
  ipn_id VARCHAR(120) NULL,
  payment_method VARCHAR(100) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_don_status (status, created_at),
  CONSTRAINT fk_don_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payment_transactions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  donation_id BIGINT NOT NULL,
  merchant_reference VARCHAR(100) NOT NULL,
  order_tracking_id VARCHAR(120) NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'pending',
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(10) NOT NULL,
  provider VARCHAR(40) NOT NULL DEFAULT 'pesapal',
  raw_request LONGTEXT NULL,
  raw_response LONGTEXT NULL,
  raw_status_response LONGTEXT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_pt_ref (merchant_reference),
  CONSTRAINT fk_pt_donation FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS payment_webhooks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  provider VARCHAR(40) NOT NULL,
  order_tracking_id VARCHAR(120) NULL,
  merchant_reference VARCHAR(100) NULL,
  notification_type VARCHAR(60) NULL,
  payload LONGTEXT NULL,
  processed_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donation_receipts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  donation_id BIGINT NOT NULL UNIQUE,
  receipt_number VARCHAR(80) NOT NULL UNIQUE,
  issued_at DATETIME NOT NULL,
  pdf_url VARCHAR(500) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_dr_donation FOREIGN KEY (donation_id) REFERENCES donations(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  title VARCHAR(255) NOT NULL,
  body TEXT NULL,
  type VARCHAR(60) NULL,
  link_url VARCHAR(500) NULL,
  is_read TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_notif_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS newsletter_subscribers (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NOT NULL UNIQUE,
  name VARCHAR(150) NULL,
  status ENUM('subscribed','unsubscribed') NOT NULL DEFAULT 'subscribed',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS audit_logs (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  action VARCHAR(120) NOT NULL,
  entity VARCHAR(120) NOT NULL,
  entity_id VARCHAR(120) NULL,
  meta_json JSON NULL,
  ip_address VARCHAR(64) NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_created (created_at),
  CONSTRAINT fk_audit_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS password_resets (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  token VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pr_token (token),
  CONSTRAINT fk_pw_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS media_library (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(120) NULL,
  file_size BIGINT NULL,
  alt_text VARCHAR(255) NULL,
  folder VARCHAR(120) NULL,
  uploaded_by BIGINT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_media_user FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB;

SET FOREIGN_KEY_CHECKS = 1;
-- Additional tables for full ministry platform (safe to run)
USE `altar_at_the_gates`;

CREATE TABLE IF NOT EXISTS website_pages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  slug VARCHAR(150) NOT NULL UNIQUE,
  title VARCHAR(255) NOT NULL,
  meta_title VARCHAR(255) NULL,
  meta_description TEXT NULL,
  content_json JSON NULL,
  status ENUM('draft','review','published','archived') DEFAULT 'published',
  updated_by BIGINT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS homepage_sections (
  id INT AUTO_INCREMENT PRIMARY KEY,
  section_key VARCHAR(100) NOT NULL UNIQUE,
  title VARCHAR(255) NULL,
  subtitle TEXT NULL,
  content_json JSON NULL,
  is_enabled TINYINT(1) DEFAULT 1,
  sort_order INT DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS founders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  title VARCHAR(150) NULL,
  bio LONGTEXT NULL,
  calling_text LONGTEXT NULL,
  photo_url VARCHAR(500) NULL,
  hero_image_url VARCHAR(500) NULL,
  video_url VARCHAR(500) NULL,
  audio_url VARCHAR(500) NULL,
  quote_text TEXT NULL,
  is_published TINYINT(1) DEFAULT 1,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ministry_values (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(150) NOT NULL,
  description TEXT NULL,
  icon VARCHAR(80) NULL,
  sort_order INT DEFAULT 0,
  is_published TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ministry_timeline (
  id INT AUTO_INCREMENT PRIMARY KEY,
  year_label VARCHAR(50) NOT NULL,
  title VARCHAR(255) NOT NULL,
  description TEXT NULL,
  sort_order INT DEFAULT 0,
  is_published TINYINT(1) DEFAULT 1
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gate_leaders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  gate_type ENUM('national','international') NOT NULL,
  gate_id INT NOT NULL,
  leader_name VARCHAR(150) NOT NULL,
  role_title VARCHAR(150) NULL,
  photo_url VARCHAR(500) NULL,
  bio TEXT NULL,
  sort_order INT DEFAULT 0
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS ministry_activities (
  id INT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  summary TEXT NULL,
  content LONGTEXT NULL,
  icon VARCHAR(80) NULL,
  cover_image_url VARCHAR(500) NULL,
  is_published TINYINT(1) DEFAULT 1,
  sort_order INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS mission_media (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  mission_id BIGINT NOT NULL,
  media_type ENUM('image','video') NOT NULL DEFAULT 'image',
  url VARCHAR(500) NOT NULL,
  caption VARCHAR(255) NULL,
  sort_order INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (mission_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_attendance (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT NOT NULL,
  registration_id BIGINT NULL,
  attended_at DATETIME NULL,
  checkin_method VARCHAR(50) NULL,
  notes VARCHAR(255) NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (event_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_reminders (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  event_id BIGINT NOT NULL,
  user_id BIGINT NULL,
  remind_at DATETIME NOT NULL,
  channel ENUM('email','sms','push','in_app') DEFAULT 'in_app',
  status ENUM('pending','sent','failed') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (event_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS comments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  daily_word_id BIGINT NULL,
  user_id BIGINT NULL,
  parent_id BIGINT NULL,
  name VARCHAR(150) NULL,
  body TEXT NOT NULL,
  status ENUM('pending','approved','rejected') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (daily_word_id),
  INDEX (user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS reactions (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  daily_word_id BIGINT NOT NULL,
  user_id BIGINT NULL,
  reaction_type ENUM('amen','praise_god','blessed','prayer','love') NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_reaction (daily_word_id, user_id, reaction_type)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS bookmarks (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  daily_word_id BIGINT NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uniq_bookmark (user_id, daily_word_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS conversations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  subject VARCHAR(255) NULL,
  type ENUM('direct','support','prayer','partnership') DEFAULT 'support',
  status ENUM('open','closed','archived') DEFAULT 'open',
  created_by BIGINT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS conversation_members (
  conversation_id BIGINT NOT NULL,
  user_id BIGINT NOT NULL,
  role VARCHAR(40) DEFAULT 'member',
  last_read_at DATETIME NULL,
  PRIMARY KEY (conversation_id, user_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT NOT NULL,
  sender_user_id BIGINT NULL,
  body TEXT NOT NULL,
  is_internal_note TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (conversation_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS message_attachments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  message_id BIGINT NOT NULL,
  file_name VARCHAR(255) NOT NULL,
  file_path VARCHAR(500) NOT NULL,
  mime_type VARCHAR(120) NULL,
  file_size BIGINT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS partners (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NULL,
  full_name VARCHAR(150) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(60) NULL,
  country VARCHAR(100) NULL,
  partnership_type VARCHAR(100) NULL,
  status ENUM('pending','active','paused','cancelled') DEFAULT 'pending',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS partnership_commitments (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  partner_id BIGINT NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'UGX',
  frequency ENUM('monthly','quarterly','annual','one_time') DEFAULT 'monthly',
  next_due_date DATE NULL,
  status ENUM('active','paused','completed','cancelled') DEFAULT 'active',
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS donation_campaigns (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT NULL,
  goal_amount DECIMAL(14,2) NULL,
  currency VARCHAR(10) DEFAULT 'UGX',
  start_date DATE NULL,
  end_date DATE NULL,
  is_active TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notification_preferences (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL UNIQUE,
  email_daily_word TINYINT(1) DEFAULT 1,
  email_events TINYINT(1) DEFAULT 1,
  email_donations TINYINT(1) DEFAULT 1,
  push_enabled TINYINT(1) DEFAULT 0,
  sms_enabled TINYINT(1) DEFAULT 0,
  whatsapp_enabled TINYINT(1) DEFAULT 0,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS notification_deliveries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  notification_id BIGINT NULL,
  user_id BIGINT NULL,
  channel ENUM('in_app','email','push','sms','whatsapp') NOT NULL,
  status ENUM('pending','sent','failed') DEFAULT 'pending',
  provider_ref VARCHAR(190) NULL,
  error_message TEXT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS login_attempts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  email VARCHAR(190) NULL,
  ip_address VARCHAR(64) NULL,
  user_agent VARCHAR(255) NULL,
  was_successful TINYINT(1) DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (email),
  INDEX (ip_address)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS email_verifications (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT NOT NULL,
  token VARCHAR(255) NOT NULL,
  expires_at DATETIME NOT NULL,
  verified_at DATETIME NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS application_settings (
  id INT AUTO_INCREMENT PRIMARY KEY,
  `key` VARCHAR(120) NOT NULL UNIQUE,
  `value` TEXT NULL,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS galleries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  slug VARCHAR(255) NOT NULL UNIQUE,
  description TEXT NULL,
  cover_image_url VARCHAR(500) NULL,
  is_published TINYINT(1) DEFAULT 1,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS gallery_items (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  gallery_id BIGINT NOT NULL,
  media_type ENUM('image','video') DEFAULT 'image',
  url VARCHAR(500) NOT NULL,
  caption VARCHAR(255) NULL,
  sort_order INT DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  INDEX (gallery_id)
) ENGINE=InnoDB;


-- ==================== SEED DATA ====================
USE `altar_at_the_gates`;

INSERT IGNORE INTO roles (name,label,description) VALUES
('super_admin','Super Administrator','Full system access'),
('founder','Founder / Ministry Director','Founder level access'),
('executive_director','Executive Director','Executive leadership access'),
('board_member','Board Member','Board level oversight'),
('ministry_admin','Ministry Administrator','General administration'),
('national_gate_coordinator','National Gate Coordinator','National gate content'),
('international_gate_coordinator','International Gate Coordinator','International gate content'),
('events_manager','Events Manager','Events and registrations'),
('missions_manager','Missions Manager','Missions management'),
('daily_word_editor','Daily Word Editor','Daily word publishing'),
('communications_officer','Communications Officer','Messages and communications'),
('prayer_coordinator','Prayer Coordinator','Prayer requests'),
('finance_officer','Finance Officer','Donations and finance'),
('accountant','Accountant','Financial reports'),
('media_manager','Media Manager','Media library'),
('content_editor','Content Editor','Website content'),
('member','Registered Member','Member portal access');

INSERT IGNORE INTO ministry_settings (`key`,`value`) VALUES
('ministry_name','Altar at the Gates Ministries Uganda'),
('tagline','Restoring Godly Altars. Redeeming Gates. Transforming Nations.'),
('email','altaratthegatesministries@gmail.com'),
('phone_primary','+256 787 427 243'),
('phone_secondary','+256 752 205 423'),
('address','P.O. Box 134366, Kampala, Uganda, East Africa'),
('headquarters','Source of the River Nile, Jinja, Uganda');

INSERT INTO hero_slides (title,subtitle,cta_primary_label,cta_primary_link,cta_secondary_label,cta_secondary_link,media_type,media_url,duration_ms,sort_order,is_active)
SELECT * FROM (SELECT
'Restoring Godly Altars. Redeeming Gates. Transforming Nations.' AS title,
'A prayer-driven altar ministry raising intercessors, dismantling evil altars and establishing godly altars across Uganda and the nations.' AS subtitle,
'Join the Prayer Movement' AS cta_primary_label, '/contact' AS cta_primary_link,
'Partner With Us' AS cta_secondary_label, '/partner' AS cta_secondary_link,
'image' AS media_type, '' AS media_url, 7000 AS duration_ms, 1 AS sort_order, 1 AS is_active) x
WHERE NOT EXISTS (SELECT 1 FROM hero_slides);

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Eastern Gate — Source of the River Nile','eastern-gate-source-of-the-nile','Jinja, Uganda','The birthplace of the ministry and headquarters altar. A strategic entry point for East Africa.','Psalm 87:7','"All my springs are in you."','Headquarters altar and prayer center at the Source of the River Nile.', JSON_ARRAY('Biannual prayer conferences in May and November','Headquarters altar maintenance','Intercessor training center'),1,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='eastern-gate-source-of-the-nile');

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Southern Gate — Equator Zero Point, Kayabwe','southern-gate-equator-zero-point','Kayabwe, Uganda','A strategic spiritual gate representing balance and global connectivity.','Psalm 24:1','"The earth is the LORD''s."','Equator gate assignment for prophetic declarations and intercession.', JSON_ARRAY('Regular prayer missions','Prophetic declarations over nations','Spiritual mapping assignments'),2,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='southern-gate-equator-zero-point');

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Western Gate — Rwenzori Mountain Range','western-gate-rwenzori-mountains','Rwenzori, Uganda','The Mountains of the Moon, an ancient high place and territorial stronghold requiring intercession.','Psalm 121:1','"I lift up my eyes to the mountains."','Western gate intercession and mountain prayer expeditions.', JSON_ARRAY('Western Gate Conference','Mountain prayer expeditions','Altar establishment missions'),3,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='western-gate-rwenzori-mountains');

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Northern Gate — Agoro Hills, Lamwo District','northern-gate-agoro-hills','Lamwo District, Uganda','A border gate with South Sudan and a critical entry point for regional intercession.','Isaiah 52:7','"How beautiful upon the mountains."','Northern border gate intercession and mobilization.', JSON_ARRAY('Northern Gate Conference','Border intercession','Regional prayer mobilization'),4,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='northern-gate-agoro-hills');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'South Sudan — Nile Gate','south-sudan-nile-gate','South Sudan','South Sudan','Pr. Jok','Strategic gate covering the Nile corridor, with regular prayer meetings and intercession for the nation.','Isaiah 52:7','"How beautiful upon the mountains."','Nile corridor intercession for South Sudan.','Peace, healing and spiritual restoration.', JSON_ARRAY('Nile corridor intercession','Prayer meetings for national peace','Altar establishment initiatives'),1,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='south-sudan-nile-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'Tanzania — Dar es Salaam Gate','tanzania-dar-es-salaam-gate','Tanzania','Dar es Salaam','Prophetess Pamela','A coastal gate for regional intercession and prayer movements in Tanzania.','Psalm 24:1','"The earth is the LORD''s."','Coastal intercession and regional prayer movements.','Coastal intercession and regional prayer movements.', JSON_ARRAY('Coastal intercession','Regional prayer movements','Leadership partnership'),2,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='tanzania-dar-es-salaam-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'Kenya — Malindi Gate','kenya-malindi-gate','Kenya','Malindi','Pr. Dan Nganga','A maritime gate addressing coastal strongholds through prayer and altar ministry.','Psalm 107:23-24','"They that go down to the sea in ships..."','Maritime gate intercession in Kenya.','Maritime gates and coastal strongholds.', JSON_ARRAY('Maritime gate intercession','Prayer gatherings','Regional partnerships'),3,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='kenya-malindi-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'Ethiopia — Asosa Gate','ethiopia-asosa-gate','Ethiopia','Asosa','Pr. Sozi','An ancient gate region where intercession is raised for spiritual restoration and kingdom establishment.','Isaiah 19:19','"In that day shall there be an altar to the LORD..."','Ancient gate intercession in Ethiopia.','Ancient gates and historical spiritual sites.', JSON_ARRAY('Intercession for ancient gates','Prayer missions','Altar establishment'),4,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='ethiopia-asosa-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'DR Congo — Congo Gate','dr-congo-congo-gate','DR Congo','Democratic Republic of Congo','Pastor Bahat','A territorial gate for intercession and altar restoration in Central Africa.','Psalm 2:8','"Ask of me, and I shall give thee the heathen for thine inheritance..."','Territorial intercession and altar restoration in DR Congo.','Territorial intercession and altar restoration.', JSON_ARRAY('Territorial intercession','Altar restoration','Cross-border prayer coordination'),5,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='dr-congo-congo-gate');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Evangelist Catherine Miriam Atiang','Founder & Vision Bearer','executive','Called by God to restore godly altars and deal with territorial gates.',1,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Evangelist Catherine Miriam Atiang');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Pr. Mulungi Joseph','Signatory / Executive Leadership','executive','Executive leadership member supporting the ministry mandate and governance.',2,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Pr. Mulungi Joseph');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Pr. George Wabeyere','Executive Member','executive','Supporting the vision and mission of the ministry.',3,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Pr. George Wabeyere');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Pr. Andrew Wakabi','Executive Member','executive','Ministry operations and coordination.',4,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Pr. Andrew Wakabi');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Br. Francis Obong','Executive Member','executive','Administrative and support services.',5,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Br. Francis Obong');

INSERT INTO events (title,slug,description,location,start_date,is_featured,is_published,registration_enabled,is_paid,currency,template_key)
SELECT 'Prophetic Prayer Conference','prophetic-prayer-conference','Annual prophetic prayer gathering at the Source of the Nile for worship, teaching, and corporate intercession.','Source of the River Nile, Jinja','2026-05-01',1,1,1,0,'UGX','may'
WHERE NOT EXISTS (SELECT 1 FROM events WHERE slug='prophetic-prayer-conference');

INSERT INTO daily_words (title,scripture_reference,scripture_text,content,author,published_at,status,is_featured)
SELECT 'An Altar to the LORD in the Land','Isaiah 19:19','In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.','God is restoring altars at the gates of nations. When an altar is raised, worship is restored, prayer is established, and God''s presence is welcomed. Today, yield your life as a living altar and pray for your family, community, and nation. Ask the Lord to reveal every place where His altar must be rebuilt.','Evangelist Catherine Tagoboleka',NOW(),'published',1
WHERE NOT EXISTS (SELECT 1 FROM daily_words WHERE title='An Altar to the LORD in the Land');


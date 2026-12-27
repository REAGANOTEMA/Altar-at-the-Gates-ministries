-- 2026_12_25 hosting fix: ensure roles, office accounts, and chatbot/settings tables exist (SAFE/RERUNNABLE)
-- Run on SYSTEM DB (altaratthegate_systems)

CREATE TABLE IF NOT EXISTS IF NOT EXISTS roles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  label VARCHAR(120) NOT NULL,
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS user_roles (
  user_id INT NOT NULL,
  role_id INT NOT NULL,
  created_at DATETIME NULL,
  PRIMARY KEY (user_id, role_id),
  KEY idx_ur_role (role_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS user_password_policy (
  user_id INT PRIMARY KEY,
  must_change_password TINYINT(1) NOT NULL DEFAULT 0,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS login_attempts (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  identifier VARCHAR(190) NULL,
  ip_address VARCHAR(64) NULL,
  attempted_at DATETIME NULL,
  successful TINYINT(1) NOT NULL DEFAULT 0,
  KEY idx_login_identifier_time (identifier, attempted_at),
  KEY idx_login_ip_time (ip_address, attempted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS chatbot_settings (
  id TINYINT PRIMARY KEY,
  enabled TINYINT(1) NOT NULL DEFAULT 1,
  welcome_message VARCHAR(500) NOT NULL,
  instructions TEXT NOT NULL,
  model VARCHAR(80) NOT NULL DEFAULT 'gpt-4o-mini',
  max_message_chars SMALLINT UNSIGNED NOT NULL DEFAULT 2000,
  max_output_tokens SMALLINT UNSIGNED NOT NULL DEFAULT 600,
  visitor_daily_limit SMALLINT UNSIGNED NOT NULL DEFAULT 30,
  global_daily_request_limit INT UNSIGNED NOT NULL DEFAULT 300,
  global_monthly_request_limit INT UNSIGNED NOT NULL DEFAULT 5000,
  global_daily_token_limit BIGINT UNSIGNED NOT NULL DEFAULT 500000,
  global_monthly_token_limit BIGINT UNSIGNED NOT NULL DEFAULT 10000000,
  allow_enquiries TINYINT(1) NOT NULL DEFAULT 1,
  updated_by INT UNSIGNED NULL,
  created_at DATETIME NOT NULL,
  updated_at DATETIME NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT INTO chatbot_settings (id,enabled,welcome_message,instructions,model,max_message_chars,max_output_tokens,visitor_daily_limit,global_daily_request_limit,global_monthly_request_limit,global_daily_token_limit,global_monthly_token_limit,allow_enquiries,created_at,updated_at)
VALUES (1,1,'Peace and welcome. I can help with verified ministry information, events, Daily Word, gates, missions, prayer requests, partnership, and contact details.','Be warm, clear, and honest. Use verified ministry context for ministry facts. Never invent ministry details. If unsure, direct to the Contact page.','gpt-4o-mini',2000,600,30,300,5000,500000,10000000,1,NOW(),NOW())
ON DUPLICATE KEY UPDATE
  enabled=VALUES(enabled),
  welcome_message=VALUES(welcome_message),
  instructions=VALUES(instructions),
  model=VALUES(model),
  updated_at=VALUES(updated_at);

CREATE TABLE IF NOT EXISTS IF NOT EXISTS ai_conversations (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  session_key VARCHAR(128) NOT NULL,
  created_at DATETIME NULL,
  updated_at DATETIME NULL,
  KEY idx_session (session_key)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS ai_messages (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT NOT NULL,
  role VARCHAR(20) NOT NULL,
  message MEDIUMTEXT NOT NULL,
  created_at DATETIME NULL,
  KEY idx_conv (conversation_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS chatbot_usage (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT NULL,
  visitor_hash VARCHAR(128) NULL,
  model VARCHAR(80) NULL,
  status VARCHAR(20) NULL,
  reserved_tokens INT NOT NULL DEFAULT 0,
  input_tokens INT NOT NULL DEFAULT 0,
  output_tokens INT NOT NULL DEFAULT 0,
  response_id VARCHAR(120) NULL,
  created_at DATETIME NULL,
  completed_at DATETIME NULL,
  KEY idx_created (created_at),
  KEY idx_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS chatbot_rate_limits (
  visitor_hash VARCHAR(128) PRIMARY KEY,
  window_started_at DATETIME NULL,
  request_count INT NOT NULL DEFAULT 0,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS chatbot_enquiries (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  conversation_id BIGINT NULL,
  name VARCHAR(160) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(80) NULL,
  message TEXT NOT NULL,
  consent_at DATETIME NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'new',
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS ai_knowledge_base (
  id INT AUTO_INCREMENT PRIMARY KEY,
  category VARCHAR(120) NOT NULL,
  question VARCHAR(500) NOT NULL,
  answer TEXT NOT NULL,
  keywords VARCHAR(500) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NULL,
  updated_at DATETIME NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS IF NOT EXISTS notification_reads (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  notification_id INT NOT NULL,
  user_id INT NOT NULL,
  read_at DATETIME NULL,
  UNIQUE KEY uniq_notification_user (notification_id,user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

INSERT IGNORE INTO roles (name,label,created_at,updated_at) VALUES
('member','Registered Member',NOW(),NOW()),
('super_admin','Super Administrator',NOW(),NOW()),
('ministry_admin','Ministry Administrator',NOW(),NOW()),
('founder','Founder / Vision Bearer',NOW(),NOW()),
('executive_director','Executive Director',NOW(),NOW()),
('board_member','Board Member',NOW(),NOW()),
('board_chair','Chairman, Board of Directors',NOW(),NOW()),
('committee_chair','Executive Committee Chair',NOW(),NOW()),
('assistant_chair','Assistant Chairperson',NOW(),NOW()),
('national_gate_coordinator','National Gate Coordinator',NOW(),NOW()),
('international_gate_coordinator','International Gate Coordinator',NOW(),NOW()),
('events_manager','Events Manager',NOW(),NOW()),
('missions_manager','Missions Manager',NOW(),NOW()),
('daily_word_editor','Daily Word Editor',NOW(),NOW()),
('communications_officer','Communications Officer',NOW(),NOW()),
('prayer_coordinator','Prayer Coordinator',NOW(),NOW()),
('finance_officer','Finance Officer',NOW(),NOW()),
('accountant','Accountant',NOW(),NOW()),
('media_manager','Media Manager',NOW(),NOW()),
('content_editor','Content Editor',NOW(),NOW());

-- Office accounts (default password: AltarOffice@2026!  -- CHANGE AFTER FIRST LOGIN)
-- Password hash (bcrypt) for: AltarOffice@2026!
SET @pw := '$2y$10$ptHCBcFk9eP/vHMuiHvk0uv9H3C56UZ9xm399qNFavh1WLh36oxwG';

INSERT IGNORE INTO users (name,email,phone,country,password_hash,status,created_at,updated_at) VALUES
('Founder / Vision Bearer','founder@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Executive Director Office','executive.director@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Board Chairman Office','board.chair@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Executive Committee Chair','committee.chair@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Ministry Administrator','ministry.admin@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Events Manager','events@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Daily Word Editor','dailyword@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Communications Officer','communications@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Prayer Coordinator','prayer@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Finance Officer','finance@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Missions Manager','missions@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW()),
('Media Manager','media@altaratthegatesministries.org','+256787427243','Uganda',@pw,'active',NOW(),NOW());

-- Assign roles to office accounts
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='founder' WHERE u.email='founder@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='executive_director' WHERE u.email='executive.director@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='board_chair' WHERE u.email='board.chair@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='committee_chair' WHERE u.email='committee.chair@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='ministry_admin' WHERE u.email='ministry.admin@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='events_manager' WHERE u.email='events@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='daily_word_editor' WHERE u.email='dailyword@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='communications_officer' WHERE u.email='communications@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='prayer_coordinator' WHERE u.email='prayer@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='finance_officer' WHERE u.email='finance@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='missions_manager' WHERE u.email='missions@altaratthegatesministries.org';
INSERT IGNORE INTO user_roles (user_id,role_id,created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='media_manager' WHERE u.email='media@altaratthegatesministries.org';

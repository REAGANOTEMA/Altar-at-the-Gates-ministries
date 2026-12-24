-- Altar at the Gates Ministries - System DB safe repair migration
-- Non-destructive: uses INSERT IGNORE / CREATE TABLE IF NOT EXISTS only.
-- Run on: altaratthegate_system

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;

INSERT IGNORE INTO `roles` (`name`, `label`, `created_at`, `updated_at`) VALUES
('super_admin','Super Admin',NOW(),NOW()),
('founder','Founder / Vision Bearer',NOW(),NOW()),
('executive_director','Executive Director',NOW(),NOW()),
('board_member','Board Member',NOW(),NOW()),
('ministry_admin','Ministry Admin',NOW(),NOW()),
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
('content_editor','Content Editor',NOW(),NOW()),
('member','Registered Member',NOW(),NOW());

-- Ensure password_resets table exists (used by forgot-password flow)
CREATE TABLE IF NOT EXISTS `password_resets` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` int(10) UNSIGNED NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_pr_user` (`user_id`),
  KEY `idx_pr_token` (`token`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ensure member_profiles exists
CREATE TABLE IF NOT EXISTS `member_profiles` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` int(10) UNSIGNED NOT NULL,
  `bio` text DEFAULT NULL,
  `ministry_role` varchar(180) DEFAULT NULL,
  `location` varchar(180) DEFAULT NULL,
  `joined_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `user_id` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Ensure audit_logs exists
CREATE TABLE IF NOT EXISTS `audit_logs` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `action` varchar(120) NOT NULL,
  `entity` varchar(120) NOT NULL,
  `entity_id` varchar(120) DEFAULT NULL,
  `meta_json` longtext DEFAULT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_audit_user` (`user_id`),
  KEY `idx_audit_entity` (`entity`,`entity_id`),
  KEY `idx_audit_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;

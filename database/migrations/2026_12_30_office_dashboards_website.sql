-- Additive, rerunnable office-dashboard reconciliation for altarathegate_websites
-- Run in phpMyAdmin with altarathegate_websites selected, or via mysql CLI.
-- Non-destructive: no DROP, TRUNCATE, DELETE, or UPDATE. Existing rows are never overwritten.
-- Ensures the content tables used by the admin/office dashboards exist and that role/department/chair seeds are present.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Announcements (GET/POST/PUT/DELETE /admin/announcements + public /announcements)
CREATE TABLE IF NOT EXISTS `announcements` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `body` longtext NOT NULL,
  `category` varchar(80) DEFAULT 'announcement',
  `link` varchar(500) DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `is_important` tinyint(1) NOT NULL DEFAULT 0,
  `published_at` datetime DEFAULT NULL,
  `created_by` int(10) unsigned DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ann_published` (`is_published`,`published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Media library (GET/POST /admin/media + dashboard media modules)
CREATE TABLE IF NOT EXISTS `media_library` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `file_url` varchar(500) NOT NULL,
  `mime_type` varchar(120) DEFAULT NULL,
  `file_size` bigint(20) unsigned DEFAULT NULL,
  `media_type` enum('image','video','document','audio','other') NOT NULL DEFAULT 'image',
  `alt_text` varchar(255) DEFAULT NULL,
  `category` varchar(120) DEFAULT NULL,
  `uploaded_by` int(10) unsigned DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_media_type_cat` (`media_type`,`category`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Role catalog used by the website database for permission lookups
CREATE TABLE IF NOT EXISTS `roles` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(80) NOT NULL,
  `label` varchar(120) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_role_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `roles` (`name`, `label`, `created_at`, `updated_at`) VALUES
('member', 'Registered Member', NOW(), NOW()),
('super_admin', 'Super Administrator', NOW(), NOW()),
('founder', 'Founder / Vision Bearer', NOW(), NOW()),
('executive_director', 'Executive Director', NOW(), NOW()),
('board_member', 'Board Member', NOW(), NOW()),
('board_chair', 'Chairman, Board of Directors', NOW(), NOW()),
('committee_chair', 'Executive Committee Chair', NOW(), NOW()),
('assistant_chair', 'Assistant Chairperson', NOW(), NOW()),
('ministry_admin', 'Ministry Administrator', NOW(), NOW()),
('national_gate_coordinator', 'National Gate Coordinator', NOW(), NOW()),
('international_gate_coordinator', 'International Gate Coordinator', NOW(), NOW()),
('events_manager', 'Events Manager', NOW(), NOW()),
('missions_manager', 'Missions Manager', NOW(), NOW()),
('daily_word_editor', 'Daily Word Editor', NOW(), NOW()),
('communications_officer', 'Communications Officer', NOW(), NOW()),
('prayer_coordinator', 'Prayer Coordinator', NOW(), NOW()),
('finance_officer', 'Finance Officer', NOW(), NOW()),
('accountant', 'Accountant', NOW(), NOW()),
('media_manager', 'Media Manager', NOW(), NOW()),
('content_editor', 'Content Editor', NOW(), NOW());

-- 4. Departments registry (GET/POST/PUT /admin/departments)
CREATE TABLE IF NOT EXISTS `departments` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `sort_order` smallint(5) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_department_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `departments` (`name`, `slug`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('National Gates', 'national-gates', 10, 1, NOW(), NOW()),
('International Gates', 'international-gates', 20, 1, NOW(), NOW()),
('Events', 'events', 30, 1, NOW(), NOW()),
('Missions', 'missions', 40, 1, NOW(), NOW()),
('Daily Word', 'daily-word', 50, 1, NOW(), NOW()),
('Communications', 'communications', 60, 1, NOW(), NOW()),
('Prayer', 'prayer', 70, 1, NOW(), NOW()),
('Finance', 'finance', 80, 1, NOW(), NOW()),
('Media', 'media', 90, 1, NOW(), NOW()),
('Content', 'content', 100, 1, NOW(), NOW());

-- 5. Chair offices (GET /admin/office)
CREATE TABLE IF NOT EXISTS `chairs` (
  `id` int(10) unsigned NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `role_name` varchar(80) NOT NULL,
  `sort_order` smallint(5) unsigned NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_chair_role` (`role_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `chairs` (`name`, `role_name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
('Chairman, Board of Directors', 'board_chair', 10, 1, NOW(), NOW()),
('Executive Committee Chair', 'committee_chair', 20, 1, NOW(), NOW()),
('Assistant Chairperson', 'assistant_chair', 30, 1, NOW(), NOW());

SET FOREIGN_KEY_CHECKS = 1;

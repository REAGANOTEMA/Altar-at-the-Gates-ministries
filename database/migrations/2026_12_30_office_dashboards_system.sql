-- Additive, rerunnable office-dashboard seed reconciliation for altarathegate_systems
-- Run in phpMyAdmin with altarathegate_systems selected, or via mysql CLI.
-- Non-destructive: no DROP, TRUNCATE, DELETE, or UPDATE. Existing rows are never overwritten.
-- Missing dashboard infrastructure is created and missing role/department/chair seed rows are added.

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- 1. Dashboard role catalog (resolved by AuthController / AdminUserController / OfficeController)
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
('super_admin', 'Super Administrator', NOW(), NOW()),
('founder', 'Founder / Vision Bearer', NOW(), NOW()),
('executive_director', 'Executive Director', NOW(), NOW()),
('board_member', 'Board Member', NOW(), NOW()),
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
('content_editor', 'Content Editor', NOW(), NOW()),
('member', 'Registered Member', NOW(), NOW()),
('board_chair', 'Chairman, Board of Directors', NOW(), NOW()),
('committee_chair', 'Executive Committee Chair', NOW(), NOW()),
('assistant_chair', 'Assistant Chairperson', NOW(), NOW());

-- 2. Departments registry (OfficeController::DEPARTMENT_MODULES + /admin/departments)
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

-- 3. Chair offices (OfficeController::chairs + /admin/office)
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

-- Additive role, chair, department, login, notification, account, and donation setup migration.
-- Safe and rerunnable: uses IF NOT EXISTS, INSERT IGNORE, and ON DUPLICATE KEY updates.
-- Apply to the system/authentication database only. No account passwords or payment credentials are created.

CREATE TABLE IF NOT EXISTS `roles` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(80) NOT NULL,
  `label` varchar(120) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_role_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `roles` (`name`,`label`,`created_at`,`updated_at`) VALUES
('member','Registered Member',NOW(),NOW()),
('super_admin','Super Administrator',NOW(),NOW()),
('founder','Founder / Vision Bearer',NOW(),NOW()),
('executive_director','Executive Director',NOW(),NOW()),
('board_member','Board Member',NOW(),NOW()),
('board_chair','Chairman, Board of Directors',NOW(),NOW()),
('committee_chair','Executive Committee Chair',NOW(),NOW()),
('assistant_chair','Assistant Chairperson',NOW(),NOW()),
('ministry_admin','Ministry Administrator',NOW(),NOW()),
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

UPDATE `roles` SET `label`='Chairman, Board of Directors',`updated_at`=NOW() WHERE `name`='board_chair';
UPDATE `roles` SET `label`='Executive Committee Chair',`updated_at`=NOW() WHERE `name`='committee_chair';
UPDATE `roles` SET `label`='Registered Member',`updated_at`=NOW() WHERE `name`='member';
UPDATE `roles` SET `label`='Super Administrator',`updated_at`=NOW() WHERE `name`='super_admin';
UPDATE `roles` SET `label`='Founder / Vision Bearer',`updated_at`=NOW() WHERE `name`='founder';
UPDATE `roles` SET `label`='Executive Director',`updated_at`=NOW() WHERE `name`='executive_director';
UPDATE `roles` SET `label`='Board Member',`updated_at`=NOW() WHERE `name`='board_member';
UPDATE `roles` SET `label`='Assistant Chairperson',`updated_at`=NOW() WHERE `name`='assistant_chair';
UPDATE `roles` SET `label`='Ministry Administrator',`updated_at`=NOW() WHERE `name`='ministry_admin';
UPDATE `roles` SET `label`='National Gate Coordinator',`updated_at`=NOW() WHERE `name`='national_gate_coordinator';
UPDATE `roles` SET `label`='International Gate Coordinator',`updated_at`=NOW() WHERE `name`='international_gate_coordinator';
UPDATE `roles` SET `label`='Events Manager',`updated_at`=NOW() WHERE `name`='events_manager';
UPDATE `roles` SET `label`='Missions Manager',`updated_at`=NOW() WHERE `name`='missions_manager';
UPDATE `roles` SET `label`='Daily Word Editor',`updated_at`=NOW() WHERE `name`='daily_word_editor';
UPDATE `roles` SET `label`='Communications Officer',`updated_at`=NOW() WHERE `name`='communications_officer';
UPDATE `roles` SET `label`='Prayer Coordinator',`updated_at`=NOW() WHERE `name`='prayer_coordinator';
UPDATE `roles` SET `label`='Finance Officer',`updated_at`=NOW() WHERE `name`='finance_officer';
UPDATE `roles` SET `label`='Accountant',`updated_at`=NOW() WHERE `name`='accountant';
UPDATE `roles` SET `label`='Media Manager',`updated_at`=NOW() WHERE `name`='media_manager';
UPDATE `roles` SET `label`='Content Editor',`updated_at`=NOW() WHERE `name`='content_editor';

CREATE TABLE IF NOT EXISTS `chairs` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `role_name` varchar(80) NOT NULL,
  `sort_order` smallint UNSIGNED NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_chair_role` (`role_name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `chairs` (`name`,`role_name`,`sort_order`,`is_active`,`created_at`,`updated_at`) VALUES
('Chairman, Board of Directors','board_chair',10,1,NOW(),NOW()),
('Executive Committee Chair','committee_chair',20,1,NOW(),NOW()),
('Assistant Chairperson','assistant_chair',30,1,NOW(),NOW());
UPDATE `chairs` SET `name`='Chairman, Board of Directors',`updated_at`=NOW() WHERE `role_name`='board_chair';
UPDATE `chairs` SET `name`='Executive Committee Chair',`updated_at`=NOW() WHERE `role_name`='committee_chair';
UPDATE `chairs` SET `name`='Assistant Chairperson',`updated_at`=NOW() WHERE `role_name`='assistant_chair';

CREATE TABLE IF NOT EXISTS `departments` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `sort_order` smallint UNSIGNED NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_department_slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `departments` (`name`,`slug`,`sort_order`,`is_active`,`created_at`,`updated_at`) VALUES
('National Gates','national-gates',10,1,NOW(),NOW()),
('International Gates','international-gates',20,1,NOW(),NOW()),
('Events','events',30,1,NOW(),NOW()),
('Missions','missions',40,1,NOW(),NOW()),
('Daily Word','daily-word',50,1,NOW(),NOW()),
('Communications','communications',60,1,NOW(),NOW()),
('Prayer','prayer',70,1,NOW(),NOW()),
('Finance','finance',80,1,NOW(),NOW()),
('Media','media',90,1,NOW(),NOW()),
('Content','content',100,1,NOW(),NOW());

CREATE TABLE IF NOT EXISTS `permissions` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `name` varchar(120) NOT NULL,
  `label` varchar(180) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_permission_name` (`name`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `permissions` (`name`,`label`,`created_at`) VALUES
('manage_users','Manage users',NOW()),
('manage_content','Manage content',NOW()),
('manage_events','Manage events',NOW()),
('manage_daily_words','Manage daily words',NOW()),
('manage_media','Manage media',NOW()),
('manage_communications','Manage communications',NOW()),
('view_donations','View donations',NOW()),
('manage_settings','Manage settings',NOW()),
('view_reports','View reports',NOW());

CREATE TABLE IF NOT EXISTS `role_permissions` (
  `role_id` int(10) UNSIGNED NOT NULL,
  `permission_id` int(10) UNSIGNED NOT NULL,
  PRIMARY KEY (`role_id`,`permission_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name IN ('board_member','board_chair','committee_chair','assistant_chair')
AND p.name IN ('manage_events','manage_content','view_reports');

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name='events_manager' AND p.name='manage_events';

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name='daily_word_editor' AND p.name='manage_daily_words';

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name IN ('communications_officer','prayer_coordinator') AND p.name='manage_communications';

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name IN ('finance_officer','accountant') AND p.name='view_donations';

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name='media_manager' AND p.name='manage_media';

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name='content_editor' AND p.name IN ('manage_content','manage_media','manage_events','manage_daily_words');

INSERT IGNORE INTO `role_permissions` (`role_id`,`permission_id`)
SELECT r.id,p.id FROM `roles` r JOIN `permissions` p
WHERE r.name IN ('national_gate_coordinator','international_gate_coordinator','missions_manager')
AND p.name='view_reports';

CREATE TABLE IF NOT EXISTS `login_attempts` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `identifier` varchar(190) NOT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `attempted_at` datetime NOT NULL,
  `successful` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`id`),
  KEY `idx_login_identifier_time` (`identifier`,`attempted_at`),
  KEY `idx_login_ip_time` (`ip_address`,`attempted_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `role_name` varchar(80) DEFAULT NULL,
  `type` varchar(80) NOT NULL,
  `title` varchar(255) NOT NULL,
  `body` text DEFAULT NULL,
  `link` varchar(500) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  `read_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_notif_user_read` (`user_id`,`is_read`),
  KEY `idx_notif_role` (`role_name`),
  KEY `idx_notif_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `notification_reads` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `notification_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `read_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_notification_user` (`notification_id`,`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `user_password_policy` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `must_change_password` tinyint(1) NOT NULL DEFAULT 0,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `donations` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `donor_name` varchar(180) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(60) DEFAULT NULL,
  `country` varchar(120) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'UGX',
  `purpose` varchar(255) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `is_monthly` tinyint(1) NOT NULL DEFAULT 0,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT 0,
  `consent` tinyint(1) NOT NULL DEFAULT 0,
  `status` varchar(40) NOT NULL DEFAULT 'pending',
  `merchant_reference` varchar(120) DEFAULT NULL,
  `order_tracking_id` varchar(120) DEFAULT NULL,
  `ipn_id` varchar(120) DEFAULT NULL,
  `payment_method` varchar(80) DEFAULT NULL,
  `response_note` text DEFAULT NULL,
  `responded_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_don_status` (`status`),
  KEY `idx_don_ref` (`merchant_reference`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `donation_receipts` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `donation_id` bigint(20) UNSIGNED NOT NULL,
  `receipt_number` varchar(80) NOT NULL,
  `issued_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_receipt_donation` (`donation_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_transactions` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `donation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `merchant_reference` varchar(120) DEFAULT NULL,
  `order_tracking_id` varchar(120) DEFAULT NULL,
  `status` varchar(40) DEFAULT NULL,
  `amount` decimal(12,2) DEFAULT NULL,
  `currency` varchar(10) DEFAULT NULL,
  `provider` varchar(40) DEFAULT NULL,
  `payment_method` varchar(80) DEFAULT NULL,
  `raw_request` longtext DEFAULT NULL,
  `raw_response` longtext DEFAULT NULL,
  `raw_status_response` longtext DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `payment_webhooks` (
  `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT,
  `provider` varchar(40) DEFAULT NULL,
  `order_tracking_id` varchar(120) DEFAULT NULL,
  `merchant_reference` varchar(120) DEFAULT NULL,
  `notification_type` varchar(80) DEFAULT NULL,
  `payload` longtext DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Add and preserve the backend-compatible payment and giving fields on existing tables.
ALTER TABLE `donations`
  ADD COLUMN IF NOT EXISTS `country` varchar(120) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `ipn_id` varchar(120) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `payment_method` varchar(80) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `response_note` text DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `responded_at` datetime DEFAULT NULL;

ALTER TABLE `payment_transactions`
  ADD COLUMN IF NOT EXISTS `donation_id` bigint(20) UNSIGNED DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `merchant_reference` varchar(120) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `order_tracking_id` varchar(120) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `status` varchar(40) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `amount` decimal(12,2) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `currency` varchar(10) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `provider` varchar(40) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `payment_method` varchar(80) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `raw_request` longtext DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `raw_response` longtext DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `raw_status_response` longtext DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `created_at` datetime DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `updated_at` datetime DEFAULT NULL;

ALTER TABLE `payment_webhooks`
  ADD COLUMN IF NOT EXISTS `provider` varchar(40) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `order_tracking_id` varchar(120) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `merchant_reference` varchar(120) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `notification_type` varchar(80) DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `payload` longtext DEFAULT NULL,
  ADD COLUMN IF NOT EXISTS `created_at` datetime DEFAULT NULL;

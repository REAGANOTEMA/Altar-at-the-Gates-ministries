-- Altar at the Gates Ministries - Website DB safe repair migration
-- Non-destructive: uses INSERT IGNORE / CREATE TABLE IF NOT EXISTS only.
-- Run on: altaratthegate_website

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;

CREATE TABLE IF NOT EXISTS `ministry_settings` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `setting_key` varchar(120) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `setting_key` (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT IGNORE INTO `ministry_settings` (`setting_key`, `setting_value`, `updated_at`, `created_at`) VALUES
('ministry_name', 'Altar at the Gates Ministries Uganda', NOW(), NOW()),
('tagline', 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.', NOW(), NOW()),
('email', 'info@altaratthegatesministries.org', NOW(), NOW()),
('phone_primary', '+256 787 427 243', NOW(), NOW()),
('phone_secondary', '+256 752 205 423', NOW(), NOW()),
('address', 'P.O. Box 134366, Kampala, Uganda, East Africa', NOW(), NOW()),
('headquarters', 'Source of the River Nile, Jinja, Uganda', NOW(), NOW()),
('youtube_url', 'https://www.youtube.com/@AltarAttheGatesMinistries', NOW(), NOW()),
('facebook_url', '', NOW(), NOW()),
('instagram_url', '', NOW(), NOW()),
('x_url', '', NOW(), NOW()),
('verse_ref', 'Isaiah 19:19', NOW(), NOW()),
('verse_text', 'In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.', NOW(), NOW());

CREATE TABLE IF NOT EXISTS `newsletter_subscribers` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `email` varchar(180) NOT NULL,
  `name` varchar(180) DEFAULT NULL,
  `status` enum('active','unsubscribed') NOT NULL DEFAULT 'active',
  `source` varchar(80) DEFAULT 'website',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `email` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

COMMIT;

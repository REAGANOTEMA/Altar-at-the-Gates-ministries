-- Additive website event migration.
-- Safe and rerunnable: creates the event table only if absent and upserts the 2027 conference.
-- Apply to the website/public content database only.

CREATE TABLE IF NOT EXISTS `events` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` longtext DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `banner_url` varchar(500) DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `registration_enabled` tinyint(1) NOT NULL DEFAULT 1,
  `is_paid` tinyint(1) NOT NULL DEFAULT 0,
  `price` decimal(12,2) DEFAULT NULL,
  `currency` varchar(10) DEFAULT 'UGX',
  `capacity` int(10) UNSIGNED DEFAULT NULL,
  `template_key` varchar(80) DEFAULT NULL,
  `created_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `slug` (`slug`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `events`
  (`title`,`slug`,`description`,`location`,`start_date`,`end_date`,`is_featured`,`is_published`,`registration_enabled`,`is_paid`,`currency`,`template_key`,`created_at`,`updated_at`)
VALUES
  ('May 2027 Prayer Conference','may-2027-prayer-conference','A featured prayer conference at the Source of the River Nile in Jinja, gathering intercessors for altar establishment and prayer movements from 3rd to 8th May 2027.','Source of River Nile, Jinja','2027-05-03','2027-05-08',1,1,1,0,'UGX','may-2027',NOW(),NOW())
ON DUPLICATE KEY UPDATE
  `title`=VALUES(`title`),
  `description`=VALUES(`description`),
  `location`=VALUES(`location`),
  `start_date`=VALUES(`start_date`),
  `end_date`=VALUES(`end_date`),
  `is_featured`=VALUES(`is_featured`),
  `is_published`=VALUES(`is_published`),
  `registration_enabled`=VALUES(`registration_enabled`),
  `is_paid`=VALUES(`is_paid`),
  `currency`=VALUES(`currency`),
  `template_key`=VALUES(`template_key`),
  `updated_at`=NOW();

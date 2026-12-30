-- Additive, rerunnable migration for altaratthegate_systems
-- Adds persisted response notes for contact inquiries and prayer requests so
-- ministry staff can record the reply they sent or intend to send.
--
-- Backup first: export the system database (e.g. altaratthegate_systems) from
-- phpMyAdmin or with mysqldump before importing this file.
-- Non-destructive: only adds nullable columns; no existing records are updated,
-- deleted, or overwritten. Safe to run more than once.

SET NAMES utf8mb4;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'contact_inquiries' AND COLUMN_NAME = 'response_note');
SET @q = IF(@s = 0, 'ALTER TABLE `contact_inquiries` ADD COLUMN `response_note` text DEFAULT NULL', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'prayer_requests' AND COLUMN_NAME = 'response_note');
SET @q = IF(@s = 0, 'ALTER TABLE `prayer_requests` ADD COLUMN `response_note` text DEFAULT NULL', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

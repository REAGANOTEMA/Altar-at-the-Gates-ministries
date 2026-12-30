-- Additive, rerunnable migration for altarathegate_website
-- Adds cinematic hero slide framing controls (focal point and overlay strength)
-- so administrators can manage image/video slides from the dashboard without
-- editing source code.
--
-- Backup first: export the website database (e.g. altarathegate_website) from
-- phpMyAdmin or with mysqldump before importing this file.
-- Non-destructive: only adds columns with defaults; existing slides keep
-- working and existing records are not modified or deleted. Safe to rerun.

SET NAMES utf8mb4;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_slides' AND COLUMN_NAME = 'focal_point');
SET @q = IF(@s = 0, 'ALTER TABLE `hero_slides` ADD COLUMN `focal_point` varchar(20) NOT NULL DEFAULT ''center'' AFTER `fallback_image_url`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'hero_slides' AND COLUMN_NAME = 'overlay_strength');
SET @q = IF(@s = 0, 'ALTER TABLE `hero_slides` ADD COLUMN `overlay_strength` varchar(20) NOT NULL DEFAULT ''balanced'' AFTER `focal_point`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

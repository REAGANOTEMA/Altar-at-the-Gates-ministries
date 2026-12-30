-- Additive, rerunnable migration for altarathegate_systems
-- Adds the channel discriminator and indexes for direct member <-> leader messaging.
-- Existing internal team conversations automatically receive channel='team' from
-- the column default, so they remain in the Team Messages tab and never mix with
-- member conversations (channel='member').
--
-- Backup first: export the system database (e.g. altarathegate_systems) from
-- phpMyAdmin or with mysqldump before importing this file.
-- Non-destructive: creates missing tables with IF NOT EXISTS and only adds a
-- column/index when it is absent. No existing records are deleted, truncated or
-- overwritten. Safe to run more than once.

SET NAMES utf8mb4;

-- 1. Core messaging tables for minimal or upgraded installations.
CREATE TABLE IF NOT EXISTS `conversations` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `subject` varchar(255) DEFAULT NULL,
  `type` enum('direct','support','prayer','admin') NOT NULL DEFAULT 'direct',
  `channel` varchar(20) NOT NULL DEFAULT 'team',
  `created_by` int(10) unsigned DEFAULT NULL,
  `status` enum('open','closed') NOT NULL DEFAULT 'open',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_conversations_channel_updated` (`channel`,`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `conversation_participants` (
  `conversation_id` bigint(20) unsigned NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `last_read_at` datetime DEFAULT NULL,
  `last_read_message_id` bigint(20) unsigned DEFAULT NULL,
  PRIMARY KEY (`conversation_id`,`user_id`),
  KEY `fk_cp_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `messages` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `conversation_id` bigint(20) unsigned NOT NULL,
  `sender_user_id` int(10) unsigned DEFAULT NULL,
  `body` text NOT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_msg_conv` (`conversation_id`,`created_at`),
  KEY `idx_messages_sender` (`conversation_id`,`sender_user_id`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Add channel to existing conversations tables (existing rows default to 'team').
SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conversations' AND COLUMN_NAME = 'channel');
SET @q = IF(@s = 0, 'ALTER TABLE `conversations` ADD COLUMN `channel` varchar(20) NOT NULL DEFAULT ''team'' AFTER `type`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

-- 2b. Message-id read marker for accurate unread counts even within the same second.
SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conversation_participants' AND COLUMN_NAME = 'last_read_message_id');
SET @q = IF(@s = 0, 'ALTER TABLE `conversation_participants` ADD COLUMN `last_read_message_id` bigint(20) unsigned DEFAULT NULL AFTER `last_read_at`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

-- 3. Indexes for channel-filtered conversation lists and unread lookups.
SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'conversations' AND INDEX_NAME = 'idx_conversations_channel_updated');
SET @q = IF(@s = 0, 'ALTER TABLE `conversations` ADD KEY `idx_conversations_channel_updated` (`channel`,`updated_at`)', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND INDEX_NAME = 'idx_messages_sender');
SET @q = IF(@s = 0, 'ALTER TABLE `messages` ADD KEY `idx_messages_sender` (`conversation_id`,`sender_user_id`,`created_at`)', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

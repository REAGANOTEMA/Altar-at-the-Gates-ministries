-- Additive, rerunnable migration for altarathegate_systems
-- Adds: member-to-member messaging extensions (edit/delete/forward/reply,
-- attachments metadata, blocks, reports, typing state), temporary 24-hour
-- Bible verses with reactions/comments/views/reports, and live call metadata
-- plus signaling state.
--
-- IMPORTANT: NO call audio/video is stored anywhere. call_sessions holds only
-- identifiers, type, timestamps and status. call_signals holds only short-lived
-- SDP/ICE signaling messages that are deleted when the call ends or expires.
-- temporary_verses rows are hard-deleted after exactly 24 hours by application
-- queries and backend/bin/cleanup_expired.php (run via cron).
--
-- Backup first: export the system database (e.g. altarathegate_systems) from
-- phpMyAdmin or with mysqldump before importing this file.
-- Non-destructive: creates missing tables with IF NOT EXISTS and only adds a
-- column/index when absent. No existing records are deleted, truncated or
-- overwritten. Safe to run more than once.

SET NAMES utf8mb4;

-- 1. Messaging extensions on existing messages table.
SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'edited_at');
SET @q = IF(@s = 0, 'ALTER TABLE `messages` ADD COLUMN `edited_at` datetime DEFAULT NULL AFTER `created_at`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'deleted_at');
SET @q = IF(@s = 0, 'ALTER TABLE `messages` ADD COLUMN `deleted_at` datetime DEFAULT NULL AFTER `edited_at`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'deleted_by');
SET @q = IF(@s = 0, 'ALTER TABLE `messages` ADD COLUMN `deleted_by` int(10) unsigned DEFAULT NULL AFTER `deleted_at`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'forwarded_from_id');
SET @q = IF(@s = 0, 'ALTER TABLE `messages` ADD COLUMN `forwarded_from_id` bigint(20) unsigned DEFAULT NULL AFTER `deleted_by`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND COLUMN_NAME = 'reply_to_id');
SET @q = IF(@s = 0, 'ALTER TABLE `messages` ADD COLUMN `reply_to_id` bigint(20) unsigned DEFAULT NULL AFTER `forwarded_from_id`', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

SET @s = (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'messages' AND INDEX_NAME = 'idx_messages_conv_active');
SET @q = IF(@s = 0, 'ALTER TABLE `messages` ADD KEY `idx_messages_conv_active` (`conversation_id`,`deleted_at`,`id`)', 'DO 0');
PREPARE st FROM @q; EXECUTE st; DEALLOCATE PREPARE st;

-- 2. Member blocks (either side blocks direct messages/community visibility).
CREATE TABLE IF NOT EXISTS `member_blocks` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `blocker_id` int(10) unsigned NOT NULL,
  `blocked_id` int(10) unsigned NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_member_block` (`blocker_id`,`blocked_id`),
  KEY `idx_member_block_blocked` (`blocked_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Private message attachment metadata. Files live outside the public web root
-- (backend/storage/private/messages) and are streamed only to conversation participants.
CREATE TABLE IF NOT EXISTS `message_attachments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `message_id` bigint(20) unsigned NOT NULL,
  `conversation_id` bigint(20) unsigned NOT NULL,
  `uploader_id` int(10) unsigned NOT NULL,
  `original_name` varchar(255) NOT NULL,
  `stored_name` varchar(255) NOT NULL,
  `mime_type` varchar(120) NOT NULL,
  `size_bytes` int(10) unsigned NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_msg_att_message` (`message_id`),
  KEY `idx_msg_att_conversation` (`conversation_id`),
  KEY `idx_msg_att_uploader` (`uploader_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Message reports for moderation (messages are not hard-deleted by reports).
CREATE TABLE IF NOT EXISTS `message_reports` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `message_id` bigint(20) unsigned NOT NULL,
  `conversation_id` bigint(20) unsigned NOT NULL,
  `reporter_id` int(10) unsigned NOT NULL,
  `reason` varchar(80) NOT NULL DEFAULT 'inappropriate',
  `details` varchar(1000) DEFAULT NULL,
  `status` enum('open','reviewed','dismissed') NOT NULL DEFAULT 'open',
  `created_at` datetime NOT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `reviewed_by` int(10) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_msg_report_status` (`status`,`created_at`),
  KEY `idx_msg_report_message` (`message_id`),
  KEY `idx_msg_report_reporter` (`reporter_id`,`message_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Short-lived typing indicator state (cleared by age in queries, never a message log).
CREATE TABLE IF NOT EXISTS `conversation_typing` (
  `conversation_id` bigint(20) unsigned NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `updated_at` datetime NOT NULL,
  PRIMARY KEY (`conversation_id`,`user_id`),
  KEY `idx_typing_updated` (`updated_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Temporary 24-hour Bible verse / daily encouragement posts.
-- expires_at is always computed server-side as created_at + 24 hours.
-- Rows are permanently deleted (with reactions/comments/views/reports and related
-- notifications) once expires_at passes, on every read query if cleanup has not yet run.
CREATE TABLE IF NOT EXISTS `temporary_verses` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `user_id` int(10) unsigned NOT NULL,
  `scripture_reference` varchar(120) NOT NULL,
  `scripture_text` text NOT NULL,
  `message` varchar(1000) DEFAULT NULL,
  `background_style` varchar(24) NOT NULL DEFAULT 'midnight',
  `created_at` datetime NOT NULL,
  `expires_at` datetime NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `deleted_by` int(10) unsigned DEFAULT NULL,
  `removed_reason` varchar(255) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_temp_verse_active` (`expires_at`,`deleted_at`,`created_at`),
  KEY `idx_temp_verse_user` (`user_id`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Reactions on temporary verses (one reaction per user per verse; changing = UPDATE).
CREATE TABLE IF NOT EXISTS `temporary_verse_reactions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `verse_id` bigint(20) unsigned NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `reaction_type` varchar(24) NOT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_temp_verse_reaction` (`verse_id`,`user_id`),
  KEY `idx_temp_reaction_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Comments and one-level replies on temporary verses.
CREATE TABLE IF NOT EXISTS `temporary_verse_comments` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `verse_id` bigint(20) unsigned NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `parent_id` bigint(20) unsigned DEFAULT NULL,
  `body` varchar(1000) NOT NULL,
  `created_at` datetime NOT NULL,
  `deleted_at` datetime DEFAULT NULL,
  `deleted_by` int(10) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_temp_comment_verse` (`verse_id`,`deleted_at`,`created_at`),
  KEY `idx_temp_comment_user` (`user_id`),
  KEY `idx_temp_comment_parent` (`parent_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Unique viewers per temporary verse.
CREATE TABLE IF NOT EXISTS `temporary_verse_views` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `verse_id` bigint(20) unsigned NOT NULL,
  `user_id` int(10) unsigned NOT NULL,
  `viewed_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_temp_verse_view` (`verse_id`,`user_id`),
  KEY `idx_temp_view_user` (`user_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Reports on temporary verses (moderation).
CREATE TABLE IF NOT EXISTS `temporary_verse_reports` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `verse_id` bigint(20) unsigned NOT NULL,
  `reporter_id` int(10) unsigned NOT NULL,
  `reason` varchar(80) NOT NULL DEFAULT 'inappropriate',
  `details` varchar(1000) DEFAULT NULL,
  `status` enum('open','reviewed','dismissed') NOT NULL DEFAULT 'open',
  `created_at` datetime NOT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `reviewed_by` int(10) unsigned DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_temp_report_status` (`status`,`created_at`),
  KEY `idx_temp_report_verse` (`verse_id`),
  KEY `idx_temp_report_reporter` (`reporter_id`,`verse_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Live call metadata ONLY (no audio/video/recording/frame fields).
CREATE TABLE IF NOT EXISTS `call_sessions` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `caller_id` int(10) unsigned NOT NULL,
  `recipient_id` int(10) unsigned NOT NULL,
  `call_type` enum('audio','video') NOT NULL DEFAULT 'audio',
  `status` enum('ringing','accepted','rejected','missed','ended','busy','cancelled','failed') NOT NULL DEFAULT 'ringing',
  `created_at` datetime NOT NULL,
  `accepted_at` datetime DEFAULT NULL,
  `ended_at` datetime DEFAULT NULL,
  `end_reason` varchar(60) DEFAULT NULL,
  `caller_seen_at` datetime DEFAULT NULL,
  `recipient_seen_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_call_caller` (`caller_id`,`status`,`created_at`),
  KEY `idx_call_recipient` (`recipient_id`,`status`,`created_at`),
  KEY `idx_call_status_created` (`status`,`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Short-lived WebRTC signaling state (SDP offers/answers and ICE candidates only).
-- No media passes through or is stored by this table. Signals are purged when a call ends.
CREATE TABLE IF NOT EXISTS `call_signals` (
  `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
  `call_id` bigint(20) unsigned NOT NULL,
  `sender_id` int(10) unsigned NOT NULL,
  `recipient_id` int(10) unsigned NOT NULL,
  `signal_type` varchar(16) NOT NULL,
  `payload` mediumtext NOT NULL,
  `created_at` datetime NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_call_signal_poll` (`call_id`,`recipient_id`,`id`),
  KEY `idx_call_signal_created` (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

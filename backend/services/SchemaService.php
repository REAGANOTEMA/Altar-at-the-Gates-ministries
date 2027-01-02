<?php
declare(strict_types=1);

/**
 * Idempotent runtime schema reconciliation so additive features keep working
 * when a deployment has not had database/migrations applied manually yet.
 * Only creates missing tables/columns/indexes; never drops or rewrites data.
 */
final class SchemaService {
    private static array $ensured = [];

    public static function ensureSystem(PDO $pdo): bool {
        $key = 'system:' . spl_object_hash($pdo);
        if (isset(self::$ensured[$key])) return self::$ensured[$key];
        self::$ensured[$key] = true;
        try {
            self::applySystem($pdo);
        } catch (Throwable $e) {
            self::$ensured[$key] = false;
            app_log('schema_auto_update_failed', ['db' => 'system', 'error' => $e->getMessage()]);
        }
        return self::$ensured[$key];
    }

    public static function ensureWebsite(PDO $pdo): bool {
        $key = 'website:' . spl_object_hash($pdo);
        if (isset(self::$ensured[$key])) return self::$ensured[$key];
        self::$ensured[$key] = true;
        try {
            self::applyWebsite($pdo);
        } catch (Throwable $e) {
            self::$ensured[$key] = false;
            app_log('schema_auto_update_failed', ['db' => 'website', 'error' => $e->getMessage()]);
        }
        return self::$ensured[$key];
    }

    private static function tableExists(PDO $pdo, string $table): bool {
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=?');
        $stmt->execute([$table]);
        return (int)$stmt->fetchColumn() > 0;
    }

    private static function columnExists(PDO $pdo, string $table, string $column): bool {
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND COLUMN_NAME=?');
        $stmt->execute([$table, $column]);
        return (int)$stmt->fetchColumn() > 0;
    }

    private static function indexExists(PDO $pdo, string $table, string $index): bool {
        $stmt = $pdo->prepare('SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME=? AND INDEX_NAME=?');
        $stmt->execute([$table, $index]);
        return (int)$stmt->fetchColumn() > 0;
    }

    private static function addColumn(PDO $pdo, string $table, string $column, string $definition): void {
        if (!self::columnExists($pdo, $table, $column)) {
            $pdo->exec("ALTER TABLE `$table` ADD COLUMN `$column` $definition");
        }
    }

    private static function addIndex(PDO $pdo, string $table, string $index, string $definition): void {
        if (!self::indexExists($pdo, $table, $index)) {
            $pdo->exec("ALTER TABLE `$table` ADD KEY `$index` ($definition)");
        }
    }

    private static function createTable(PDO $pdo, string $table, string $ddl): void {
        if (!self::tableExists($pdo, $table)) {
            $pdo->exec($ddl);
        }
    }

    private static function schemaIsCurrent(PDO $pdo, array $requiredTables, array $requiredColumns, array $requiredIndexes): bool {
        $existingTables = array_flip($pdo->query('SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_SCHEMA=DATABASE()')->fetchAll(PDO::FETCH_COLUMN) ?: []);
        foreach ($requiredTables as $table) {
            if (!isset($existingTables[$table])) return false;
        }
        $columnTables = [];
        $columnsNeeded = [];
        foreach ($requiredColumns as [$table, $column]) {
            if (!isset($existingTables[$table])) continue;
            $columnTables[$table] = true;
            $columnsNeeded[] = $table . '.' . $column;
        }
        if ($columnsNeeded) {
            $tables = array_keys($columnTables);
            $ph = implode(',', array_fill(0, count($tables), '?'));
            $stmt = $pdo->prepare("SELECT CONCAT(TABLE_NAME,'.',COLUMN_NAME) FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ($ph)");
            $stmt->execute($tables);
            $found = array_flip($stmt->fetchAll(PDO::FETCH_COLUMN) ?: []);
            foreach ($columnsNeeded as $column) {
                if (!isset($found[$column])) return false;
            }
        }
        if ($requiredIndexes) {
            $indexTables = [];
            foreach ($requiredIndexes as [$table]) $indexTables[$table] = true;
            $tables = array_keys($indexTables);
            $ph = implode(',', array_fill(0, count($tables), '?'));
            $stmt = $pdo->prepare("SELECT CONCAT(TABLE_NAME,'.',INDEX_NAME) FROM INFORMATION_SCHEMA.STATISTICS WHERE TABLE_SCHEMA=DATABASE() AND TABLE_NAME IN ($ph)");
            $stmt->execute($tables);
            $found = array_flip($stmt->fetchAll(PDO::FETCH_COLUMN) ?: []);
            foreach ($requiredIndexes as [$table, $index]) {
                if (!isset($found[$table . '.' . $index])) return false;
            }
        }
        return true;
    }

    private static function applySystem(PDO $pdo): void {
        $upToDate = self::schemaIsCurrent(
            $pdo,
            ['conversations', 'conversation_participants', 'messages', 'member_blocks', 'message_attachments', 'message_reports', 'conversation_typing', 'temporary_verses', 'temporary_verse_reactions', 'temporary_verse_comments', 'temporary_verse_views', 'temporary_verse_reports', 'call_sessions', 'call_signals'],
            [
                ['conversations', 'channel'],
                ['conversation_participants', 'last_read_message_id'],
                ['messages', 'edited_at'],
                ['messages', 'deleted_at'],
                ['messages', 'deleted_by'],
                ['messages', 'forwarded_from_id'],
                ['messages', 'reply_to_id'],
                ['contact_inquiries', 'response_note'],
                ['prayer_requests', 'response_note'],
            ],
            [
                ['conversations', 'idx_conversations_channel_updated'],
                ['messages', 'idx_messages_sender'],
                ['messages', 'idx_messages_conv_active'],
            ]
        );
        if ($upToDate) return;

        // Member <-> leader messaging additions.
        self::addColumn($pdo, 'conversations', 'channel', "varchar(20) NOT NULL DEFAULT 'team'");
        self::addColumn($pdo, 'conversation_participants', 'last_read_message_id', 'bigint(20) unsigned DEFAULT NULL');
        self::addIndex($pdo, 'conversations', 'idx_conversations_channel_updated', '`channel`,`updated_at`');

        // Community messaging additions to messages.
        self::addColumn($pdo, 'messages', 'edited_at', 'datetime DEFAULT NULL');
        self::addColumn($pdo, 'messages', 'deleted_at', 'datetime DEFAULT NULL');
        self::addColumn($pdo, 'messages', 'deleted_by', 'int(10) unsigned DEFAULT NULL');
        self::addColumn($pdo, 'messages', 'forwarded_from_id', 'bigint(20) unsigned DEFAULT NULL');
        self::addColumn($pdo, 'messages', 'reply_to_id', 'bigint(20) unsigned DEFAULT NULL');
        self::addIndex($pdo, 'messages', 'idx_messages_sender', '`conversation_id`,`sender_user_id`,`created_at`');
        self::addIndex($pdo, 'messages', 'idx_messages_conv_active', '`conversation_id`,`deleted_at`,`id`');

        // Engagement response notes.
        if (self::tableExists($pdo, 'contact_inquiries')) self::addColumn($pdo, 'contact_inquiries', 'response_note', 'text DEFAULT NULL');
        if (self::tableExists($pdo, 'prayer_requests')) self::addColumn($pdo, 'prayer_requests', 'response_note', 'text DEFAULT NULL');

        // Community tables.
        self::createTable($pdo, 'member_blocks', "CREATE TABLE IF NOT EXISTS `member_blocks` (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `blocker_id` int(10) unsigned NOT NULL,
            `blocked_id` int(10) unsigned NOT NULL,
            `created_at` datetime NOT NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `uniq_member_block` (`blocker_id`,`blocked_id`),
            KEY `idx_member_block_blocked` (`blocked_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'message_attachments', "CREATE TABLE IF NOT EXISTS `message_attachments` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'message_reports', "CREATE TABLE IF NOT EXISTS `message_reports` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'conversation_typing', "CREATE TABLE IF NOT EXISTS `conversation_typing` (
            `conversation_id` bigint(20) unsigned NOT NULL,
            `user_id` int(10) unsigned NOT NULL,
            `updated_at` datetime NOT NULL,
            PRIMARY KEY (`conversation_id`,`user_id`),
            KEY `idx_typing_updated` (`updated_at`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Temporary 24-hour verses.
        self::createTable($pdo, 'temporary_verses', "CREATE TABLE IF NOT EXISTS `temporary_verses` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'temporary_verse_reactions', "CREATE TABLE IF NOT EXISTS `temporary_verse_reactions` (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `verse_id` bigint(20) unsigned NOT NULL,
            `user_id` int(10) unsigned NOT NULL,
            `reaction_type` varchar(24) NOT NULL,
            `created_at` datetime NOT NULL,
            `updated_at` datetime DEFAULT NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `uniq_temp_verse_reaction` (`verse_id`,`user_id`),
            KEY `idx_temp_reaction_user` (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'temporary_verse_comments', "CREATE TABLE IF NOT EXISTS `temporary_verse_comments` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'temporary_verse_views', "CREATE TABLE IF NOT EXISTS `temporary_verse_views` (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `verse_id` bigint(20) unsigned NOT NULL,
            `user_id` int(10) unsigned NOT NULL,
            `viewed_at` datetime NOT NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `uniq_temp_verse_view` (`verse_id`,`user_id`),
            KEY `idx_temp_view_user` (`user_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'temporary_verse_reports', "CREATE TABLE IF NOT EXISTS `temporary_verse_reports` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        // Live call metadata and signaling.
        self::createTable($pdo, 'call_sessions', "CREATE TABLE IF NOT EXISTS `call_sessions` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'call_signals', "CREATE TABLE IF NOT EXISTS `call_signals` (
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
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    }

    private static function applyWebsite(PDO $pdo): void {
        $upToDate = self::schemaIsCurrent(
            $pdo,
            ['daily_word_comments', 'daily_word_reactions', 'daily_word_reads', 'event_comments'],
            [
                ['hero_slides', 'focal_point'],
                ['hero_slides', 'overlay_strength'],
            ],
            []
        );
        if ($upToDate) return;

        if (self::tableExists($pdo, 'hero_slides')) {
            self::addColumn($pdo, 'hero_slides', 'focal_point', "varchar(20) NOT NULL DEFAULT 'center'");
            self::addColumn($pdo, 'hero_slides', 'overlay_strength', "varchar(20) NOT NULL DEFAULT 'balanced'");
        }

        self::createTable($pdo, 'daily_word_comments', "CREATE TABLE IF NOT EXISTS `daily_word_comments` (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `daily_word_id` int(10) unsigned NOT NULL,
            `user_id` int(10) unsigned DEFAULT NULL,
            `name` varchar(180) DEFAULT NULL,
            `email` varchar(180) DEFAULT NULL,
            `comment` text NOT NULL,
            `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
            `created_at` datetime DEFAULT NULL,
            `updated_at` datetime DEFAULT NULL,
            PRIMARY KEY (`id`),
            KEY `idx_dwc_word_status` (`daily_word_id`,`status`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'daily_word_reactions', "CREATE TABLE IF NOT EXISTS `daily_word_reactions` (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `daily_word_id` int(10) unsigned NOT NULL,
            `user_id` int(10) unsigned DEFAULT NULL,
            `reaction_type` varchar(30) NOT NULL DEFAULT 'amen',
            `session_key` varchar(120) DEFAULT NULL,
            `created_at` datetime DEFAULT NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `uniq_daily_word_reaction` (`daily_word_id`,`user_id`,`reaction_type`),
            KEY `idx_dwr_word` (`daily_word_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'daily_word_reads', "CREATE TABLE IF NOT EXISTS `daily_word_reads` (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `daily_word_id` int(10) unsigned NOT NULL,
            `user_id` int(10) unsigned DEFAULT NULL,
            `session_key` varchar(120) DEFAULT NULL,
            `read_at` datetime DEFAULT NULL,
            PRIMARY KEY (`id`),
            UNIQUE KEY `uniq_dw_read` (`daily_word_id`,`user_id`,`session_key`),
            KEY `idx_dw_read_word` (`daily_word_id`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");

        self::createTable($pdo, 'event_comments', "CREATE TABLE IF NOT EXISTS `event_comments` (
            `id` bigint(20) unsigned NOT NULL AUTO_INCREMENT,
            `event_id` int(10) unsigned NOT NULL,
            `user_id` int(10) unsigned DEFAULT NULL,
            `name` varchar(180) DEFAULT NULL,
            `comment` text NOT NULL,
            `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'approved',
            `created_at` datetime DEFAULT NULL,
            `updated_at` datetime DEFAULT NULL,
            PRIMARY KEY (`id`),
            KEY `idx_event_comments_event` (`event_id`,`status`)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci");
    }
}

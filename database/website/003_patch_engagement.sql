-- Patch (run on altaratthegate_website if you already imported 001)
SET NAMES utf8mb4;
-- IMPORTANT: select your website DB first or edit USE line.
USE altaratthegate_website;

CREATE TABLE IF NOT EXISTS event_comments (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  event_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  name VARCHAR(180) NULL,
  comment TEXT NOT NULL,
  status ENUM('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  created_at DATETIME NULL,
  updated_at DATETIME NULL,
  INDEX idx_event_comments_event (event_id, status),
  CONSTRAINT fk_event_comments_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS daily_word_reads (
  id BIGINT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  daily_word_id INT UNSIGNED NOT NULL,
  user_id INT UNSIGNED NULL,
  session_key VARCHAR(120) NULL,
  read_at DATETIME NULL,
  UNIQUE KEY uniq_dw_read (daily_word_id, user_id, session_key),
  INDEX idx_dw_read_word (daily_word_id),
  CONSTRAINT fk_dw_read_word FOREIGN KEY (daily_word_id) REFERENCES daily_words(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

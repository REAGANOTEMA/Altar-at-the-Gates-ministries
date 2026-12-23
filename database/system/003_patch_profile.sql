-- Patch (run on altaratthegate_system if you already imported 001)
SET NAMES utf8mb4;
-- IMPORTANT: select your system DB first or edit USE line.
USE altaratthegate_system;

ALTER TABLE member_profiles
  ADD COLUMN IF NOT EXISTS ministry_role VARCHAR(180) NULL AFTER bio,
  ADD COLUMN IF NOT EXISTS location VARCHAR(180) NULL AFTER ministry_role;

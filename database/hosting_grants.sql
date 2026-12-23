-- Run this on the HOSTING server after importing schema files.
-- 1) Replace HOST_USER / HOST_PASS with your real cPanel DB user/password.
-- 2) Run in phpMyAdmin as a privileged user, or ask hosting support.

-- Example grants (edit as needed):
-- GRANT ALL PRIVILEGES ON `altaratthegate_website`.* TO 'altaratthegate_altar'@'localhost';
-- GRANT ALL PRIVILEGES ON `altaratthegate_system`.*  TO 'altaratthegate_altar'@'localhost';
-- FLUSH PRIVILEGES;

-- If you must use separate users, set DB_WEBSITE_USER/PASS and DB_SYSTEM_USER/PASS in .env.
SELECT 'Edit this file with your real hosting DB user grants before running.' AS note;

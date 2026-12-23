-- Seed roles/permissions/admin for altaratthegate_system
SET NAMES utf8mb4;
SET time_zone = '+00:00';

-- IMPORTANT: Select the target database in phpMyAdmin before import, OR edit the USE line below to your real DB name (cPanel names are usually prefixed).
-- For cPanel, replace with your prefixed DB name, e.g.: USE cpuser_altaratthegate_system;
USE altaratthegate_system;

INSERT INTO roles (name,label,created_at,updated_at) VALUES
('super_admin','Super Admin',NOW(),NOW()),
('founder','Founder / Vision Bearer',NOW(),NOW()),
('executive_director','Executive Director',NOW(),NOW()),
('board_member','Board Member',NOW(),NOW()),
('ministry_admin','Ministry Admin',NOW(),NOW()),
('national_gate_coordinator','National Gate Coordinator',NOW(),NOW()),
('international_gate_coordinator','International Gate Coordinator',NOW(),NOW()),
('events_manager','Events Manager',NOW(),NOW()),
('missions_manager','Missions Manager',NOW(),NOW()),
('daily_word_editor','Daily Word Editor',NOW(),NOW()),
('communications_officer','Communications Officer',NOW(),NOW()),
('prayer_coordinator','Prayer Coordinator',NOW(),NOW()),
('finance_officer','Finance Officer',NOW(),NOW()),
('accountant','Accountant',NOW(),NOW()),
('media_manager','Media Manager',NOW(),NOW()),
('content_editor','Content Editor',NOW(),NOW()),
('member','Registered Member',NOW(),NOW())
ON DUPLICATE KEY UPDATE label=VALUES(label), updated_at=VALUES(updated_at);

INSERT INTO permissions (name,label,created_at) VALUES
('manage_users','Manage users',NOW()),
('manage_content','Manage content',NOW()),
('manage_events','Manage events',NOW()),
('manage_daily_words','Manage daily words',NOW()),
('manage_media','Manage media',NOW()),
('manage_communications','Manage communications',NOW()),
('view_donations','View donations',NOW()),
('manage_settings','Manage settings',NOW()),
('view_reports','View reports',NOW())
ON DUPLICATE KEY UPDATE label=VALUES(label);

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id FROM roles r JOIN permissions p WHERE r.name IN ('super_admin','founder','executive_director','ministry_admin');

-- Default super admin (change password after login)
-- Password: ChangeMeNow!123
INSERT INTO users (name,email,phone,country,password_hash,status,email_verified_at,created_at,updated_at)
SELECT 'Ministry Super Admin','admin@altaratthegatesministries.org','+256787427243','Uganda',
'$2y$10$Mmj57t9GGDUAgCaGNDQyTOAISagQdRPVmR9TB13sRxjE6UKY4wlEq','active',NOW(),NOW(),NOW()
WHERE NOT EXISTS (SELECT 1 FROM users WHERE email='admin@altaratthegatesministries.org');

INSERT IGNORE INTO user_roles (user_id, role_id, created_at)
SELECT u.id, r.id, NOW() FROM users u JOIN roles r ON r.name='super_admin' WHERE u.email='admin@altaratthegatesministries.org';

INSERT INTO ai_knowledge_base (category,question,answer,keywords,is_active,sort_order,created_at,updated_at) VALUES
('About','What is Altar at the Gates Ministries Uganda?','Altar at the Gates Ministries Uganda is a prophetic intercessory ministry founded in 2016 and officially launched in 2017 at the Source of the River Nile in Jinja, Uganda. It is mandated to restore godly altars, redeem gates, and raise intercessors for national and global transformation.','about,ministry,altar,gates,uganda,mission',1,1,NOW(),NOW()),
('Founder','Who is the founder?','The ministry was founded by Evangelist Catherine Miriam Atiang Tagoboleka, Vision Bearer and Executive Director, following a divine instruction in 2015 to deal with spiritual gates and evil altars.','founder,catherine,vision bearer,leader',1,2,NOW(),NOW()),
('Contact','How can I contact the ministry?','You can contact Altar at the Gates Ministries via email at altaratthegatesministries@gmail.com or phone/WhatsApp +256 787 427 243 / +256 752 205 423. Headquarters: Source of the River Nile, Jinja, Uganda.','contact,phone,email,whatsapp,address',1,3,NOW(),NOW()),
('Giving','How can I give or partner?','You can support the ministry through the Partner page. Online Pesapal payment is being configured and will be enabled when official payment setup is complete. For giving assistance, contact the ministry at altaratthegatesministries@gmail.com or +256 787 427 243.','give,donate,partner,support,pesapal,offering',1,4,NOW(),NOW()),
('Events','Where can I find events?','Visit the Events page to see upcoming conferences and gatherings. Ministry administrators publish confirmed dates and registration details.','events,conference,gathering,calendar',1,5,NOW(),NOW()),
('Daily Word','What is Daily Word?','Daily Word is the ministry devotional section where published scriptures, teachings, and prayer points are shared for spiritual growth and intercession.','daily word,devotional,scripture,prayer',1,6,NOW(),NOW()),
('Gates','What are the national gates?','The four major national gates are Eastern Gate (Source of the River Nile, Jinja), Southern Gate (Equator Zero Point, Kayabwe), Western Gate (Rwenzori Mountains), and Northern Gate (Agoro Hills, Lamwo).','gates,national,eastern,southern,western,northern',1,7,NOW(),NOW())
ON DUPLICATE KEY UPDATE answer=VALUES(answer), updated_at=VALUES(updated_at);



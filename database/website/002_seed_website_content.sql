-- Altar at the Gates Ministries Uganda
-- WEBSITE DATABASE seed content
-- Run after 001_create_website_schema.sql on altaratthegate_website

SET NAMES utf8mb4;

INSERT INTO ministry_settings (setting_key, setting_value, created_at, updated_at) VALUES
('ministry_name','Altar at the Gates Ministries Uganda',NOW(),NOW()),
('tagline','Restoring Godly Altars. Redeeming Gates. Transforming Nations.',NOW(),NOW()),
('email','altaratthegatesministries@gmail.com',NOW(),NOW()),
('phone_primary','+256 787 427 243',NOW(),NOW()),
('phone_secondary','+256 752 205 423',NOW(),NOW()),
('address','P.O. Box 134366, Kampala, Uganda, East Africa',NOW(),NOW()),
('headquarters','Source of the River Nile, Jinja, Uganda',NOW(),NOW()),
('youtube_url','https://www.youtube.com/@AltarAttheGatesMinistries',NOW(),NOW()),
('facebook_url','',NOW(),NOW()),
('instagram_url','',NOW(),NOW()),
('x_url','',NOW(),NOW()),
('verse_ref','Isaiah 19:19',NOW(),NOW()),
('verse_text','In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.',NOW(),NOW())
ON DUPLICATE KEY UPDATE setting_value=VALUES(setting_value), updated_at=VALUES(updated_at);

INSERT INTO hero_slides (title,subtitle,cta_primary_label,cta_primary_link,cta_secondary_label,cta_secondary_link,media_type,media_url,fallback_image_url,duration_ms,sort_order,is_active,created_at,updated_at) VALUES
('Restoring Godly Altars. Redeeming Gates. Transforming Nations.','A prayer-driven altar ministry raising intercessors, dismantling evil altars and establishing godly altars across Uganda and the nations.','Join the Prayer Movement','/contact','Partner With Us','/partner','image','./imgs/all-members-and-directors-group-images.jpeg','./imgs/all-members-and-directors-group-images.jpeg',7000,1,1,NOW(),NOW()),
('From the Source of the Nile to the Nations','Discover the prophetic and intercessory mandate of Altar at the Gates Ministries.','Explore Our Gates','/gates/national','Discover Our Mission','/about','image','./imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg','./imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg',7000,2,1,NOW(),NOW()),
('Raising a Generation of Intercessors','Join a global prayer movement committed to spiritual restoration and national transformation.','Join the Movement','/contact','Upcoming Events','/events','image','./imgs/altar-members-prayer-watchers.jpeg','./imgs/altar-members-prayer-watchers.jpeg',7000,3,1,NOW(),NOW()),
('Your Partnership Advances the Kingdom','Support territorial missions, altar restoration, intercessory training and global expansion.','Give Now','/give','Become a Partner','/partner','image','./imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg','./imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg',7000,4,1,NOW(),NOW()),
('Watch, Pray, and Stand at the Gates','Be part of prayer gatherings, teachings, and mission moments that carry the altar mandate.','Watch on YouTube','https://www.youtube.com/@AltarAttheGatesMinistries','Contact the Ministry','/contact','image','./imgs/vision-bearer-preaching-to-prayer-wariors.jpeg','./imgs/vision-bearer-preaching-to-prayer-wariors.jpeg',7000,5,1,NOW(),NOW());

INSERT INTO leadership_members (name,title,role_category,bio,photo_url,sort_order,is_published,created_at,updated_at) VALUES
('Evangelist Catherine Miriam Atiang Tagoboleka','Executive Director / Vision Bearer / Founder','executive','Evangelist Catherine Miriam Atiang Tagoboleka is the Vision Bearer and Executive Director of Altar at the Gates Ministries Uganda. In 2015, she received a divine instruction to deal with spiritual gates and evil altars. The ministry was founded in 2016 and officially launched in 2017 at the Source of the River Nile in Jinja, Uganda.','./imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg',1,1,NOW(),NOW()),
('Pastor Samuel Ogwang','Personal Assistant to the Executive Director / Board Member','board','Provides administrative and ministry support to the Executive Director and serves on the Board of Directors.','./imgs/team-group-photo.jpg',2,1,NOW(),NOW()),
('Pastor Ben Onono','Board Member','board','Board member serving the ministry mission and governance.','./imgs/committee/WhatsApp Image 2026-05-08 at 11.54.46 AM.jpeg',3,1,NOW(),NOW()),
('Pr. Nassaka','Director, Women Affairs','executive','Leads women ministry affairs and intercessory mobilization.','./imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM (1).jpeg',4,1,NOW(),NOW()),
('Pr. Nyago','Board Member','board','Board member supporting prayer missions and ministry oversight.','./imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM.jpeg',5,1,NOW(),NOW()),
('Pastor Ongia Joel','Board Member','board','Board member supporting the ministry mandate.','./imgs/committee/WhatsApp Image 2026-05-08 at 11.54.48 AM.jpeg',6,1,NOW(),NOW()),
('Pr. Mulungi','Chairman, Board of Directors / Patron, Southern Gate (Equator)','board','Provides board leadership and spiritual oversight for the Southern Gate assignment.','./imgs/chairman-board-of-directors-pr-mulungi.jpeg',7,1,NOW(),NOW()),
('Pr. Francis Eligu','Chairman, Youths on Mission (DSM-A on Eagle''s Wings)','executive','Leads youth mobilization and mission engagement.','./imgs/committee/WhatsApp Image 2026-05-08 at 11.56.31 AM.jpeg',8,1,NOW(),NOW()),
('Pr. Andrew Wakabi','Executive Chairman of Committee / Patron, Northern Gate (Agoro)','executive','Leads executive committee operations and supports the Northern Gate mandate.','./imgs/executive-chairman-of-committee-pr-wakabi.jpeg',9,1,NOW(),NOW()),
('Pr. Nyaketcho Grace','Assistant Chairperson','executive','Supports executive committee leadership and ministry coordination.','./imgs/assistant-chairman-committee.jpeg',10,1,NOW(),NOW()),
('Mr. Malvin','Treasurer','executive','Oversees ministry treasury administration with accountability.','./imgs/committee/WhatsApp Image 2026-05-08 at 11.54.44 AM.jpeg',11,1,NOW(),NOW()),
('Pr. Beatrice Okia','Publicity / Secretary','executive','Handles ministry publicity and secretarial coordination.','./imgs/committee/WhatsApp Image 2026-05-08 at 11.54.45 AM.jpeg',12,1,NOW(),NOW()),
('Pr. Oketcho Ephraim','Intercessor / Coordinator, Busoga Region / Northern Gate Overseer','national_gate','Coordinates Busoga region intercession and supports Northern Gate assignments.','./imgs/busoga-region-leader-eastern gate.jpeg',13,1,NOW(),NOW()),
('Mr. David','Intercessor, Busoga Region','national_gate','Serves as an intercessor in Busoga region.','./imgs/david-busoga-gate-leader.jpeg',14,1,NOW(),NOW()),
('Apostle Michael & Wife','In-charge, Eastern Gate','national_gate','Leads Eastern Gate ministry activities at the Source of the River Nile.','./imgs/apostle-micheal-eastern-gate-and-wife.jpeg',15,1,NOW(),NOW()),
('Pastor Julius Ibu','In-charge, Western Gate','national_gate','Leads Western Gate ministry activities.','./imgs/pastor-ulius-western-gate.jpeg',16,1,NOW(),NOW()),
('Pr. Jok','South Sudan / Nile Gate','international_gate','International gate leader for South Sudan.','./imgs/South-Sudan-Juba.jpg',20,1,NOW(),NOW()),
('Prophetess Pamela','Tanzania / Dar es Salaam Gate','international_gate','International gate leader for Tanzania.','./imgs/Dar-el-salaam.jpg',21,1,NOW(),NOW()),
('Pr. Dan Nganga','Kenya / Malindi Gate','international_gate','International gate leader for Kenya.','./imgs/Mombasa kenya.jpg',22,1,NOW(),NOW()),
('Pr. Sozi','Ethiopia / Asosa Gate','international_gate','International gate leader for Ethiopia.','./imgs/addis ababa.jpg',23,1,NOW(),NOW()),
('Pastor Bahat','DR Congo / Congo Gate','international_gate','International gate leader for DR Congo.','./imgs/DR Congo.jpg',24,1,NOW(),NOW());

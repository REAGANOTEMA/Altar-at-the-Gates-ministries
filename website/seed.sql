USE `altar_at_the_gates`;

INSERT IGNORE INTO roles (name,label,description) VALUES
('super_admin','Super Administrator','Full system access'),
('founder','Founder / Ministry Director','Founder level access'),
('executive_director','Executive Director','Executive leadership access'),
('board_member','Board Member','Board level oversight'),
('ministry_admin','Ministry Administrator','General administration'),
('national_gate_coordinator','National Gate Coordinator','National gate content'),
('international_gate_coordinator','International Gate Coordinator','International gate content'),
('events_manager','Events Manager','Events and registrations'),
('missions_manager','Missions Manager','Missions management'),
('daily_word_editor','Daily Word Editor','Daily word publishing'),
('communications_officer','Communications Officer','Messages and communications'),
('prayer_coordinator','Prayer Coordinator','Prayer requests'),
('finance_officer','Finance Officer','Donations and finance'),
('accountant','Accountant','Financial reports'),
('media_manager','Media Manager','Media library'),
('content_editor','Content Editor','Website content'),
('member','Registered Member','Member portal access');

INSERT IGNORE INTO ministry_settings (`key`,`value`) VALUES
('ministry_name','Altar at the Gates Ministries Uganda'),
('tagline','Restoring Godly Altars. Redeeming Gates. Transforming Nations.'),
('email','altaratthegatesministries@gmail.com'),
('phone_primary','+256 787 427 243'),
('phone_secondary','+256 752 205 423'),
('address','P.O. Box 134366, Kampala, Uganda, East Africa'),
('headquarters','Source of the River Nile, Jinja, Uganda');

INSERT INTO hero_slides (title,subtitle,cta_primary_label,cta_primary_link,cta_secondary_label,cta_secondary_link,media_type,media_url,duration_ms,sort_order,is_active)
SELECT * FROM (SELECT
'Restoring Godly Altars. Redeeming Gates. Transforming Nations.' AS title,
'A prayer-driven altar ministry raising intercessors, dismantling evil altars and establishing godly altars across Uganda and the nations.' AS subtitle,
'Join the Prayer Movement' AS cta_primary_label, '/contact' AS cta_primary_link,
'Partner With Us' AS cta_secondary_label, '/partner' AS cta_secondary_link,
'image' AS media_type, '' AS media_url, 7000 AS duration_ms, 1 AS sort_order, 1 AS is_active) x
WHERE NOT EXISTS (SELECT 1 FROM hero_slides);

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Eastern Gate — Source of the River Nile','eastern-gate-source-of-the-nile','Jinja, Uganda','The birthplace of the ministry and headquarters altar. A strategic entry point for East Africa.','Psalm 87:7','"All my springs are in you."','Headquarters altar and prayer center at the Source of the River Nile.', JSON_ARRAY('Biannual prayer conferences in May and November','Headquarters altar maintenance','Intercessor training center'),1,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='eastern-gate-source-of-the-nile');

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Southern Gate — Equator Zero Point, Kayabwe','southern-gate-equator-zero-point','Kayabwe, Uganda','A strategic spiritual gate representing balance and global connectivity.','Psalm 24:1','"The earth is the LORD''s."','Equator gate assignment for prophetic declarations and intercession.', JSON_ARRAY('Regular prayer missions','Prophetic declarations over nations','Spiritual mapping assignments'),2,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='southern-gate-equator-zero-point');

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Western Gate — Rwenzori Mountain Range','western-gate-rwenzori-mountains','Rwenzori, Uganda','The Mountains of the Moon, an ancient high place and territorial stronghold requiring intercession.','Psalm 121:1','"I lift up my eyes to the mountains."','Western gate intercession and mountain prayer expeditions.', JSON_ARRAY('Western Gate Conference','Mountain prayer expeditions','Altar establishment missions'),3,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='western-gate-rwenzori-mountains');

INSERT INTO national_gates (name,slug,location,spiritual_significance,scripture_ref,scripture_text,description,activities_json,sort_order,is_published)
SELECT 'Northern Gate — Agoro Hills, Lamwo District','northern-gate-agoro-hills','Lamwo District, Uganda','A border gate with South Sudan and a critical entry point for regional intercession.','Isaiah 52:7','"How beautiful upon the mountains."','Northern border gate intercession and mobilization.', JSON_ARRAY('Northern Gate Conference','Border intercession','Regional prayer mobilization'),4,1
WHERE NOT EXISTS (SELECT 1 FROM national_gates WHERE slug='northern-gate-agoro-hills');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'South Sudan — Nile Gate','south-sudan-nile-gate','South Sudan','South Sudan','Pr. Jok','Strategic gate covering the Nile corridor, with regular prayer meetings and intercession for the nation.','Isaiah 52:7','"How beautiful upon the mountains."','Nile corridor intercession for South Sudan.','Peace, healing and spiritual restoration.', JSON_ARRAY('Nile corridor intercession','Prayer meetings for national peace','Altar establishment initiatives'),1,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='south-sudan-nile-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'Tanzania — Dar es Salaam Gate','tanzania-dar-es-salaam-gate','Tanzania','Dar es Salaam','Prophetess Pamela','A coastal gate for regional intercession and prayer movements in Tanzania.','Psalm 24:1','"The earth is the LORD''s."','Coastal intercession and regional prayer movements.','Coastal intercession and regional prayer movements.', JSON_ARRAY('Coastal intercession','Regional prayer movements','Leadership partnership'),2,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='tanzania-dar-es-salaam-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'Kenya — Malindi Gate','kenya-malindi-gate','Kenya','Malindi','Pr. Dan Nganga','A maritime gate addressing coastal strongholds through prayer and altar ministry.','Psalm 107:23-24','"They that go down to the sea in ships..."','Maritime gate intercession in Kenya.','Maritime gates and coastal strongholds.', JSON_ARRAY('Maritime gate intercession','Prayer gatherings','Regional partnerships'),3,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='kenya-malindi-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'Ethiopia — Asosa Gate','ethiopia-asosa-gate','Ethiopia','Asosa','Pr. Sozi','An ancient gate region where intercession is raised for spiritual restoration and kingdom establishment.','Isaiah 19:19','"In that day shall there be an altar to the LORD..."','Ancient gate intercession in Ethiopia.','Ancient gates and historical spiritual sites.', JSON_ARRAY('Intercession for ancient gates','Prayer missions','Altar establishment'),4,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='ethiopia-asosa-gate');

INSERT INTO international_gates (name,slug,country,location,leader_name,spiritual_significance,scripture_ref,scripture_text,description,focus,activities_json,sort_order,is_published)
SELECT 'DR Congo — Congo Gate','dr-congo-congo-gate','DR Congo','Democratic Republic of Congo','Pastor Bahat','A territorial gate for intercession and altar restoration in Central Africa.','Psalm 2:8','"Ask of me, and I shall give thee the heathen for thine inheritance..."','Territorial intercession and altar restoration in DR Congo.','Territorial intercession and altar restoration.', JSON_ARRAY('Territorial intercession','Altar restoration','Cross-border prayer coordination'),5,1
WHERE NOT EXISTS (SELECT 1 FROM international_gates WHERE slug='dr-congo-congo-gate');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Evangelist Catherine Miriam Atiang','Founder & Vision Bearer','executive','Called by God to restore godly altars and deal with territorial gates.',1,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Evangelist Catherine Miriam Atiang');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Pr. Mulungi Joseph','Signatory / Executive Leadership','executive','Executive leadership member supporting the ministry mandate and governance.',2,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Pr. Mulungi Joseph');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Pr. George Wabeyere','Executive Member','executive','Supporting the vision and mission of the ministry.',3,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Pr. George Wabeyere');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Pr. Andrew Wakabi','Executive Member','executive','Ministry operations and coordination.',4,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Pr. Andrew Wakabi');

INSERT INTO leadership_members (name,title,role_category,bio,sort_order,is_published)
SELECT 'Br. Francis Obong','Executive Member','executive','Administrative and support services.',5,1
WHERE NOT EXISTS (SELECT 1 FROM leadership_members WHERE name='Br. Francis Obong');

INSERT INTO events (title,slug,description,location,start_date,is_featured,is_published,registration_enabled,is_paid,currency,template_key)
SELECT 'Prophetic Prayer Conference','prophetic-prayer-conference','Annual prophetic prayer gathering at the Source of the Nile for worship, teaching, and corporate intercession.','Source of the River Nile, Jinja','2026-05-01',1,1,1,0,'UGX','may'
WHERE NOT EXISTS (SELECT 1 FROM events WHERE slug='prophetic-prayer-conference');

INSERT INTO daily_words (title,scripture_reference,scripture_text,content,author,published_at,status,is_featured)
SELECT 'An Altar to the LORD in the Land','Isaiah 19:19','In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.','God is restoring altars at the gates of nations. When an altar is raised, worship is restored, prayer is established, and God''s presence is welcomed. Today, yield your life as a living altar and pray for your family, community, and nation. Ask the Lord to reveal every place where His altar must be rebuilt.','Evangelist Catherine Tagoboleka',NOW(),'published',1
WHERE NOT EXISTS (SELECT 1 FROM daily_words WHERE title='An Altar to the LORD in the Land');

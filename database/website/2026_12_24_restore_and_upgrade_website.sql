-- Altar at the Gates Ministries - Website DB verified content restoration + upgrade
-- Non-destructive: CREATE TABLE IF NOT EXISTS, INSERT IGNORE only. No existing rows deleted.
-- Run on: altaratthegate_website (or your hosting equivalent)

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;

-- Restore verified published Daily Word devotional series from the official website dump.

INSERT IGNORE INTO `daily_words` (`id`, `title`, `scripture_reference`, `scripture_text`, `content`, `author`, `featured_image_url`, `audio_url`, `video_url`, `prayer_points`, `published_at`, `status`, `is_featured`, `amen_count`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'The First Altar After the Storm', 'Genesis 8:20', 'And Noah builded an altar unto the LORD... and offered burnt offerings on the altar.', 'Genesis foundation: Noah\'s first response after deliverance was worship. An altar is where gratitude becomes surrender and a new beginning is consecrated to God. Before Noah built anything else, he built an altar. In every new season, let the altar come first.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, I build an altar of thanksgiving. Consecrate my new season and let my life rise before You as worship.', '2026-01-01 06:00:00', 'published', 1, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(2, 'The Altar of Victory', 'Exodus 17:15', 'And Moses built an altar, and called the name of it Jehovahnissi.', 'Exodus foundation: Moses raised an altar after battle and named it The LORD Is My Banner. Some victories are won in prayer before they are seen in public. When God fights for you, raise an altar of remembrance so pride never steals His glory.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Jehovah Nissi, thank You for fighting my battles. I raise remembrance where You gave me victory.', '2026-01-02 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(3, 'Keep the Fire Burning', 'Leviticus 6:13', 'The fire shall ever be burning upon the altar; it shall never go out.', 'Leviticus foundation: God commanded that altar fire must never go out. A living prayer life is not occasional; it is maintained. Our 24/7 prayer watches (6am, 9am, 12pm, 3pm, 6pm, 9pm, 12am, 3am) are a commitment to keep the fire burning day and night.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Holy Spirit, keep my prayer fire burning. Make me faithful in watch and intercession.', '2026-01-03 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(4, 'Altars Influence Territories', 'Numbers 23:1-2', 'Build me here seven altars... And Balak did as Balaam had spoken.', 'Numbers foundation: This passage reveals that altars speak over lands and people. That is why we pray against evil altars and raise godly altars at gates. What is established in the spirit affects what is seen in the natural.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Father, silence every evil altar speaking against families, nations, and destinies. Let Your righteous altar prevail.', '2026-01-04 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(5, 'An Altar Built God\'s Way', 'Deuteronomy 27:5-6', 'And there shalt thou build an altar unto the LORD thy God... thou shalt not lift up any iron tool upon them.', 'Deuteronomy foundation: God cares how altars are built. Obedience matters more than display. A true altar is not human pride; it is humble surrender to God\'s pattern.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, remove every human mixture from my worship. Teach me to build according to Your word.', '2026-01-05 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(6, 'The Altar of Covenant Renewal', 'Joshua 8:30', 'Then Joshua built an altar unto the LORD God of Israel in mount Ebal.', 'Joshua foundation: After victory and correction, Joshua rebuilt the altar and read the law. Altars restore alignment. When a nation drifts, it needs covenant renewal at the altar.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'God of covenant, realign my heart, family, and nation with Your word.', '2026-01-06 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(7, 'The Altar of Peace', 'Judges 6:24', 'Then Gideon built an altar there unto the LORD, and called it Jehovahshalom.', 'Judges foundation: Gideon built an altar in a fearful time and met God as Peace. Before Gideon confronted idols, he encountered peace at the altar. Peace is a weapon in spiritual warfare.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Jehovah Shalom, speak peace over my mind, home, and nation. Let Your peace guard every gate.', '2026-01-07 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(8, 'Loyalty at the Altar of Commitment', 'Ruth 1:16', 'Thy people shall be my people, and thy God my God.', 'Ruth foundation: Ruth\'s devotion mirrors altar surrender: a decided heart. True intercession requires commitment, not convenience. Day and night shifts in prayer are built by faithful hearts.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, give me a steadfast heart. Let my devotion to You be firm in every season.', '2026-01-08 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(9, 'A Personal Altar at Home', '1 Samuel 7:17', 'And his return was to Ramah; for there was his house; and there he built an altar unto the LORD.', '1 Samuel foundation: Samuel led a nation, yet he kept a personal altar at home. Public ministry must flow from private prayer. Every home needs a place where God is honored.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Father, make my home an altar. Let prayer, word, and worship dwell where I live.', '2026-01-09 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(10, 'The Altar That Stops the Plague', '2 Samuel 24:25', 'And David built there an altar unto the LORD, and offered burnt offerings and peace offerings.', '2 Samuel foundation: David\'s altar at the threshing floor marked repentance and intercession. The plague stopped where sacrifice and prayer met God\'s mercy. Intercession can stand in the gap for a nation.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Merciful God, receive our prayers for Uganda and the nations. Let mercy speak where judgment threatens.', '2026-01-10 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(11, 'Repair the Broken Altar', '1 Kings 18:30', 'And he repaired the altar of the LORD that was broken down.', '1 Kings foundation: Elijah repaired the altar before fire fell. We often want fire without repair. Restoration begins when we rebuild what has been neglected: prayer, holiness, unity, and truth.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, repair every broken altar in my life, in the church, and in our land.', '2026-01-11 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(12, 'Tearing Down Evil Altars', '2 Kings 23:15', 'Moreover the altar that was at Bethel... he brake down... and burned the high place.', '2 Kings foundation: Righteous reform confronts counterfeit altars. At Altar at the Gates Ministries we pray against evil altars and every spiritual structure opposing God\'s purpose over families, territories, and nations.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Father, by Your authority, let every evil altar be dismantled and every gate be redeemed for Your glory.', '2026-01-12 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(13, 'Answered Prayer at the Altar', '1 Chronicles 21:26', 'And David built there an altar unto the LORD, and offered burnt offerings... and the LORD answered him.', '1 Chronicles foundation: David\'s altar was costly, but God answered by fire. Genuine worship costs surrender. The altar is where heaven responds to humble obedience.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, I will not offer what costs me nothing. Receive my sacrifice and answer by Your fire.', '2026-01-13 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(14, 'Humility, Prayer, and Healing', '2 Chronicles 7:14', 'If my people, which are called by my name, shall humble themselves, and pray... then will I hear from heaven.', '2 Chronicles foundation: God\'s formula for healing land begins with humility and prayer. Our 24/7 watch is standing in this scripture - praying for Uganda, Africa, and the entire world, day and night.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'God, heal our land. We humble ourselves, seek Your face, and turn from every wicked way.', '2026-01-14 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(15, 'Rebuild the Altar First', 'Ezra 3:2-3', 'They builded the altar of the God of Israel... and they offered burnt offerings thereon.', 'Ezra foundation: When exiles returned, they rebuilt the altar before the temple walls. Priorities matter. Before structures, systems, and ambitions, restore worship and prayer.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, help me put the altar first. Let worship lead every work of my hands.', '2026-01-15 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(16, 'Watch and Pray Day and Night', 'Nehemiah 4:9', 'Nevertheless we made our prayer unto our God, and set a watch against them day and night.', 'Nehemiah foundation: Nehemiah combined prayer with watchfulness. This is our mandate: we watch and pray. Our prayer watch hours are 6am, 9am, 12pm, 3pm, 6pm, 9pm, 12am, and 3am every day, with day and night shifts interceding for the world.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, make us faithful watchmen. Strengthen every day shift and night shift at the altar.', '2026-01-16 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(17, 'Intercession for Family', 'Job 1:5', 'Job... rose up early in the morning, and offered burnt offerings according to the number of them all.', 'Job foundation: Job regularly stood in the gap for his family. The altar is a place of covering. Keep praying for your children, household, and lineage even when all seems well.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Father, I lift my family before You. Cover every generation by Your mercy and blood.', '2026-01-17 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(18, 'Joy at the Altar', 'Psalm 43:4', 'Then will I go unto the altar of God, unto God my exceeding joy.', 'Psalms foundation: The altar is not only warfare; it is joy. In God\'s presence we are restored. Prayer watch should carry both authority and delight.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'God, You are my exceeding joy. Draw me to Your altar with gladness.', '2026-01-18 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(19, 'Tithing: Honour God First', 'Proverbs 3:9-10', 'Honour the LORD with thy substance, and with the firstfruits of all thine increase.', 'Proverbs foundation: Tithing is a biblical principle of honour and trust. It acknowledges God as Source. Malachi 3:10 adds God\'s promise and invitation to prove His faithfulness. Giving is not pressure; it is worship, stewardship, and covenant partnership with God. We pray over every tithe, every seed, and every partner, asking God to bless, protect, and multiply for His purpose.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, I honour You with my substance. I give with faith, not fear, and I trust You as my Provider.', '2026-01-19 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(20, 'Intercession for the Oppressed', 'Ecclesiastes 4:1', 'And behold the tears of such as were oppressed, and they had no comforter.', 'Ecclesiastes foundation: The altar hears the cry of the oppressed. We pray for the broken, trafficked, poor, displaced, and forgotten. True watchmen carry compassion.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, hear the cry of the oppressed. Use our prayers and hands to bring comfort and justice.', '2026-01-20 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(21, 'The Prophetic Altar in the Land', 'Isaiah 19:19', 'In that day shall there be an altar to the LORD in the midst of the land...', 'Isaiah foundation: This is our mandate scripture. God desires altars in the land, not only in buildings. We stand at gates and territories to declare: the LORD shall be known here.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, establish Your altar in Uganda, Africa, and every nation. Let every gate open to the King of glory.', '2026-01-21 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(22, 'Prophetic Assignment at the Gates', 'Jeremiah 1:10', 'To root out, and to pull down... to build, and to plant.', 'Jeremiah foundation: God\'s mandate includes both dismantling and building. We pray against evil altars, corruption, bloodshed, witchcraft, and injustice; and we build righteousness, peace, and godly altars.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Father, uproot what You did not plant and establish what glorifies You in our nations.', '2026-01-22 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(23, 'Stand in the Gap', 'Ezekiel 22:30', 'I sought for a man among them, that should make up the hedge, and stand in the gap.', 'Ezekiel foundation: God looks for intercessors. The 24/7 watch is a gap-standing ministry - day shift and night shift - praying for families, churches, leaders, nations, and the body of Christ worldwide.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Here I am, Lord. Make me a faithful watchman who stands in the gap.', '2026-01-23 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(24, 'Consistent Prayer Discipline', 'Daniel 6:10', 'He kneeled upon his knees three times a day, and prayed, and gave thanks before his God.', 'Daniel foundation: Daniel prayed consistently despite pressure. Scheduled prayer builds spiritual authority. Our watch hours train us to seek God continually, not occasionally.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, give me Daniel\'s discipline. Let prayer be my lifestyle in every season.', '2026-01-24 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(25, 'Priests Weeping at the Altar', 'Joel 2:17', 'Let the priests... weep between the porch and the altar... Spare thy people, O LORD.', 'Joel foundation: When crisis comes, priests return to the altar. We intercede for nations with tears, repentance, and faith, believing God can spare and restore.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, spare Your people. Restore nations, revive the church, and pour out Your Spirit.', '2026-01-25 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(26, 'Restoring the Altar of Worship', 'Amos 9:11', 'I will raise up the tabernacle of David that is fallen... and I will build it as in the days of old.', 'Amos foundation: God promises restoration. The fallen tent of David represents worship and prayer restored. God rebuilds what is broken when His people return to Him.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, restore true worship and prayer in our generation.', '2026-01-26 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(27, 'Tithing and God\'s Faithfulness', 'Malachi 3:10', 'Bring ye all the tithes into the storehouse... and prove me now herewith, saith the LORD of hosts.', 'Malachi foundation: Tithing is deeply biblical: it honours God, supports His work, and trains the heart against greed (see also Proverbs 3:9-10, Leviticus 27:30, Hebrews 7:8). It should be given willingly, prayerfully, and in faith - not under manipulation. We pray over every tithe and offering, declaring provision, protection, open doors, and divine order over every giver and their household.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Father, we bring tithes and offerings with reverence. Bless every giver, rebuke the devourer, and use these seeds for Your kingdom. We pray over every tithe in Jesus\' name.', '2026-01-27 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(28, 'The Altar and Reconciliation', 'Matthew 5:23-24', 'First be reconciled to thy brother, and then come and offer thy gift.', 'Matthew foundation: Jesus teaches that the altar requires a right heart. Worship is connected to relationships. Before offering, make peace where possible.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, search my heart. Remove offense and make my worship sincere.', '2026-01-28 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(29, 'Christ Our Eternal Altar', 'Hebrews 13:10', 'We have an altar, whereof they have no right to eat which serve the tabernacle.', 'Hebrews foundation: The New Testament points us to Christ\'s ultimate sacrifice. Every altar we build points to Jesus - our access, our mercy, our covenant.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Thank You, Jesus, for the finished work of the cross. Let my life remain surrendered at Your altar.', '2026-01-29 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(30, 'Prayers Rising Before God', 'Revelation 8:3-4', 'And the smoke of the incense, which came with the prayers of the saints, ascended up before God.', 'Revelation foundation: Revelation shows prayers rising before God like incense. No prayer watch is wasted. Every 6am, 9am, 12pm, 3pm, 6pm, 9pm, 12am, and 3am prayer rises before heaven as we watch and pray for the whole world.', 'Evangelist Catherine Tagoboleka', './imgs/prayer-room.jpeg', NULL, NULL, 'Lord, receive our prayers as incense. Let our 24/7 intercession align nations with Your will.', '2026-01-30 06:00:00', 'published', 0, 0, NULL, '2026-12-24 01:02:08', '2026-12-24 01:02:08');

-- Announcements & ministry communications
CREATE TABLE IF NOT EXISTS `announcements` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `body` longtext NOT NULL,
  `category` varchar(80) DEFAULT 'announcement',
  `link` varchar(500) DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `is_important` tinyint(1) NOT NULL DEFAULT 0,
  `published_at` datetime DEFAULT NULL,
  `created_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_ann_published` (`is_published`,`published_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Optimized responsive media registry with focal-point control
CREATE TABLE IF NOT EXISTS `media_assets` (
  `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT,
  `title` varchar(255) NOT NULL,
  `file_url` varchar(500) NOT NULL,
  `thumb_url` varchar(500) DEFAULT NULL,
  `media_type` enum('image','video','document','audio') NOT NULL DEFAULT 'image',
  `alt_text` varchar(255) DEFAULT NULL,
  `category` varchar(120) DEFAULT 'gallery',
  `focal_x` tinyint(3) UNSIGNED NOT NULL DEFAULT 50,
  `focal_y` tinyint(3) UNSIGNED NOT NULL DEFAULT 50,
  `mobile_focal_x` tinyint(3) UNSIGNED DEFAULT NULL,
  `mobile_focal_y` tinyint(3) UNSIGNED DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `uploaded_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_media_category` (`category`,`is_published`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Official verified national gates (from existing project seed, adapted to current schema)
INSERT IGNORE INTO `national_gates` (`name`,`slug`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'Eastern Gate - Source of the River Nile' AS name, 'eastern-gate-source-of-the-nile' AS slug, 'Jinja, Uganda' AS location, NULL AS leader_name,
    'The birthplace of the ministry and headquarters altar. A strategic entry point for East Africa.' AS spiritual_significance,
    'Psalm 87:7' AS scripture_ref, 'All my springs are in you.' AS scripture_text,
    'Headquarters altar and prayer center at the Source of the River Nile.' AS description,
    JSON_ARRAY('Biannual prayer conferences in May and November','Headquarters altar maintenance','Intercessor training center') AS activities_json,
    './imgs/source-of-the-River-Nile.jpg' AS image_url, 1 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `national_gates` WHERE slug='eastern-gate-source-of-the-nile');

INSERT IGNORE INTO `national_gates` (`name`,`slug`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'Southern Gate - Equator Zero Point, Kayabwe' AS name, 'southern-gate-equator-zero-point' AS slug, 'Kayabwe, Uganda' AS location, NULL AS leader_name,
    'A strategic spiritual gate representing balance and global connectivity.' AS spiritual_significance,
    'Psalm 24:1' AS scripture_ref, 'The earth is the LORD''s.' AS scripture_text,
    'Equator gate assignment for prophetic declarations and intercession.' AS description,
    JSON_ARRAY('Regular prayer missions','Prophetic declarations over nations','Spiritual mapping assignments') AS activities_json,
    './imgs/Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg' AS image_url, 2 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `national_gates` WHERE slug='southern-gate-equator-zero-point');

INSERT IGNORE INTO `national_gates` (`name`,`slug`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'Western Gate - Rwenzori Mountain Range' AS name, 'western-gate-rwenzori-mountains' AS slug, 'Rwenzori, Uganda' AS location, NULL AS leader_name,
    'The Mountains of the Moon, an ancient high place and territorial stronghold requiring intercession.' AS spiritual_significance,
    'Psalm 121:1' AS scripture_ref, 'I lift up my eyes to the mountains.' AS scripture_text,
    'Western gate intercession and mountain prayer expeditions.' AS description,
    JSON_ARRAY('Western Gate Conference','Mountain prayer expeditions','Altar establishment missions') AS activities_json,
    './imgs/rwenzori-high-mountain.jpg' AS image_url, 3 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `national_gates` WHERE slug='western-gate-rwenzori-mountains');

INSERT IGNORE INTO `national_gates` (`name`,`slug`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'Northern Gate - Agoro Hills, Lamwo District' AS name, 'northern-gate-agoro-hills' AS slug, 'Lamwo District, Uganda' AS location, NULL AS leader_name,
    'A border gate with South Sudan and a critical entry point for regional intercession.' AS spiritual_significance,
    'Isaiah 52:7' AS scripture_ref, 'How beautiful upon the mountains.' AS scripture_text,
    'Northern border gate intercession and mobilization.' AS description,
    JSON_ARRAY('Northern Gate Conference','Border intercession','Regional prayer mobilization') AS activities_json,
    './imgs/agoro-mountain.jpg' AS image_url, 4 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `national_gates` WHERE slug='northern-gate-agoro-hills');

-- Official verified international gates (from existing project seed, adapted to current schema)
INSERT IGNORE INTO `international_gates` (`name`,`slug`,`country`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`focus`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'South Sudan - Nile Gate' AS name, 'south-sudan-nile-gate' AS slug, 'South Sudan' AS country, 'South Sudan' AS location, 'Pr. Jok' AS leader_name,
    'Strategic gate covering the Nile corridor, with regular prayer meetings and intercession for the nation.' AS spiritual_significance,
    'Isaiah 52:7' AS scripture_ref, 'How beautiful upon the mountains.' AS scripture_text,
    'Nile corridor intercession for South Sudan.' AS description, 'Peace, healing and spiritual restoration.' AS focus,
    JSON_ARRAY('Nile corridor intercession','Prayer meetings for national peace','Altar establishment initiatives') AS activities_json,
    './imgs/South Sudan - Nile Gate.jpeg' AS image_url, 1 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `international_gates` WHERE slug='south-sudan-nile-gate');

INSERT IGNORE INTO `international_gates` (`name`,`slug`,`country`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`focus`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'Tanzania - Dar es Salaam Gate' AS name, 'tanzania-dar-es-salaam-gate' AS slug, 'Tanzania' AS country, 'Dar es Salaam' AS location, 'Prophetess Pamela' AS leader_name,
    'A coastal gate for regional intercession and prayer movements in Tanzania.' AS spiritual_significance,
    'Psalm 24:1' AS scripture_ref, 'The earth is the LORD''s.' AS scripture_text,
    'Coastal intercession and regional prayer movements.' AS description, 'Coastal intercession and regional prayer movements.' AS focus,
    JSON_ARRAY('Coastal intercession','Regional prayer movements','Leadership partnership') AS activities_json,
    './imgs/Tanzania - Dar es Salaam Gate.jpg' AS image_url, 2 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `international_gates` WHERE slug='tanzania-dar-es-salaam-gate');

INSERT IGNORE INTO `international_gates` (`name`,`slug`,`country`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`focus`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'Kenya - Malindi Gate' AS name, 'kenya-malindi-gate' AS slug, 'Kenya' AS country, 'Malindi' AS location, 'Pr. Dan Nganga' AS leader_name,
    'A maritime gate addressing coastal strongholds through prayer and altar ministry.' AS spiritual_significance,
    'Psalm 107:23-24' AS scripture_ref, 'They that go down to the sea in ships...' AS scripture_text,
    'Maritime gate intercession in Kenya.' AS description, 'Maritime gates and coastal strongholds.' AS focus,
    JSON_ARRAY('Maritime gate intercession','Prayer gatherings','Regional partnerships') AS activities_json,
    './imgs/Kenya - Malindi.webp' AS image_url, 3 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `international_gates` WHERE slug='kenya-malindi-gate');

INSERT IGNORE INTO `international_gates` (`name`,`slug`,`country`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`focus`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'Ethiopia - Asosa Gate' AS name, 'ethiopia-asosa-gate' AS slug, 'Ethiopia' AS country, 'Asosa' AS location, 'Pr. Sozi' AS leader_name,
    'An ancient gate region where intercession is raised for spiritual restoration and kingdom establishment.' AS spiritual_significance,
    'Isaiah 19:19' AS scripture_ref, 'In that day shall there be an altar to the LORD...' AS scripture_text,
    'Ancient gate intercession in Ethiopia.' AS description, 'Ancient gates and historical spiritual sites.' AS focus,
    JSON_ARRAY('Intercession for ancient gates','Prayer missions','Altar establishment') AS activities_json,
    './imgs/Ethiopia - Asosa.jpg' AS image_url, 4 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `international_gates` WHERE slug='ethiopia-asosa-gate');

INSERT IGNORE INTO `international_gates` (`name`,`slug`,`country`,`location`,`leader_name`,`spiritual_significance`,`scripture_ref`,`scripture_text`,`description`,`focus`,`activities_json`,`image_url`,`sort_order`,`is_active`,`created_at`,`updated_at`)
SELECT * FROM (
  SELECT 'DR Congo - Congo Gate' AS name, 'dr-congo-congo-gate' AS slug, 'DR Congo' AS country, 'Democratic Republic of Congo' AS location, 'Pastor Bahat' AS leader_name,
    'A territorial gate for intercession and altar restoration in Central Africa.' AS spiritual_significance,
    'Psalm 2:8' AS scripture_ref, 'Ask of me, and I shall give thee the heathen for thine inheritance...' AS scripture_text,
    'Territorial intercession and altar restoration in DR Congo.' AS description, 'Territorial intercession and altar restoration.' AS focus,
    JSON_ARRAY('Territorial intercession','Altar restoration','Cross-border prayer coordination') AS activities_json,
    './imgs/DR Congo-gate.jpg' AS image_url, 5 AS sort_order, 1 AS is_active, NOW() AS created_at, NOW() AS updated_at
) x WHERE NOT EXISTS (SELECT 1 FROM `international_gates` WHERE slug='dr-congo-congo-gate');

-- Official verified mission assignments (from existing project content, non-destructive)
INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Agoro Rock Hills, Lamwo' AS title, 'agoro-rock-hills-lamwo' AS slug, 'Lamwo District, Uganda' AS location, 'Northern Gate' AS gate, 'Mission Assignment' AS date_label, 'Border intercession at a critical northern gate, standing in prayer for Uganda and South Sudan.' AS description, JSON_ARRAY('Border intercession','Mountain prayer expeditions','Regional prayer mobilization') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/agoro-mountain.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='agoro-rock-hills-lamwo');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Mt. Rwenzori' AS title, 'mt-rwenzori' AS slug, 'Rwenzori Mountains, Uganda' AS location, 'Western Gate' AS gate, 'Mission Assignment' AS date_label, 'Prayer expedition to the Mountains of the Moon for territorial intercession and altar establishment.' AS description, JSON_ARRAY('Mountain prayer expeditions','Altar establishment','Prophetic declarations') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/rwenzori-high-mountain.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='mt-rwenzori');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Mt. Elgon, Wagagai Peak' AS title, 'mt-elgon-mission' AS slug, 'Mt. Elgon, Uganda' AS location, 'Eastern Region' AS gate, 'Mission Assignment' AS date_label, 'High-place intercession at Wagagai Peak, contending for regional transformation.' AS description, JSON_ARRAY('Mountain prayer expeditions','Territorial intercession','Altar establishment') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/Mountain-Elgon.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='mt-elgon-mission');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Migingo Island' AS title, 'migingo-island' AS slug, 'Lake Victoria' AS location, 'Lake Region' AS gate, 'Mission Assignment' AS date_label, 'Island evangelism and intercession addressing territorial and economic spiritual gates.' AS description, JSON_ARRAY('Island evangelism','Economic gate intercession','Prophetic prayer') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/Source-of-the-Nile-in-Uganda.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='migingo-island');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Nkonse Ssese Island' AS title, 'nkonse-ssese-island' AS slug, 'Ssese Islands, Uganda' AS location, 'Lake Region' AS gate, 'Mission Assignment' AS date_label, 'Prayer mission to the islands, dismantling strongholds and raising worship to God.' AS description, JSON_ARRAY('Island mission','Altar establishment','Intercessor mobilization') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/Ssese-Islands.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='nkonse-ssese-island');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Equator Zero Point' AS title, 'equator-zero-point' AS slug, 'Kayabwe, Uganda' AS location, 'Southern Gate' AS gate, 'Mission Assignment' AS date_label, 'Prophetic intercession at the equator line, a symbolic global gate of balance and connection.' AS description, JSON_ARRAY('Prophetic declarations','Spiritual mapping assignments','Gate intercession') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='equator-zero-point');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Hoima Oil Region, Kaiso' AS title, 'kaiso-hoima-oil-region' AS slug, 'Kaiso, Hoima, Uganda' AS location, 'Western Region' AS gate, 'Mission Assignment' AS date_label, 'Economic gate intercession over the oil region, praying for righteousness and godly stewardship.' AS description, JSON_ARRAY('Economic gate intercession','Territorial prayer','Prophetic declarations') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/west-nile-gate-pakwach.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='kaiso-hoima-oil-region');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'Moroto and Napak' AS title, 'moroto-napak' AS slug, 'Karamoja, Uganda' AS location, 'North Eastern Region' AS gate, 'Mission Assignment' AS date_label, 'Mission to Karamoja for intercession, peace, and spiritual restoration.' AS description, JSON_ARRAY('Regional intercession','Peace prayers','Community outreach') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/agoro-mountain.jpg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='moroto-napak');

INSERT IGNORE INTO `missions` (`title`,`slug`,`location`,`gate`,`date_label`,`description`,`highlights_json`,`lead_minister`,`cover_image_url`,`is_published`,`created_at`,`updated_at`)
SELECT * FROM (SELECT 'South Sudan Altar Parliament' AS title, 'south-sudan-altar-parliament' AS slug, 'South Sudan' AS location, 'International Gate' AS gate, 'Mission Assignment' AS date_label, 'Cross-border altar gathering for peace, reconciliation, and regional spiritual alignment.' AS description, JSON_ARRAY('Cross-border ministry','Peace and reconciliation prayers','Altar establishment') AS highlights_json, 'Evangelist Catherine Tagoboleka' AS lead_minister, './imgs/South Sudan - Nile Gate.jpeg' AS cover_image_url, 1 AS is_published, NOW() AS created_at, NOW() AS updated_at) x
WHERE NOT EXISTS (SELECT 1 FROM `missions` WHERE slug='south-sudan-altar-parliament');

-- Official verified event (from existing project seed; no invented dates)
INSERT IGNORE INTO `events` (`title`,`slug`,`description`,`location`,`start_date`,`is_featured`,`is_published`,`registration_enabled`,`is_paid`,`currency`,`created_at`,`updated_at`)
SELECT 'Prophetic Prayer Conference', 'prophetic-prayer-conference', 'Annual prophetic prayer gathering at the Source of the Nile for worship, teaching, and corporate intercession.', 'Source of the River Nile, Jinja', '2026-05-01', 1, 1, 1, 0, 'UGX', NOW(), NOW()
WHERE NOT EXISTS (SELECT 1 FROM `events` WHERE slug='prophetic-prayer-conference');

COMMIT;

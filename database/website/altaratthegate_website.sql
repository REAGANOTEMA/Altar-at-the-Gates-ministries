-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 24, 2026 at 05:48 AM
-- Server version: 10.11.19-MariaDB
-- PHP Version: 7.4.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `altaratthegate_website`
--

-- --------------------------------------------------------

--
-- Table structure for table `announcements`
--

CREATE TABLE `announcements` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `body` longtext NOT NULL,
  `category` varchar(80) DEFAULT 'announcement',
  `link` varchar(500) DEFAULT NULL,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `is_important` tinyint(1) NOT NULL DEFAULT 0,
  `published_at` datetime DEFAULT NULL,
  `created_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `chairs`
--

CREATE TABLE `chairs` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `role_name` varchar(80) NOT NULL,
  `sort_order` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chairs`
--

INSERT INTO `chairs` (`id`, `name`, `role_name`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Chairman, Board of Directors', 'board_chair', 10, 1, '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(2, 'Executive Committee Chair', 'committee_chair', 20, 1, '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(3, 'Assistant Chairperson', 'assistant_chair', 30, 1, '2026-12-24 14:17:16', '2026-12-24 14:47:57');

-- --------------------------------------------------------

--
-- Table structure for table `daily_words`
--

CREATE TABLE `daily_words` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `scripture_reference` varchar(255) DEFAULT NULL,
  `scripture_text` text DEFAULT NULL,
  `content` longtext NOT NULL,
  `author` varchar(180) DEFAULT NULL,
  `featured_image_url` varchar(500) DEFAULT NULL,
  `audio_url` varchar(500) DEFAULT NULL,
  `video_url` varchar(500) DEFAULT NULL,
  `prayer_points` text DEFAULT NULL,
  `published_at` datetime DEFAULT NULL,
  `status` enum('draft','review','published','archived') NOT NULL DEFAULT 'draft',
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `amen_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `created_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `daily_words`
--

INSERT INTO `daily_words` (`id`, `title`, `scripture_reference`, `scripture_text`, `content`, `author`, `featured_image_url`, `audio_url`, `video_url`, `prayer_points`, `published_at`, `status`, `is_featured`, `amen_count`, `created_by`, `created_at`, `updated_at`) VALUES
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

-- --------------------------------------------------------

--
-- Table structure for table `daily_word_comments`
--

CREATE TABLE `daily_word_comments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `daily_word_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `name` varchar(180) DEFAULT NULL,
  `email` varchar(180) DEFAULT NULL,
  `comment` text NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `daily_word_reactions`
--

CREATE TABLE `daily_word_reactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `daily_word_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `reaction_type` varchar(30) NOT NULL DEFAULT 'amen',
  `session_key` varchar(120) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `daily_word_reads`
--

CREATE TABLE `daily_word_reads` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `daily_word_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `session_key` varchar(120) DEFAULT NULL,
  `read_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `departments`
--

CREATE TABLE `departments` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `slug` varchar(120) NOT NULL,
  `sort_order` smallint(5) UNSIGNED NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `departments`
--

INSERT INTO `departments` (`id`, `name`, `slug`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'National Gates', 'national-gates', 10, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(2, 'International Gates', 'international-gates', 20, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(3, 'Events', 'events', 30, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(4, 'Missions', 'missions', 40, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(5, 'Daily Word', 'daily-word', 50, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(6, 'Communications', 'communications', 60, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(7, 'Prayer', 'prayer', 70, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(8, 'Finance', 'finance', 80, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(9, 'Media', 'media', 90, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16'),
(10, 'Content', 'content', 100, 1, '2026-12-24 14:17:16', '2026-12-24 14:17:16');

-- --------------------------------------------------------

--
-- Table structure for table `donations`
--

CREATE TABLE `donations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `donor_name` varchar(180) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(60) DEFAULT NULL,
  `country` varchar(120) DEFAULT NULL,
  `amount` decimal(12,2) NOT NULL,
  `currency` varchar(10) NOT NULL DEFAULT 'UGX',
  `purpose` varchar(255) DEFAULT NULL,
  `message` text DEFAULT NULL,
  `is_monthly` tinyint(1) NOT NULL DEFAULT 0,
  `is_anonymous` tinyint(1) NOT NULL DEFAULT 0,
  `consent` tinyint(1) NOT NULL DEFAULT 0,
  `status` varchar(40) NOT NULL DEFAULT 'pending',
  `merchant_reference` varchar(120) DEFAULT NULL,
  `order_tracking_id` varchar(120) DEFAULT NULL,
  `ipn_id` varchar(120) DEFAULT NULL,
  `payment_method` varchar(80) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `response_note` text DEFAULT NULL,
  `responded_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `donation_receipts`
--

CREATE TABLE `donation_receipts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `donation_id` bigint(20) UNSIGNED NOT NULL,
  `receipt_number` varchar(80) NOT NULL,
  `issued_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `events`
--

CREATE TABLE `events` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `description` longtext DEFAULT NULL,
  `location` varchar(255) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `end_date` date DEFAULT NULL,
  `start_time` time DEFAULT NULL,
  `end_time` time DEFAULT NULL,
  `banner_url` varchar(500) DEFAULT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `registration_enabled` tinyint(1) NOT NULL DEFAULT 0,
  `is_paid` tinyint(1) NOT NULL DEFAULT 0,
  `price` decimal(12,2) DEFAULT NULL,
  `currency` varchar(10) DEFAULT 'UGX',
  `capacity` int(10) UNSIGNED DEFAULT NULL,
  `template_key` varchar(80) DEFAULT NULL,
  `created_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `events`
--

INSERT INTO `events` (`id`, `title`, `slug`, `description`, `location`, `start_date`, `end_date`, `start_time`, `end_time`, `banner_url`, `is_featured`, `is_published`, `registration_enabled`, `is_paid`, `price`, `currency`, `capacity`, `template_key`, `created_by`, `created_at`, `updated_at`) VALUES
(1, 'Prophetic Prayer Conference', 'prophetic-prayer-conference', 'Annual prophetic prayer gathering at the Source of the Nile for worship, teaching, and corporate intercession.', 'Source of the River Nile, Jinja', '2026-05-01', NULL, NULL, NULL, NULL, 1, 1, 1, 0, NULL, 'UGX', NULL, NULL, NULL, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(2, 'May 2027 Prayer Conference', 'may-2027-prayer-conference', 'A featured prayer conference at the Source of the River Nile in Jinja, gathering intercessors for altar establishment and prayer movements from 3rd to 8th May 2027.', 'Source of River Nile, Jinja', '2027-05-03', '2027-05-08', NULL, NULL, NULL, 1, 1, 1, 0, NULL, 'UGX', NULL, 'may-2027', NULL, '2026-12-24 14:16:45', '2026-12-24 14:16:45');

-- --------------------------------------------------------

--
-- Table structure for table `event_comments`
--

CREATE TABLE `event_comments` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `event_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `name` varchar(180) DEFAULT NULL,
  `comment` text NOT NULL,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'approved',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `event_registrations`
--

CREATE TABLE `event_registrations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `event_id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `name` varchar(180) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(60) DEFAULT NULL,
  `country` varchar(120) DEFAULT NULL,
  `notes` text DEFAULT NULL,
  `status` enum('registered','confirmed','cancelled') NOT NULL DEFAULT 'registered',
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `hero_slides`
--

CREATE TABLE `hero_slides` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `subtitle` text DEFAULT NULL,
  `cta_primary_label` varchar(120) DEFAULT NULL,
  `cta_primary_link` varchar(255) DEFAULT NULL,
  `cta_secondary_label` varchar(120) DEFAULT NULL,
  `cta_secondary_link` varchar(255) DEFAULT NULL,
  `media_type` enum('image','video') NOT NULL DEFAULT 'image',
  `media_url` varchar(500) DEFAULT NULL,
  `fallback_image_url` varchar(500) DEFAULT NULL,
  `duration_ms` int(11) NOT NULL DEFAULT 7000,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `hero_slides`
--

INSERT INTO `hero_slides` (`id`, `title`, `subtitle`, `cta_primary_label`, `cta_primary_link`, `cta_secondary_label`, `cta_secondary_link`, `media_type`, `media_url`, `fallback_image_url`, `duration_ms`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.', 'A prayer-driven altar ministry raising intercessors, dismantling evil altars and establishing godly altars across Uganda and the nations.', 'Join the Prayer Movement', '/contact', 'Partner With Us', '/partner', 'image', './imgs/all-members-and-directors-group-images.jpeg', './imgs/all-members-and-directors-group-images.jpeg', 7000, 1, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(2, 'From the Source of the Nile to the Nations', 'Discover the prophetic and intercessory mandate of Altar at the Gates Ministries.', 'Explore Our Gates', '/gates/national', 'Discover Our Mission', '/about', 'image', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', 7000, 2, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(3, 'Raising a Generation of Intercessors', 'Join a global prayer movement committed to spiritual restoration and national transformation.', 'Join the Movement', '/contact', 'Upcoming Events', '/events', 'image', './imgs/altar-members-prayer-watchers.jpeg', './imgs/altar-members-prayer-watchers.jpeg', 7000, 3, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(4, 'Your Partnership Advances the Kingdom', 'Support territorial missions, altar restoration, intercessory training and global expansion.', 'Give Now', '/give', 'Become a Partner', '/partner', 'image', './imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg', './imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg', 7000, 4, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(5, 'Watch, Pray, and Stand at the Gates', 'Be part of prayer gatherings, teachings, and mission moments that carry the altar mandate.', 'Watch on YouTube', 'https://www.youtube.com/@AltarAttheGatesMinistries', 'Contact the Ministry', '/contact', 'image', './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg', './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg', 7000, 5, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(6, 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.', 'A prayer-driven altar ministry raising intercessors, dismantling evil altars and establishing godly altars across Uganda and the nations.', 'Join the Prayer Movement', '/contact', 'Partner With Us', '/partner', 'image', './imgs/all-members-and-directors-group-images.jpeg', './imgs/all-members-and-directors-group-images.jpeg', 7000, 1, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(7, 'From the Source of the Nile to the Nations', 'Discover the prophetic and intercessory mandate of Altar at the Gates Ministries.', 'Explore Our Gates', '/gates/national', 'Discover Our Mission', '/about', 'image', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', 7000, 2, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(8, 'Raising a Generation of Intercessors', 'Join a global prayer movement committed to spiritual restoration and national transformation.', 'Join the Movement', '/contact', 'Upcoming Events', '/events', 'image', './imgs/altar-members-prayer-watchers.jpeg', './imgs/altar-members-prayer-watchers.jpeg', 7000, 3, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(9, 'Your Partnership Advances the Kingdom', 'Support territorial missions, altar restoration, intercessory training and global expansion.', 'Give Now', '/give', 'Become a Partner', '/partner', 'image', './imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg', './imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg', 7000, 4, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(10, 'Watch, Pray, and Stand at the Gates', 'Be part of prayer gatherings, teachings, and mission moments that carry the altar mandate.', 'Watch on YouTube', 'https://www.youtube.com/@AltarAttheGatesMinistries', 'Contact the Ministry', '/contact', 'image', './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg', './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg', 7000, 5, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(11, 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.', 'A prayer-driven altar ministry raising intercessors, dismantling evil altars and establishing godly altars across Uganda and the nations.', 'Join the Prayer Movement', '/contact', 'Partner With Us', '/partner', 'image', './imgs/all-members-and-directors-group-images.jpeg', './imgs/all-members-and-directors-group-images.jpeg', 7000, 1, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(12, 'From the Source of the Nile to the Nations', 'Discover the prophetic and intercessory mandate of Altar at the Gates Ministries.', 'Explore Our Gates', '/gates/national', 'Discover Our Mission', '/about', 'image', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', 7000, 2, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(13, 'Raising a Generation of Intercessors', 'Join a global prayer movement committed to spiritual restoration and national transformation.', 'Join the Movement', '/contact', 'Upcoming Events', '/events', 'image', './imgs/altar-members-prayer-watchers.jpeg', './imgs/altar-members-prayer-watchers.jpeg', 7000, 3, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(14, 'Your Partnership Advances the Kingdom', 'Support territorial missions, altar restoration, intercessory training and global expansion.', 'Give Now', '/give', 'Become a Partner', '/partner', 'image', './imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg', './imgs/two-members-holding-banner-arise-uganda-arise-africa-this-is-the-time.jpeg', 7000, 4, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(15, 'Watch, Pray, and Stand at the Gates', 'Be part of prayer gatherings, teachings, and mission moments that carry the altar mandate.', 'Watch on YouTube', 'https://www.youtube.com/@AltarAttheGatesMinistries', 'Contact the Ministry', '/contact', 'image', './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg', './imgs/vision-bearer-preaching-to-prayer-wariors.jpeg', 7000, 5, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08');

-- --------------------------------------------------------

--
-- Table structure for table `international_gates`
--

CREATE TABLE `international_gates` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `country` varchar(120) DEFAULT NULL,
  `leader_name` varchar(180) DEFAULT NULL,
  `spiritual_significance` text DEFAULT NULL,
  `scripture_ref` varchar(180) DEFAULT NULL,
  `scripture_text` text DEFAULT NULL,
  `description` longtext DEFAULT NULL,
  `activities_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`activities_json`)),
  `focus` varchar(255) DEFAULT NULL,
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `international_gates`
--

INSERT INTO `international_gates` (`id`, `name`, `slug`, `location`, `country`, `leader_name`, `spiritual_significance`, `scripture_ref`, `scripture_text`, `description`, `activities_json`, `focus`, `image_url`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'South Sudan - Nile Gate', 'south-sudan-nile-gate', 'South Sudan', 'South Sudan', 'Pr. Jok', 'Strategic gate covering the Nile corridor, with regular prayer meetings and intercession for the nation.', 'Isaiah 52:7', 'How beautiful upon the mountains.', 'Nile corridor intercession for South Sudan.', '[\"Nile corridor intercession\", \"Prayer meetings for national peace\", \"Altar establishment initiatives\"]', 'Peace, healing and spiritual restoration.', './imgs/South Sudan - Nile Gate.jpeg', 1, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(2, 'Tanzania - Dar es Salaam Gate', 'tanzania-dar-es-salaam-gate', 'Dar es Salaam', 'Tanzania', 'Prophetess Pamela', 'A coastal gate for regional intercession and prayer movements in Tanzania.', 'Psalm 24:1', 'The earth is the LORD\'s.', 'Coastal intercession and regional prayer movements.', '[\"Coastal intercession\", \"Regional prayer movements\", \"Leadership partnership\"]', 'Coastal intercession and regional prayer movements.', './imgs/Tanzania - Dar es Salaam Gate.jpg', 2, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(3, 'Kenya - Malindi Gate', 'kenya-malindi-gate', 'Malindi', 'Kenya', 'Pr. Dan Nganga', 'A maritime gate addressing coastal strongholds through prayer and altar ministry.', 'Psalm 107:23-24', 'They that go down to the sea in ships...', 'Maritime gate intercession in Kenya.', '[\"Maritime gate intercession\", \"Prayer gatherings\", \"Regional partnerships\"]', 'Maritime gates and coastal strongholds.', './imgs/Kenya - Malindi.webp', 3, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(4, 'Ethiopia - Asosa Gate', 'ethiopia-asosa-gate', 'Asosa', 'Ethiopia', 'Pr. Sozi', 'An ancient gate region where intercession is raised for spiritual restoration and kingdom establishment.', 'Isaiah 19:19', 'In that day shall there be an altar to the LORD...', 'Ancient gate intercession in Ethiopia.', '[\"Intercession for ancient gates\", \"Prayer missions\", \"Altar establishment\"]', 'Ancient gates and historical spiritual sites.', './imgs/Ethiopia - Asosa.jpg', 4, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(5, 'DR Congo - Congo Gate', 'dr-congo-congo-gate', 'Democratic Republic of Congo', 'DR Congo', 'Pastor Bahat', 'A territorial gate for intercession and altar restoration in Central Africa.', 'Psalm 2:8', 'Ask of me, and I shall give thee the heathen for thine inheritance...', 'Territorial intercession and altar restoration in DR Congo.', '[\"Territorial intercession\", \"Altar restoration\", \"Cross-border prayer coordination\"]', 'Territorial intercession and altar restoration.', './imgs/DR Congo-gate.jpg', 5, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54');

-- --------------------------------------------------------

--
-- Table structure for table `leadership_members`
--

CREATE TABLE `leadership_members` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `title` varchar(255) DEFAULT NULL,
  `role_category` enum('executive','board','national_gate','international_gate','staff','other') NOT NULL DEFAULT 'executive',
  `bio` text DEFAULT NULL,
  `photo_url` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `leadership_members`
--

INSERT INTO `leadership_members` (`id`, `name`, `title`, `role_category`, `bio`, `photo_url`, `sort_order`, `is_published`, `created_at`, `updated_at`) VALUES
(1, 'Evangelist Catherine Miriam Atiang Tagoboleka', 'Executive Director / Vision Bearer / Founder', 'executive', 'Evangelist Catherine Miriam Atiang Tagoboleka is the Vision Bearer and Executive Director of Altar at the Gates Ministries Uganda. In 2015, she received a divine instruction to deal with spiritual gates and evil altars. The ministry was founded in 2016 and officially launched in 2017 at the Source of the River Nile in Jinja, Uganda.', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', 1, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(2, 'Pastor Samuel Ogwang', 'Personal Assistant to the Executive Director / Board Member', 'board', 'Provides administrative and ministry support to the Executive Director and serves on the Board of Directors.', './imgs/team-group-photo.jpg', 2, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(3, 'Pastor Ben Onono', 'Board Member', 'board', 'Board member serving the ministry mission and governance.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.46 AM.jpeg', 3, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(4, 'Pr. Nassaka', 'Director, Women Affairs', 'executive', 'Leads women ministry affairs and intercessory mobilization.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM (1).jpeg', 4, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(5, 'Pr. Nyago', 'Board Member', 'board', 'Board member supporting prayer missions and ministry oversight.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM.jpeg', 5, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(6, 'Pastor Ongia Joel', 'Board Member', 'board', 'Board member supporting the ministry mandate.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.48 AM.jpeg', 6, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(7, 'Pr. Mulungi', 'Chairman, Board of Directors / Patron, Southern Gate (Equator)', 'board', 'Provides board leadership and spiritual oversight for the Southern Gate assignment.', './imgs/chairman-board-of-directors-pr-mulungi.jpeg', 7, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(8, 'Pr. Francis Eligu', 'Chairman, Youths on Mission (DSM-A on Eagle\'s Wings)', 'executive', 'Leads youth mobilization and mission engagement.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.56.31 AM.jpeg', 8, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(9, 'Pr. Andrew Wakabi', 'Executive Chairman of Committee / Patron, Northern Gate (Agoro)', 'executive', 'Leads executive committee operations and supports the Northern Gate mandate.', './imgs/executive-chairman-of-committee-pr-wakabi.jpeg', 9, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(10, 'Pr. Nyaketcho Grace', 'Assistant Chairperson', 'executive', 'Supports executive committee leadership and ministry coordination.', './imgs/assistant-chairman-committee.jpeg', 10, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(11, 'Mr. Malvin', 'Treasurer', 'executive', 'Oversees ministry treasury administration with accountability.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.44 AM.jpeg', 11, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(12, 'Pr. Beatrice Okia', 'Publicity / Secretary', 'executive', 'Handles ministry publicity and secretarial coordination.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.45 AM.jpeg', 12, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(13, 'Pr. Oketcho Ephraim', 'Intercessor / Coordinator, Busoga Region / Northern Gate Overseer', 'national_gate', 'Coordinates Busoga region intercession and supports Northern Gate assignments.', './imgs/busoga-region-leader-eastern gate.jpeg', 13, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(14, 'Mr. David', 'Intercessor, Busoga Region', 'national_gate', 'Serves as an intercessor in Busoga region.', './imgs/david-busoga-gate-leader.jpeg', 14, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(15, 'Apostle Michael & Wife', 'In-charge, Eastern Gate', 'national_gate', 'Leads Eastern Gate ministry activities at the Source of the River Nile.', './imgs/apostle-micheal-eastern-gate-and-wife.jpeg', 15, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(16, 'Pastor Julius Ibu', 'In-charge, Western Gate', 'national_gate', 'Leads Western Gate ministry activities.', './imgs/pastor-ulius-western-gate.jpeg', 16, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(17, 'Pr. Jok', 'South Sudan / Nile Gate', 'international_gate', 'International gate leader for South Sudan.', './imgs/South-Sudan-Juba.jpg', 20, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(18, 'Prophetess Pamela', 'Tanzania / Dar es Salaam Gate', 'international_gate', 'International gate leader for Tanzania.', './imgs/Dar-el-salaam.jpg', 21, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(19, 'Pr. Dan Nganga', 'Kenya / Malindi Gate', 'international_gate', 'International gate leader for Kenya.', './imgs/Mombasa kenya.jpg', 22, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(20, 'Pr. Sozi', 'Ethiopia / Asosa Gate', 'international_gate', 'International gate leader for Ethiopia.', './imgs/addis ababa.jpg', 23, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(21, 'Pastor Bahat', 'DR Congo / Congo Gate', 'international_gate', 'International gate leader for DR Congo.', './imgs/DR Congo.jpg', 24, 1, '2026-12-24 00:18:02', '2026-12-24 00:18:02'),
(22, 'Evangelist Catherine Miriam Atiang Tagoboleka', 'Executive Director / Vision Bearer / Founder', 'executive', 'Evangelist Catherine Miriam Atiang Tagoboleka is the Vision Bearer and Executive Director of Altar at the Gates Ministries Uganda. In 2015, she received a divine instruction to deal with spiritual gates and evil altars. The ministry was founded in 2016 and officially launched in 2017 at the Source of the River Nile in Jinja, Uganda.', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', 1, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(23, 'Pastor Samuel Ogwang', 'Personal Assistant to the Executive Director / Board Member', 'board', 'Provides administrative and ministry support to the Executive Director and serves on the Board of Directors.', './imgs/team-group-photo.jpg', 2, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(24, 'Pastor Ben Onono', 'Board Member', 'board', 'Board member serving the ministry mission and governance.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.46 AM.jpeg', 3, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(25, 'Pr. Nassaka', 'Director, Women Affairs', 'executive', 'Leads women ministry affairs and intercessory mobilization.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM (1).jpeg', 4, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(26, 'Pr. Nyago', 'Board Member', 'board', 'Board member supporting prayer missions and ministry oversight.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM.jpeg', 5, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(27, 'Pastor Ongia Joel', 'Board Member', 'board', 'Board member supporting the ministry mandate.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.48 AM.jpeg', 6, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(28, 'Pr. Mulungi', 'Chairman, Board of Directors / Patron, Southern Gate (Equator)', 'board', 'Provides board leadership and spiritual oversight for the Southern Gate assignment.', './imgs/chairman-board-of-directors-pr-mulungi.jpeg', 7, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(29, 'Pr. Francis Eligu', 'Chairman, Youths on Mission (DSM-A on Eagle\'s Wings)', 'executive', 'Leads youth mobilization and mission engagement.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.56.31 AM.jpeg', 8, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(30, 'Pr. Andrew Wakabi', 'Executive Chairman of Committee / Patron, Northern Gate (Agoro)', 'executive', 'Leads executive committee operations and supports the Northern Gate mandate.', './imgs/executive-chairman-of-committee-pr-wakabi.jpeg', 9, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(31, 'Pr. Nyaketcho Grace', 'Assistant Chairperson', 'executive', 'Supports executive committee leadership and ministry coordination.', './imgs/assistant-chairman-committee.jpeg', 10, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(32, 'Mr. Malvin', 'Treasurer', 'executive', 'Oversees ministry treasury administration with accountability.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.44 AM.jpeg', 11, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(33, 'Pr. Beatrice Okia', 'Publicity / Secretary', 'executive', 'Handles ministry publicity and secretarial coordination.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.45 AM.jpeg', 12, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(34, 'Pr. Oketcho Ephraim', 'Intercessor / Coordinator, Busoga Region / Northern Gate Overseer', 'national_gate', 'Coordinates Busoga region intercession and supports Northern Gate assignments.', './imgs/busoga-region-leader-eastern gate.jpeg', 13, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(35, 'Mr. David', 'Intercessor, Busoga Region', 'national_gate', 'Serves as an intercessor in Busoga region.', './imgs/david-busoga-gate-leader.jpeg', 14, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(36, 'Apostle Michael & Wife', 'In-charge, Eastern Gate', 'national_gate', 'Leads Eastern Gate ministry activities at the Source of the River Nile.', './imgs/apostle-micheal-eastern-gate-and-wife.jpeg', 15, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(37, 'Pastor Julius Ibu', 'In-charge, Western Gate', 'national_gate', 'Leads Western Gate ministry activities.', './imgs/pastor-ulius-western-gate.jpeg', 16, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(38, 'Pr. Jok', 'South Sudan / Nile Gate', 'international_gate', 'International gate leader for South Sudan.', './imgs/South-Sudan-Juba.jpg', 20, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(39, 'Prophetess Pamela', 'Tanzania / Dar es Salaam Gate', 'international_gate', 'International gate leader for Tanzania.', './imgs/Dar-el-salaam.jpg', 21, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(40, 'Pr. Dan Nganga', 'Kenya / Malindi Gate', 'international_gate', 'International gate leader for Kenya.', './imgs/Mombasa kenya.jpg', 22, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(41, 'Pr. Sozi', 'Ethiopia / Asosa Gate', 'international_gate', 'International gate leader for Ethiopia.', './imgs/addis ababa.jpg', 23, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(42, 'Pastor Bahat', 'DR Congo / Congo Gate', 'international_gate', 'International gate leader for DR Congo.', './imgs/DR Congo.jpg', 24, 1, '2026-12-24 00:31:08', '2026-12-24 00:31:08'),
(43, 'Evangelist Catherine Miriam Atiang Tagoboleka', 'Executive Director / Vision Bearer / Founder', 'executive', 'Evangelist Catherine Miriam Atiang Tagoboleka is the Vision Bearer and Executive Director of Altar at the Gates Ministries Uganda. In 2015, she received a divine instruction to deal with spiritual gates and evil altars. The ministry was founded in 2016 and officially launched in 2017 at the Source of the River Nile in Jinja, Uganda.', './imgs/vision-bearer-teaching-intercessors-also-use-this-image-because-it-is-the-best-of-her.jpeg', 1, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(44, 'Pastor Samuel Ogwang', 'Personal Assistant to the Executive Director / Board Member', 'board', 'Provides administrative and ministry support to the Executive Director and serves on the Board of Directors.', './imgs/team-group-photo.jpg', 2, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(45, 'Pastor Ben Onono', 'Board Member', 'board', 'Board member serving the ministry mission and governance.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.46 AM.jpeg', 3, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(46, 'Pr. Nassaka', 'Director, Women Affairs', 'executive', 'Leads women ministry affairs and intercessory mobilization.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM (1).jpeg', 4, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(47, 'Pr. Nyago', 'Board Member', 'board', 'Board member supporting prayer missions and ministry oversight.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.47 AM.jpeg', 5, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(48, 'Pastor Ongia Joel', 'Board Member', 'board', 'Board member supporting the ministry mandate.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.48 AM.jpeg', 6, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(49, 'Pr. Mulungi', 'Chairman, Board of Directors / Patron, Southern Gate (Equator)', 'board', 'Provides board leadership and spiritual oversight for the Southern Gate assignment.', './imgs/chairman-board-of-directors-pr-mulungi.jpeg', 7, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(50, 'Pr. Francis Eligu', 'Chairman, Youths on Mission (DSM-A on Eagle\'s Wings)', 'executive', 'Leads youth mobilization and mission engagement.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.56.31 AM.jpeg', 8, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(51, 'Pr. Andrew Wakabi', 'Executive Chairman of Committee / Patron, Northern Gate (Agoro)', 'executive', 'Leads executive committee operations and supports the Northern Gate mandate.', './imgs/executive-chairman-of-committee-pr-wakabi.jpeg', 9, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(52, 'Pr. Nyaketcho Grace', 'Assistant Chairperson', 'executive', 'Supports executive committee leadership and ministry coordination.', './imgs/assistant-chairman-committee.jpeg', 10, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(53, 'Mr. Malvin', 'Treasurer', 'executive', 'Oversees ministry treasury administration with accountability.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.44 AM.jpeg', 11, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(54, 'Pr. Beatrice Okia', 'Publicity / Secretary', 'executive', 'Handles ministry publicity and secretarial coordination.', './imgs/committee/WhatsApp Image 2026-05-08 at 11.54.45 AM.jpeg', 12, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(55, 'Pr. Oketcho Ephraim', 'Intercessor / Coordinator, Busoga Region / Northern Gate Overseer', 'national_gate', 'Coordinates Busoga region intercession and supports Northern Gate assignments.', './imgs/busoga-region-leader-eastern gate.jpeg', 13, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(56, 'Mr. David', 'Intercessor, Busoga Region', 'national_gate', 'Serves as an intercessor in Busoga region.', './imgs/david-busoga-gate-leader.jpeg', 14, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(57, 'Apostle Michael & Wife', 'In-charge, Eastern Gate', 'national_gate', 'Leads Eastern Gate ministry activities at the Source of the River Nile.', './imgs/apostle-micheal-eastern-gate-and-wife.jpeg', 15, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(58, 'Pastor Julius Ibu', 'In-charge, Western Gate', 'national_gate', 'Leads Western Gate ministry activities.', './imgs/pastor-ulius-western-gate.jpeg', 16, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(59, 'Pr. Jok', 'South Sudan / Nile Gate', 'international_gate', 'International gate leader for South Sudan.', './imgs/South-Sudan-Juba.jpg', 20, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(60, 'Prophetess Pamela', 'Tanzania / Dar es Salaam Gate', 'international_gate', 'International gate leader for Tanzania.', './imgs/Dar-el-salaam.jpg', 21, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(61, 'Pr. Dan Nganga', 'Kenya / Malindi Gate', 'international_gate', 'International gate leader for Kenya.', './imgs/Mombasa kenya.jpg', 22, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(62, 'Pr. Sozi', 'Ethiopia / Asosa Gate', 'international_gate', 'International gate leader for Ethiopia.', './imgs/addis ababa.jpg', 23, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08'),
(63, 'Pastor Bahat', 'DR Congo / Congo Gate', 'international_gate', 'International gate leader for DR Congo.', './imgs/DR Congo.jpg', 24, 1, '2026-12-24 01:02:08', '2026-12-24 01:02:08');

-- --------------------------------------------------------

--
-- Table structure for table `login_attempts`
--

CREATE TABLE `login_attempts` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `identifier` varchar(190) NOT NULL,
  `ip_address` varchar(64) DEFAULT NULL,
  `attempted_at` datetime NOT NULL,
  `successful` tinyint(1) NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `media_assets`
--

CREATE TABLE `media_assets` (
  `id` int(10) UNSIGNED NOT NULL,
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
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `media_library`
--

CREATE TABLE `media_library` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `file_name` varchar(255) NOT NULL,
  `file_path` varchar(500) NOT NULL,
  `file_url` varchar(500) NOT NULL,
  `mime_type` varchar(120) DEFAULT NULL,
  `file_size` bigint(20) UNSIGNED DEFAULT NULL,
  `media_type` enum('image','video','document','audio','other') NOT NULL DEFAULT 'image',
  `alt_text` varchar(255) DEFAULT NULL,
  `category` varchar(120) DEFAULT NULL,
  `uploaded_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ministry_settings`
--

CREATE TABLE `ministry_settings` (
  `id` int(10) UNSIGNED NOT NULL,
  `setting_key` varchar(120) NOT NULL,
  `setting_value` text DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ministry_settings`
--

INSERT INTO `ministry_settings` (`id`, `setting_key`, `setting_value`, `updated_at`, `created_at`) VALUES
(1, 'ministry_name', 'Altar at the Gates Ministries Uganda', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(2, 'tagline', 'Restoring Godly Altars. Redeeming Gates. Transforming Nations.', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(3, 'email', 'altaratthegatesministries@gmail.com', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(4, 'phone_primary', '+256 787 427 243', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(5, 'phone_secondary', '+256 752 205 423', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(6, 'address', 'P.O. Box 134366, Kampala, Uganda, East Africa', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(7, 'headquarters', 'Source of the River Nile, Jinja, Uganda', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(8, 'youtube_url', 'https://www.youtube.com/@AltarAttheGatesMinistries', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(9, 'facebook_url', '', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(10, 'instagram_url', '', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(11, 'x_url', '', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(12, 'verse_ref', 'Isaiah 19:19', '2026-12-24 01:02:08', '2026-12-24 00:18:02'),
(13, 'verse_text', 'In that day shall there be an altar to the LORD in the midst of the land of Egypt, and a pillar at the border thereof to the LORD.', '2026-12-24 01:02:08', '2026-12-24 00:18:02');

-- --------------------------------------------------------

--
-- Table structure for table `missions`
--

CREATE TABLE `missions` (
  `id` int(10) UNSIGNED NOT NULL,
  `title` varchar(255) NOT NULL,
  `slug` varchar(255) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `gate` varchar(255) DEFAULT NULL,
  `date_label` varchar(120) DEFAULT NULL,
  `start_date` date DEFAULT NULL,
  `description` longtext DEFAULT NULL,
  `highlights_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`highlights_json`)),
  `lead_minister` varchar(180) DEFAULT NULL,
  `cover_image_url` varchar(500) DEFAULT NULL,
  `gallery_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`gallery_json`)),
  `is_published` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `missions`
--

INSERT INTO `missions` (`id`, `title`, `slug`, `location`, `gate`, `date_label`, `start_date`, `description`, `highlights_json`, `lead_minister`, `cover_image_url`, `gallery_json`, `is_published`, `created_at`, `updated_at`) VALUES
(1, 'Agoro Rock Hills, Lamwo', 'agoro-rock-hills-lamwo', 'Lamwo District, Uganda', 'Northern Gate', 'Mission Assignment', NULL, 'Border intercession at a critical northern gate, standing in prayer for Uganda and South Sudan.', '[\"Border intercession\", \"Mountain prayer expeditions\", \"Regional prayer mobilization\"]', 'Evangelist Catherine Tagoboleka', './imgs/agoro-mountain.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(2, 'Mt. Rwenzori', 'mt-rwenzori', 'Rwenzori Mountains, Uganda', 'Western Gate', 'Mission Assignment', NULL, 'Prayer expedition to the Mountains of the Moon for territorial intercession and altar establishment.', '[\"Mountain prayer expeditions\", \"Altar establishment\", \"Prophetic declarations\"]', 'Evangelist Catherine Tagoboleka', './imgs/rwenzori-high-mountain.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(3, 'Mt. Elgon, Wagagai Peak', 'mt-elgon-mission', 'Mt. Elgon, Uganda', 'Eastern Region', 'Mission Assignment', NULL, 'High-place intercession at Wagagai Peak, contending for regional transformation.', '[\"Mountain prayer expeditions\", \"Territorial intercession\", \"Altar establishment\"]', 'Evangelist Catherine Tagoboleka', './imgs/Mountain-Elgon.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(4, 'Migingo Island', 'migingo-island', 'Lake Victoria', 'Lake Region', 'Mission Assignment', NULL, 'Island evangelism and intercession addressing territorial and economic spiritual gates.', '[\"Island evangelism\", \"Economic gate intercession\", \"Prophetic prayer\"]', 'Evangelist Catherine Tagoboleka', './imgs/Source-of-the-Nile-in-Uganda.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(5, 'Nkonse Ssese Island', 'nkonse-ssese-island', 'Ssese Islands, Uganda', 'Lake Region', 'Mission Assignment', NULL, 'Prayer mission to the islands, dismantling strongholds and raising worship to God.', '[\"Island mission\", \"Altar establishment\", \"Intercessor mobilization\"]', 'Evangelist Catherine Tagoboleka', './imgs/Ssese-Islands.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(6, 'Equator Zero Point', 'equator-zero-point', 'Kayabwe, Uganda', 'Southern Gate', 'Mission Assignment', NULL, 'Prophetic intercession at the equator line, a symbolic global gate of balance and connection.', '[\"Prophetic declarations\", \"Spiritual mapping assignments\", \"Gate intercession\"]', 'Evangelist Catherine Tagoboleka', './imgs/Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(7, 'Hoima Oil Region, Kaiso', 'kaiso-hoima-oil-region', 'Kaiso, Hoima, Uganda', 'Western Region', 'Mission Assignment', NULL, 'Economic gate intercession over the oil region, praying for righteousness and godly stewardship.', '[\"Economic gate intercession\", \"Territorial prayer\", \"Prophetic declarations\"]', 'Evangelist Catherine Tagoboleka', './imgs/west-nile-gate-pakwach.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(8, 'Moroto and Napak', 'moroto-napak', 'Karamoja, Uganda', 'North Eastern Region', 'Mission Assignment', NULL, 'Mission to Karamoja for intercession, peace, and spiritual restoration.', '[\"Regional intercession\", \"Peace prayers\", \"Community outreach\"]', 'Evangelist Catherine Tagoboleka', './imgs/agoro-mountain.jpg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(9, 'South Sudan Altar Parliament', 'south-sudan-altar-parliament', 'South Sudan', 'International Gate', 'Mission Assignment', NULL, 'Cross-border altar gathering for peace, reconciliation, and regional spiritual alignment.', '[\"Cross-border ministry\", \"Peace and reconciliation prayers\", \"Altar establishment\"]', 'Evangelist Catherine Tagoboleka', './imgs/South Sudan - Nile Gate.jpeg', NULL, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54');

-- --------------------------------------------------------

--
-- Table structure for table `national_gates`
--

CREATE TABLE `national_gates` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `slug` varchar(180) NOT NULL,
  `location` varchar(255) DEFAULT NULL,
  `leader_name` varchar(180) DEFAULT NULL,
  `spiritual_significance` text DEFAULT NULL,
  `scripture_ref` varchar(180) DEFAULT NULL,
  `scripture_text` text DEFAULT NULL,
  `description` longtext DEFAULT NULL,
  `activities_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`activities_json`)),
  `image_url` varchar(500) DEFAULT NULL,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `national_gates`
--

INSERT INTO `national_gates` (`id`, `name`, `slug`, `location`, `leader_name`, `spiritual_significance`, `scripture_ref`, `scripture_text`, `description`, `activities_json`, `image_url`, `sort_order`, `is_active`, `created_at`, `updated_at`) VALUES
(1, 'Eastern Gate - Source of the River Nile', 'eastern-gate-source-of-the-nile', 'Jinja, Uganda', NULL, 'The birthplace of the ministry and headquarters altar. A strategic entry point for East Africa.', 'Psalm 87:7', 'All my springs are in you.', 'Headquarters altar and prayer center at the Source of the River Nile.', '[\"Biannual prayer conferences in May and November\", \"Headquarters altar maintenance\", \"Intercessor training center\"]', './imgs/source-of-the-River-Nile.jpg', 1, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(2, 'Southern Gate - Equator Zero Point, Kayabwe', 'southern-gate-equator-zero-point', 'Kayabwe, Uganda', NULL, 'A strategic spiritual gate representing balance and global connectivity.', 'Psalm 24:1', 'The earth is the LORD\'s.', 'Equator gate assignment for prophetic declarations and intercession.', '[\"Regular prayer missions\", \"Prophetic declarations over nations\", \"Spiritual mapping assignments\"]', './imgs/Uganda_Equator_at_Kikorongo_equator_line_in_Kasese_District_02.jpg', 2, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(3, 'Western Gate - Rwenzori Mountain Range', 'western-gate-rwenzori-mountains', 'Rwenzori, Uganda', NULL, 'The Mountains of the Moon, an ancient high place and territorial stronghold requiring intercession.', 'Psalm 121:1', 'I lift up my eyes to the mountains.', 'Western gate intercession and mountain prayer expeditions.', '[\"Western Gate Conference\", \"Mountain prayer expeditions\", \"Altar establishment missions\"]', './imgs/rwenzori-high-mountain.jpg', 3, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54'),
(4, 'Northern Gate - Agoro Hills, Lamwo District', 'northern-gate-agoro-hills', 'Lamwo District, Uganda', NULL, 'A border gate with South Sudan and a critical entry point for regional intercession.', 'Isaiah 52:7', 'How beautiful upon the mountains.', 'Northern border gate intercession and mobilization.', '[\"Northern Gate Conference\", \"Border intercession\", \"Regional prayer mobilization\"]', './imgs/agoro-mountain.jpg', 4, 1, '2026-12-24 08:02:54', '2026-12-24 08:02:54');

-- --------------------------------------------------------

--
-- Table structure for table `newsletter_subscribers`
--

CREATE TABLE `newsletter_subscribers` (
  `id` int(10) UNSIGNED NOT NULL,
  `email` varchar(180) NOT NULL,
  `name` varchar(180) DEFAULT NULL,
  `status` enum('active','unsubscribed') NOT NULL DEFAULT 'active',
  `source` varchar(80) DEFAULT 'website',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notifications`
--

CREATE TABLE `notifications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `role_name` varchar(80) DEFAULT NULL,
  `type` varchar(80) NOT NULL,
  `title` varchar(255) NOT NULL,
  `body` text DEFAULT NULL,
  `link` varchar(500) DEFAULT NULL,
  `is_read` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  `read_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `notification_reads`
--

CREATE TABLE `notification_reads` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `notification_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `read_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payment_transactions`
--

CREATE TABLE `payment_transactions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `donation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `merchant_reference` varchar(120) DEFAULT NULL,
  `order_tracking_id` varchar(120) DEFAULT NULL,
  `status` varchar(40) DEFAULT NULL,
  `payment_method` varchar(80) DEFAULT NULL,
  `raw_response` longtext DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `amount` decimal(12,2) DEFAULT NULL,
  `currency` varchar(10) DEFAULT NULL,
  `provider` varchar(40) DEFAULT NULL,
  `raw_request` longtext DEFAULT NULL,
  `raw_status_response` longtext DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `payment_webhooks`
--

CREATE TABLE `payment_webhooks` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `provider` varchar(40) DEFAULT NULL,
  `order_tracking_id` varchar(120) DEFAULT NULL,
  `merchant_reference` varchar(120) DEFAULT NULL,
  `notification_type` varchar(80) DEFAULT NULL,
  `payload` longtext DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `permissions`
--

CREATE TABLE `permissions` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(120) NOT NULL,
  `label` varchar(180) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `permissions`
--

INSERT INTO `permissions` (`id`, `name`, `label`, `created_at`) VALUES
(1, 'manage_users', 'Manage users', '2026-12-24 14:17:16'),
(2, 'manage_content', 'Manage content', '2026-12-24 14:17:16'),
(3, 'manage_events', 'Manage events', '2026-12-24 14:17:16'),
(4, 'manage_daily_words', 'Manage daily words', '2026-12-24 14:17:16'),
(5, 'manage_media', 'Manage media', '2026-12-24 14:17:16'),
(6, 'manage_communications', 'Manage communications', '2026-12-24 14:17:16'),
(7, 'view_donations', 'View donations', '2026-12-24 14:17:16'),
(8, 'manage_settings', 'Manage settings', '2026-12-24 14:17:16'),
(9, 'view_reports', 'View reports', '2026-12-24 14:17:16');

-- --------------------------------------------------------

--
-- Table structure for table `roles`
--

CREATE TABLE `roles` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(80) NOT NULL,
  `label` varchar(120) NOT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `roles`
--

INSERT INTO `roles` (`id`, `name`, `label`, `created_at`, `updated_at`) VALUES
(1, 'member', 'Registered Member', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(2, 'super_admin', 'Super Administrator', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(3, 'founder', 'Founder / Vision Bearer', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(4, 'executive_director', 'Executive Director', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(5, 'board_member', 'Board Member', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(6, 'board_chair', 'Chairman, Board of Directors', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(7, 'committee_chair', 'Executive Committee Chair', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(8, 'assistant_chair', 'Assistant Chairperson', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(9, 'ministry_admin', 'Ministry Administrator', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(10, 'national_gate_coordinator', 'National Gate Coordinator', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(11, 'international_gate_coordinator', 'International Gate Coordinator', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(12, 'events_manager', 'Events Manager', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(13, 'missions_manager', 'Missions Manager', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(14, 'daily_word_editor', 'Daily Word Editor', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(15, 'communications_officer', 'Communications Officer', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(16, 'prayer_coordinator', 'Prayer Coordinator', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(17, 'finance_officer', 'Finance Officer', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(18, 'accountant', 'Accountant', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(19, 'media_manager', 'Media Manager', '2026-12-24 14:17:16', '2026-12-24 14:47:57'),
(20, 'content_editor', 'Content Editor', '2026-12-24 14:17:16', '2026-12-24 14:47:57');

-- --------------------------------------------------------

--
-- Table structure for table `role_permissions`
--

CREATE TABLE `role_permissions` (
  `role_id` int(10) UNSIGNED NOT NULL,
  `permission_id` int(10) UNSIGNED NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `role_permissions`
--

INSERT INTO `role_permissions` (`role_id`, `permission_id`) VALUES
(5, 2),
(5, 3),
(5, 9),
(6, 2),
(6, 3),
(6, 9),
(7, 2),
(7, 3),
(7, 9),
(8, 2),
(8, 3),
(8, 9),
(10, 9),
(11, 9),
(12, 3),
(13, 9),
(14, 4),
(15, 6),
(16, 6),
(17, 7),
(18, 7),
(19, 5),
(20, 2),
(20, 3),
(20, 4),
(20, 5);

-- --------------------------------------------------------

--
-- Table structure for table `testimonies`
--

CREATE TABLE `testimonies` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `location` varchar(180) DEFAULT NULL,
  `content` text NOT NULL,
  `is_featured` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `user_password_policy`
--

CREATE TABLE `user_password_policy` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `must_change_password` tinyint(1) NOT NULL DEFAULT 0,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Indexes for dumped tables
--

--
-- Indexes for table `announcements`
--
ALTER TABLE `announcements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_ann_published` (`is_published`,`published_at`);

--
-- Indexes for table `chairs`
--
ALTER TABLE `chairs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_chair_role` (`role_name`);

--
-- Indexes for table `daily_words`
--
ALTER TABLE `daily_words`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_daily_words_status_pub` (`status`,`published_at`),
  ADD KEY `idx_daily_words_featured` (`is_featured`);

--
-- Indexes for table `daily_word_comments`
--
ALTER TABLE `daily_word_comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_dwc_word_status` (`daily_word_id`,`status`);

--
-- Indexes for table `daily_word_reactions`
--
ALTER TABLE `daily_word_reactions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_daily_word_reaction` (`daily_word_id`,`user_id`,`reaction_type`),
  ADD KEY `idx_dwr_word` (`daily_word_id`);

--
-- Indexes for table `daily_word_reads`
--
ALTER TABLE `daily_word_reads`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_dw_read` (`daily_word_id`,`user_id`,`session_key`),
  ADD KEY `idx_dw_read_word` (`daily_word_id`);

--
-- Indexes for table `departments`
--
ALTER TABLE `departments`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_department_slug` (`slug`);

--
-- Indexes for table `donations`
--
ALTER TABLE `donations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_don_status` (`status`),
  ADD KEY `idx_don_ref` (`merchant_reference`);

--
-- Indexes for table `donation_receipts`
--
ALTER TABLE `donation_receipts`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_receipt_donation` (`donation_id`);

--
-- Indexes for table `events`
--
ALTER TABLE `events`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`),
  ADD KEY `idx_events_pub_date` (`is_published`,`start_date`);

--
-- Indexes for table `event_comments`
--
ALTER TABLE `event_comments`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_event_comments_event` (`event_id`,`status`);

--
-- Indexes for table `event_registrations`
--
ALTER TABLE `event_registrations`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_event_reg_event` (`event_id`);

--
-- Indexes for table `hero_slides`
--
ALTER TABLE `hero_slides`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `international_gates`
--
ALTER TABLE `international_gates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `leadership_members`
--
ALTER TABLE `leadership_members`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `login_attempts`
--
ALTER TABLE `login_attempts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_login_identifier_time` (`identifier`,`attempted_at`),
  ADD KEY `idx_login_ip_time` (`ip_address`,`attempted_at`);

--
-- Indexes for table `media_assets`
--
ALTER TABLE `media_assets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_media_category` (`category`,`is_published`);

--
-- Indexes for table `media_library`
--
ALTER TABLE `media_library`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_media_type_cat` (`media_type`,`category`);

--
-- Indexes for table `ministry_settings`
--
ALTER TABLE `ministry_settings`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `setting_key` (`setting_key`);

--
-- Indexes for table `missions`
--
ALTER TABLE `missions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `national_gates`
--
ALTER TABLE `national_gates`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `newsletter_subscribers`
--
ALTER TABLE `newsletter_subscribers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notif_user_read` (`user_id`,`is_read`),
  ADD KEY `idx_notif_role` (`role_name`),
  ADD KEY `idx_notif_created` (`created_at`);

--
-- Indexes for table `notification_reads`
--
ALTER TABLE `notification_reads`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_notification_user` (`notification_id`,`user_id`);

--
-- Indexes for table `payment_transactions`
--
ALTER TABLE `payment_transactions`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `payment_webhooks`
--
ALTER TABLE `payment_webhooks`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `permissions`
--
ALTER TABLE `permissions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_permission_name` (`name`);

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_role_name` (`name`);

--
-- Indexes for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD PRIMARY KEY (`role_id`,`permission_id`);

--
-- Indexes for table `testimonies`
--
ALTER TABLE `testimonies`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `user_password_policy`
--
ALTER TABLE `user_password_policy`
  ADD PRIMARY KEY (`user_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `announcements`
--
ALTER TABLE `announcements`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `chairs`
--
ALTER TABLE `chairs`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `daily_words`
--
ALTER TABLE `daily_words`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `daily_word_comments`
--
ALTER TABLE `daily_word_comments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `daily_word_reactions`
--
ALTER TABLE `daily_word_reactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `daily_word_reads`
--
ALTER TABLE `daily_word_reads`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=31;

--
-- AUTO_INCREMENT for table `donations`
--
ALTER TABLE `donations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `donation_receipts`
--
ALTER TABLE `donation_receipts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `events`
--
ALTER TABLE `events`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `event_comments`
--
ALTER TABLE `event_comments`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `event_registrations`
--
ALTER TABLE `event_registrations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `hero_slides`
--
ALTER TABLE `hero_slides`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=16;

--
-- AUTO_INCREMENT for table `international_gates`
--
ALTER TABLE `international_gates`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=6;

--
-- AUTO_INCREMENT for table `leadership_members`
--
ALTER TABLE `leadership_members`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=64;

--
-- AUTO_INCREMENT for table `login_attempts`
--
ALTER TABLE `login_attempts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `media_assets`
--
ALTER TABLE `media_assets`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `media_library`
--
ALTER TABLE `media_library`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `ministry_settings`
--
ALTER TABLE `ministry_settings`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=30;

--
-- AUTO_INCREMENT for table `missions`
--
ALTER TABLE `missions`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;

--
-- AUTO_INCREMENT for table `national_gates`
--
ALTER TABLE `national_gates`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `newsletter_subscribers`
--
ALTER TABLE `newsletter_subscribers`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notification_reads`
--
ALTER TABLE `notification_reads`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `payment_transactions`
--
ALTER TABLE `payment_transactions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `payment_webhooks`
--
ALTER TABLE `payment_webhooks`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `permissions`
--
ALTER TABLE `permissions`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=28;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=61;

--
-- AUTO_INCREMENT for table `testimonies`
--
ALTER TABLE `testimonies`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `daily_word_comments`
--
ALTER TABLE `daily_word_comments`
  ADD CONSTRAINT `fk_dwc_word` FOREIGN KEY (`daily_word_id`) REFERENCES `daily_words` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `daily_word_reactions`
--
ALTER TABLE `daily_word_reactions`
  ADD CONSTRAINT `fk_dwr_word` FOREIGN KEY (`daily_word_id`) REFERENCES `daily_words` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `daily_word_reads`
--
ALTER TABLE `daily_word_reads`
  ADD CONSTRAINT `fk_dw_read_word` FOREIGN KEY (`daily_word_id`) REFERENCES `daily_words` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `event_comments`
--
ALTER TABLE `event_comments`
  ADD CONSTRAINT `fk_event_comments_event` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `event_registrations`
--
ALTER TABLE `event_registrations`
  ADD CONSTRAINT `fk_event_reg_event` FOREIGN KEY (`event_id`) REFERENCES `events` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

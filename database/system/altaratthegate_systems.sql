-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Host: localhost:3306
-- Generation Time: Dec 30, 2026 at 10:44 PM
-- Server version: 10.5.29-MariaDB
-- PHP Version: 8.4.29

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `altaratthegate_systems`
--

-- --------------------------------------------------------

--
-- Table structure for table `ai_conversations`
--

CREATE TABLE `ai_conversations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `session_key` varchar(120) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ai_conversations`
--

INSERT INTO `ai_conversations` (`id`, `user_id`, `session_key`, `created_at`, `updated_at`) VALUES
(1, NULL, 'dea3e8708784edb25bff54c754862a8c673b3ab4d37f0abaff45eafaacd11a38', '2026-12-30 03:34:32', '2026-12-30 03:34:32'),
(2, NULL, 'b3c931fc123e6881c7c37e8372c91a025534d3915afdcdac98b2960c3a050aac', '2026-12-30 03:34:51', '2026-12-30 03:34:51'),
(3, NULL, '05dfa4565cfc646caeb8c21c3e56f7b341d30cc5d839253cfae53ab1f295ac41', '2026-12-30 04:51:08', '2026-12-30 04:51:53'),
(4, NULL, '6b1967eacdb7228c1ecae4269bc86c5e545dd8134f5cdb8b992644d4934a8187', '2026-12-30 07:31:08', '2026-12-30 07:31:23');

-- --------------------------------------------------------

--
-- Table structure for table `ai_knowledge_base`
--

CREATE TABLE `ai_knowledge_base` (
  `id` int(10) UNSIGNED NOT NULL,
  `category` varchar(120) DEFAULT NULL,
  `question` varchar(500) NOT NULL,
  `answer` text NOT NULL,
  `keywords` varchar(500) DEFAULT NULL,
  `is_active` tinyint(1) NOT NULL DEFAULT 1,
  `sort_order` int(11) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ai_knowledge_base`
--

INSERT INTO `ai_knowledge_base` (`id`, `category`, `question`, `answer`, `keywords`, `is_active`, `sort_order`, `created_at`, `updated_at`) VALUES
(1, 'About', 'What is Altar at the Gates Ministries Uganda?', 'Altar at the Gates Ministries Uganda is a prophetic intercessory ministry founded in 2016 and officially launched in 2017 at the Source of the River Nile in Jinja, Uganda. It is mandated to restore godly altars, redeem gates, and raise intercessors for national and global transformation.', 'about,ministry,altar,gates,uganda,mission', 1, 1, '2026-12-23 22:05:38', '2026-12-23 22:05:38'),
(2, 'Founder', 'Who is the founder?', 'The ministry was founded by Evangelist Catherine Miriam Atiang Tagoboleka, Vision Bearer and Executive Director, following a divine instruction in 2015 to deal with spiritual gates and evil altars.', 'founder,catherine,vision bearer,leader', 1, 2, '2026-12-23 22:05:38', '2026-12-23 22:05:38'),
(3, 'Contact', 'How can I contact the ministry?', 'You can contact Altar at the Gates Ministries via email at info@altaratthegatesministries.org or phone/WhatsApp +256 787 427 243 / +256 752 205 423. Headquarters: Source of the River Nile, Jinja, Uganda.', 'contact,phone,email,whatsapp,address', 1, 3, '2026-12-23 22:05:38', '2026-12-23 22:05:38'),
(4, 'Giving', 'How can I give or partner?', 'You can support the ministry through the Partner page. Online Pesapal payment is being configured and will be enabled when official payment setup is complete. For giving assistance, contact the ministry at info@altaratthegatesministries.org or +256 787 427 243.', 'give,donate,partner,support,pesapal,offering', 1, 4, '2026-12-23 22:05:38', '2026-12-23 22:05:38'),
(5, 'Events', 'Where can I find events?', 'Visit the Events page to see upcoming conferences and gatherings. Ministry administrators publish confirmed dates and registration details.', 'events,conference,gathering,calendar', 1, 5, '2026-12-23 22:05:38', '2026-12-23 22:05:38'),
(6, 'Daily Word', 'What is Daily Word?', 'Daily Word is the ministry devotional section where published scriptures, teachings, and prayer points are shared for spiritual growth and intercession.', 'daily word,devotional,scripture,prayer', 1, 6, '2026-12-23 22:05:38', '2026-12-23 22:05:38'),
(7, 'Gates', 'What are the national gates?', 'The four major national gates are Eastern Gate (Source of the River Nile, Jinja), Southern Gate (Equator Zero Point, Kayabwe), Western Gate (Rwenzori Mountains), and Northern Gate (Agoro Hills, Lamwo).', 'gates,national,eastern,southern,western,northern', 1, 7, '2026-12-23 22:05:38', '2026-12-23 22:05:38');

-- --------------------------------------------------------

--
-- Table structure for table `ai_messages`
--

CREATE TABLE `ai_messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED NOT NULL,
  `role` enum('user','assistant','system') NOT NULL,
  `message` text NOT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `ai_messages`
--

INSERT INTO `ai_messages` (`id`, `conversation_id`, `role`, `message`, `created_at`) VALUES
(1, 4, 'user', 'hi', '2026-12-30 07:31:08'),
(2, 4, 'assistant', 'Peace and welcome. I\'m Ministry Assistant, the ministry assistant for Altar at the Gates Ministries Uganda. I can help you with ministry information, events, Daily Word, national/international gates, missions, prayer requests, partnership, and contact details. How may I assist you today?', '2026-12-30 07:31:08'),
(3, 4, 'user', 'what is the next event?', '2026-12-30 07:31:23'),
(4, 4, 'assistant', 'Visit the Events page to see upcoming conferences and gatherings. Ministry administrators publish confirmed dates and registration details.', '2026-12-30 07:31:23');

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
-- Table structure for table `audit_logs`
--

CREATE TABLE `audit_logs` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `action` varchar(120) NOT NULL,
  `entity` varchar(120) NOT NULL,
  `entity_id` varchar(120) DEFAULT NULL,
  `meta_json` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`meta_json`)),
  `ip_address` varchar(64) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `audit_logs`
--

INSERT INTO `audit_logs` (`id`, `user_id`, `action`, `entity`, `entity_id`, `meta_json`, `ip_address`, `created_at`) VALUES
(1, 1, 'login', 'user', '1', '[]', '102.86.11.8', '2026-12-30 06:42:36'),
(2, 1, 'office_password_set', 'user', '2', '{\"email\":\"founder@altaratthegatesministries.org\",\"role\":\"founder\"}', '102.86.11.8', '2026-12-30 06:43:57'),
(3, 1, 'office_password_set', 'user', '4', '{\"email\":\"board.chair@altaratthegatesministries.org\",\"role\":\"board_chair\"}', '102.86.11.8', '2026-12-30 06:43:57'),
(4, 1, 'office_password_set', 'user', '5', '{\"email\":\"committee.chair@altaratthegatesministries.org\",\"role\":\"committee_chair\"}', '102.86.11.8', '2026-12-30 06:43:57'),
(5, 1, 'office_password_set', 'user', '11', '{\"email\":\"finance@altaratthegatesministries.org\",\"role\":\"finance_officer\"}', '102.86.11.8', '2026-12-30 06:43:57'),
(6, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 06:44:37'),
(7, 4, 'login', 'user', '4', '[]', '102.86.11.8', '2026-12-30 06:44:45'),
(8, 5, 'login', 'user', '5', '[]', '102.86.11.8', '2026-12-30 06:44:52'),
(9, 11, 'login', 'user', '11', '[]', '102.86.11.8', '2026-12-30 06:44:58'),
(10, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 06:45:15'),
(11, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 06:46:11'),
(12, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 06:46:59'),
(13, 11, 'login', 'user', '11', '[]', '102.86.11.8', '2026-12-30 06:47:44'),
(14, 4, 'login', 'user', '4', '[]', '102.86.11.8', '2026-12-30 06:48:04'),
(15, 5, 'login', 'user', '5', '[]', '102.86.11.8', '2026-12-30 06:48:17'),
(16, 1, 'login', 'user', '1', '[]', '102.86.11.8', '2026-12-30 07:05:44'),
(17, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 07:15:04'),
(18, 4, 'login', 'user', '4', '[]', '102.86.11.8', '2026-12-30 07:15:05'),
(19, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 07:25:40'),
(20, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 07:25:52'),
(21, 2, 'admin_user_password_reset', 'user', '3', '[]', '102.86.11.8', '2026-12-30 07:25:54'),
(22, 3, 'login', 'user', '3', '[]', '102.86.11.8', '2026-12-30 07:25:55'),
(23, 3, 'password_changed', 'user', '3', '[]', '102.86.11.8', '2026-12-30 07:25:56'),
(24, 3, 'login', 'user', '3', '[]', '102.86.11.8', '2026-12-30 07:25:57'),
(25, 2, 'admin_user_password_reset', 'user', '6', '[]', '102.86.11.8', '2026-12-30 07:25:58'),
(26, 6, 'login', 'user', '6', '[]', '102.86.11.8', '2026-12-30 07:25:59'),
(27, 6, 'password_changed', 'user', '6', '[]', '102.86.11.8', '2026-12-30 07:26:00'),
(28, 6, 'login', 'user', '6', '[]', '102.86.11.8', '2026-12-30 07:26:01'),
(29, 2, 'admin_user_password_reset', 'user', '7', '[]', '102.86.11.8', '2026-12-30 07:26:03'),
(30, 7, 'login', 'user', '7', '[]', '102.86.11.8', '2026-12-30 07:26:06'),
(31, 7, 'password_changed', 'user', '7', '[]', '102.86.11.8', '2026-12-30 07:26:07'),
(32, 7, 'login', 'user', '7', '[]', '102.86.11.8', '2026-12-30 07:26:08'),
(33, 2, 'admin_user_password_reset', 'user', '8', '[]', '102.86.11.8', '2026-12-30 07:26:09'),
(34, 8, 'login', 'user', '8', '[]', '102.86.11.8', '2026-12-30 07:26:10'),
(35, 8, 'password_changed', 'user', '8', '[]', '102.86.11.8', '2026-12-30 07:26:12'),
(36, 8, 'login', 'user', '8', '[]', '102.86.11.8', '2026-12-30 07:26:13'),
(37, 2, 'admin_user_password_reset', 'user', '9', '[]', '102.86.11.8', '2026-12-30 07:26:14'),
(38, 9, 'login', 'user', '9', '[]', '102.86.11.8', '2026-12-30 07:26:15'),
(39, 9, 'password_changed', 'user', '9', '[]', '102.86.11.8', '2026-12-30 07:26:16'),
(40, 9, 'login', 'user', '9', '[]', '102.86.11.8', '2026-12-30 07:26:17'),
(41, 2, 'admin_user_password_reset', 'user', '10', '[]', '102.86.11.8', '2026-12-30 07:26:18'),
(42, 10, 'login', 'user', '10', '[]', '102.86.11.8', '2026-12-30 07:26:19'),
(43, 10, 'password_changed', 'user', '10', '[]', '102.86.11.8', '2026-12-30 07:26:20'),
(44, 10, 'login', 'user', '10', '[]', '102.86.11.8', '2026-12-30 07:26:21'),
(45, 2, 'admin_user_password_reset', 'user', '12', '[]', '102.86.11.8', '2026-12-30 07:26:22'),
(46, 12, 'login', 'user', '12', '[]', '102.86.11.8', '2026-12-30 07:26:23'),
(47, 12, 'password_changed', 'user', '12', '[]', '102.86.11.8', '2026-12-30 07:26:24'),
(48, 12, 'login', 'user', '12', '[]', '102.86.11.8', '2026-12-30 07:26:25'),
(49, 2, 'admin_user_password_reset', 'user', '13', '[]', '102.86.11.8', '2026-12-30 07:26:26'),
(50, 13, 'login', 'user', '13', '[]', '102.86.11.8', '2026-12-30 07:26:27'),
(51, 13, 'password_changed', 'user', '13', '[]', '102.86.11.8', '2026-12-30 07:26:28'),
(52, 13, 'login', 'user', '13', '[]', '102.86.11.8', '2026-12-30 07:26:29'),
(53, 1, 'login', 'user', '1', '[]', '102.86.11.8', '2026-12-30 07:26:55'),
(54, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 07:26:56'),
(55, 3, 'login', 'user', '3', '[]', '102.86.11.8', '2026-12-30 07:27:25'),
(56, 4, 'login', 'user', '4', '[]', '102.86.11.8', '2026-12-30 07:27:53'),
(57, 5, 'login', 'user', '5', '[]', '102.86.11.8', '2026-12-30 07:28:14'),
(58, 6, 'login', 'user', '6', '[]', '102.86.11.8', '2026-12-30 07:28:33'),
(59, 7, 'login', 'user', '7', '[]', '102.86.11.8', '2026-12-30 07:29:00'),
(60, 8, 'login', 'user', '8', '[]', '102.86.11.8', '2026-12-30 07:29:21'),
(61, 9, 'login', 'user', '9', '[]', '102.86.11.8', '2026-12-30 07:29:37'),
(62, 10, 'login', 'user', '10', '[]', '102.86.11.8', '2026-12-30 07:30:05'),
(63, 11, 'login', 'user', '11', '[]', '102.86.11.8', '2026-12-30 07:30:31'),
(64, 12, 'login', 'user', '12', '[]', '102.86.11.8', '2026-12-30 07:30:48'),
(65, 13, 'login', 'user', '13', '[]', '102.86.11.8', '2026-12-30 07:31:10'),
(66, 9, 'login', 'user', '9', '[]', '102.86.11.8', '2026-12-30 07:32:48'),
(67, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 07:33:52'),
(68, 1, 'login', 'user', '1', '[]', '102.86.11.8', '2026-12-30 07:38:22'),
(69, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 07:38:24'),
(70, 3, 'login', 'user', '3', '[]', '102.86.11.8', '2026-12-30 07:38:26'),
(71, 4, 'login', 'user', '4', '[]', '102.86.11.8', '2026-12-30 07:38:28'),
(72, 5, 'login', 'user', '5', '[]', '102.86.11.8', '2026-12-30 07:38:32'),
(73, 6, 'login', 'user', '6', '[]', '102.86.11.8', '2026-12-30 07:38:35'),
(74, 7, 'login', 'user', '7', '[]', '102.86.11.8', '2026-12-30 07:38:37'),
(75, 8, 'login', 'user', '8', '[]', '102.86.11.8', '2026-12-30 07:38:39'),
(76, 9, 'login', 'user', '9', '[]', '102.86.11.8', '2026-12-30 07:38:41'),
(77, 10, 'login', 'user', '10', '[]', '102.86.11.8', '2026-12-30 07:38:44'),
(78, 11, 'login', 'user', '11', '[]', '102.86.11.8', '2026-12-30 07:38:46'),
(79, 12, 'login', 'user', '12', '[]', '102.86.11.8', '2026-12-30 07:38:48'),
(80, 13, 'login', 'user', '13', '[]', '102.86.11.8', '2026-12-30 07:38:50'),
(81, 26, 'register', 'user', '26', '{\"email\":\"reaganotemas@gmail.com\"}', '102.86.11.8', '2026-12-30 07:52:03'),
(82, 1, 'login', 'user', '1', '[]', '102.86.11.8', '2026-12-30 07:54:48'),
(83, 1, 'login', 'user', '1', '[]', '102.86.11.8', '2026-12-30 07:55:08'),
(84, 2, 'login', 'user', '2', '[]', '102.86.11.8', '2026-12-30 07:56:01'),
(85, 3, 'login', 'user', '3', '[]', '102.86.11.8', '2026-12-30 07:57:27'),
(86, 4, 'login', 'user', '4', '[]', '102.86.11.8', '2026-12-30 07:58:09'),
(87, 5, 'login', 'user', '5', '[]', '102.86.11.8', '2026-12-30 07:59:05'),
(88, 27, 'register', 'user', '27', '{\"email\":\"annettemirembe256@gmail.com\"}', '41.75.181.90', '2026-12-30 12:17:02'),
(89, 2, 'login', 'user', '2', '[]', '41.210.159.248', '2026-12-30 17:26:41'),
(90, 2, 'password_changed', 'user', '2', '[]', '41.210.143.206', '2026-12-30 17:41:10'),
(91, 2, 'login', 'user', '2', '[]', '41.210.146.70', '2026-12-30 17:44:46'),
(92, 28, 'register', 'user', '28', '{\"email\":\"catherineatiang@gmail.com\"}', '41.210.147.189', '2026-12-30 17:47:13'),
(93, NULL, 'giving_request_submitted', 'donation', '1', '{\"reference\":\"AATG-20261230175103-0B1E55\"}', '41.210.143.197', '2026-12-30 17:51:03'),
(94, 2, 'login', 'user', '2', '[]', '41.210.147.191', '2026-12-30 17:52:53'),
(95, 5, 'login', 'user', '5', '[]', '102.80.86.65', '2026-12-31 03:27:21');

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
(1, 'Chairman, Board of Directors', 'board_chair', 10, 1, '2026-12-24 14:17:07', '2026-12-24 14:47:47'),
(2, 'Executive Committee Chair', 'committee_chair', 20, 1, '2026-12-24 14:17:07', '2026-12-24 14:47:47'),
(3, 'Assistant Chairperson', 'assistant_chair', 30, 1, '2026-12-24 14:17:07', '2026-12-24 14:47:47');

-- --------------------------------------------------------

--
-- Table structure for table `chatbot_enquiries`
--

CREATE TABLE `chatbot_enquiries` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `name` varchar(160) NOT NULL,
  `email` varchar(190) NOT NULL,
  `phone` varchar(80) DEFAULT NULL,
  `message` text NOT NULL,
  `consent_at` datetime NOT NULL,
  `status` enum('new','contacted','resolved') NOT NULL DEFAULT 'new',
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `chatbot_rate_limits`
--

CREATE TABLE `chatbot_rate_limits` (
  `visitor_hash` char(64) NOT NULL,
  `window_started_at` datetime NOT NULL,
  `request_count` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chatbot_rate_limits`
--

INSERT INTO `chatbot_rate_limits` (`visitor_hash`, `window_started_at`, `request_count`, `updated_at`) VALUES
('b4f48e628a487d5fb7b37f260f1c98c707dde9a86d5d9a9c8085557f8c22d6ac', '2026-12-30 07:31:08', 2, '2026-12-30 07:31:23');

-- --------------------------------------------------------

--
-- Table structure for table `chatbot_settings`
--

CREATE TABLE `chatbot_settings` (
  `id` tinyint(3) UNSIGNED NOT NULL,
  `enabled` tinyint(1) NOT NULL DEFAULT 1,
  `welcome_message` varchar(500) NOT NULL,
  `instructions` text NOT NULL,
  `model` varchar(80) NOT NULL DEFAULT 'gpt-4o-mini',
  `max_message_chars` smallint(5) UNSIGNED NOT NULL DEFAULT 2000,
  `max_output_tokens` smallint(5) UNSIGNED NOT NULL DEFAULT 600,
  `visitor_daily_limit` smallint(5) UNSIGNED NOT NULL DEFAULT 30,
  `global_daily_request_limit` int(10) UNSIGNED NOT NULL DEFAULT 300,
  `global_monthly_request_limit` int(10) UNSIGNED NOT NULL DEFAULT 5000,
  `global_daily_token_limit` bigint(20) UNSIGNED NOT NULL DEFAULT 500000,
  `global_monthly_token_limit` bigint(20) UNSIGNED NOT NULL DEFAULT 10000000,
  `allow_enquiries` tinyint(1) NOT NULL DEFAULT 1,
  `updated_by` int(10) UNSIGNED DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `updated_at` datetime NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chatbot_settings`
--

INSERT INTO `chatbot_settings` (`id`, `enabled`, `welcome_message`, `instructions`, `model`, `max_message_chars`, `max_output_tokens`, `visitor_daily_limit`, `global_daily_request_limit`, `global_monthly_request_limit`, `global_daily_token_limit`, `global_monthly_token_limit`, `allow_enquiries`, `updated_by`, `created_at`, `updated_at`) VALUES
(1, 1, 'Peace and welcome. I can help with verified ministry information, events, Daily Word, gates, missions, prayer requests, partnership, and contact details.', 'Be warm, clear, and honest. Use verified ministry context for ministry facts. Never invent ministry details. If unsure, direct to the Contact page.', 'gpt-4o-mini', 2000, 600, 30, 300, 5000, 500000, 10000000, 1, NULL, '2026-12-24 11:35:41', '2026-12-27 09:29:12');

-- --------------------------------------------------------

--
-- Table structure for table `chatbot_usage`
--

CREATE TABLE `chatbot_usage` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED DEFAULT NULL,
  `visitor_hash` char(64) NOT NULL,
  `model` varchar(80) NOT NULL,
  `status` enum('started','completed','failed','fallback') NOT NULL DEFAULT 'started',
  `reserved_tokens` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `input_tokens` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `output_tokens` int(10) UNSIGNED NOT NULL DEFAULT 0,
  `response_id` varchar(120) DEFAULT NULL,
  `created_at` datetime NOT NULL,
  `completed_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `chatbot_usage`
--

INSERT INTO `chatbot_usage` (`id`, `conversation_id`, `visitor_hash`, `model`, `status`, `reserved_tokens`, `input_tokens`, `output_tokens`, `response_id`, `created_at`, `completed_at`) VALUES
(1, 4, 'b4f48e628a487d5fb7b37f260f1c98c707dde9a86d5d9a9c8085557f8c22d6ac', 'gpt-4o-mini', 'fallback', 0, 0, 0, NULL, '2026-12-30 07:31:08', '2026-12-30 07:31:08'),
(2, 4, 'b4f48e628a487d5fb7b37f260f1c98c707dde9a86d5d9a9c8085557f8c22d6ac', 'gpt-4o-mini', 'fallback', 0, 0, 0, NULL, '2026-12-30 07:31:23', '2026-12-30 07:31:23');

-- --------------------------------------------------------

--
-- Table structure for table `contact_inquiries`
--

CREATE TABLE `contact_inquiries` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(60) DEFAULT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `category` varchar(120) DEFAULT NULL,
  `message` text NOT NULL,
  `consent` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('new','in_progress','responded','closed') NOT NULL DEFAULT 'new',
  `assigned_to` int(10) UNSIGNED DEFAULT NULL,
  `handled_by` int(10) UNSIGNED DEFAULT NULL,
  `responded_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `response_note` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `conversations`
--

CREATE TABLE `conversations` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `subject` varchar(255) DEFAULT NULL,
  `type` enum('direct','support','prayer','admin') NOT NULL DEFAULT 'direct',
  `created_by` int(10) UNSIGNED DEFAULT NULL,
  `status` enum('open','closed') NOT NULL DEFAULT 'open',
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `conversation_participants`
--

CREATE TABLE `conversation_participants` (
  `conversation_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `last_read_at` datetime DEFAULT NULL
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
(1, 'National Gates', 'national-gates', 10, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(2, 'International Gates', 'international-gates', 20, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(3, 'Events', 'events', 30, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(4, 'Missions', 'missions', 40, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(5, 'Daily Word', 'daily-word', 50, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(6, 'Communications', 'communications', 60, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(7, 'Prayer', 'prayer', 70, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(8, 'Finance', 'finance', 80, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(9, 'Media', 'media', 90, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07'),
(10, 'Content', 'content', 100, 1, '2026-12-24 14:17:07', '2026-12-24 14:17:07');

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

--
-- Dumping data for table `donations`
--

INSERT INTO `donations` (`id`, `donor_name`, `email`, `phone`, `country`, `amount`, `currency`, `purpose`, `message`, `is_monthly`, `is_anonymous`, `consent`, `status`, `merchant_reference`, `order_tracking_id`, `ipn_id`, `payment_method`, `created_at`, `updated_at`, `response_note`, `responded_at`) VALUES
(1, 'Catherine Atiang', 'catherineatiang@gmail.com', '0787427243', 'Uganda', 1000000.00, 'UGX', 'General Ministry Donation', 'May the Lord bless the ministry', 1, 1, 1, 'awaiting_response', 'AATG-20261230175103-0B1E55', NULL, NULL, NULL, '2026-12-30 17:51:03', '2026-12-30 17:51:03', NULL, NULL);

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
  `registration_enabled` tinyint(1) NOT NULL DEFAULT 1,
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
(1, 'May 2027 Prayer Conference', 'may-2027-prayer-conference', 'A featured prayer conference at the Source of the River Nile in Jinja, gathering intercessors for altar establishment and prayer movements from 3rd to 8th May 2027.', 'Source of River Nile, Jinja', '2027-05-03', '2027-05-08', NULL, NULL, NULL, 1, 1, 1, 0, NULL, 'UGX', NULL, 'may-2027', NULL, '2026-12-24 14:16:33', '2026-12-24 14:16:33');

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

--
-- Dumping data for table `login_attempts`
--

INSERT INTO `login_attempts` (`id`, `identifier`, `ip_address`, `attempted_at`, `successful`) VALUES
(1, 'nobody@example.invalid', '102.86.11.8', '2026-12-30 05:56:31', 0),
(2, 'nobody@example.invalid', '102.86.11.8', '2026-12-30 06:08:29', 0),
(3, 'nobody@example.com', '102.86.11.8', '2026-12-30 06:42:00', 0),
(4, 'admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:42:36', 1),
(5, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:44:37', 1),
(6, 'board.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:44:45', 1),
(7, 'committee.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:44:52', 1),
(8, 'finance@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:44:58', 1),
(9, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:45:15', 1),
(10, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:46:11', 1),
(11, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:46:59', 1),
(12, 'finance@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:47:44', 1),
(13, 'board.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:48:04', 1),
(14, 'committee.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 06:48:17', 1),
(15, 'admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:05:44', 1),
(16, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:15:04', 1),
(17, 'board.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:15:05', 1),
(18, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:25:40', 1),
(19, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:25:52', 1),
(20, 'executive.director@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:25:55', 1),
(21, 'executive.director@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:25:57', 1),
(22, 'ministry.admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:25:59', 1),
(23, 'ministry.admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:01', 1),
(24, 'events@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:06', 1),
(25, 'events@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:08', 1),
(26, 'dailyword@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:10', 1),
(27, 'dailyword@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:13', 1),
(28, 'communications@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:15', 1),
(29, 'communications@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:17', 1),
(30, 'prayer@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:19', 1),
(31, 'prayer@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:21', 1),
(32, 'missions@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:23', 1),
(33, 'missions@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:25', 1),
(34, 'media@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:27', 1),
(35, 'media@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:29', 1),
(36, 'admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:55', 1),
(37, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:26:56', 1),
(38, 'executive.director@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:27:25', 1),
(39, 'board.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:27:53', 1),
(40, 'committee.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:28:14', 1),
(41, 'ministry.admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:28:33', 1),
(42, 'events@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:29:00', 1),
(43, 'dailyword@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:29:21', 1),
(44, 'communications@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:29:37', 1),
(45, 'prayer@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:30:05', 1),
(46, 'finance@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:30:31', 1),
(47, 'missions@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:30:48', 1),
(48, 'media@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:31:10', 1),
(49, 'communications@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:32:48', 1),
(50, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:33:52', 1),
(51, 'admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:22', 1),
(52, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:24', 1),
(53, 'executive.director@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:26', 1),
(54, 'board.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:28', 1),
(55, 'committee.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:32', 1),
(56, 'ministry.admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:35', 1),
(57, 'events@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:37', 1),
(58, 'dailyword@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:39', 1),
(59, 'communications@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:41', 1),
(60, 'prayer@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:44', 1),
(61, 'finance@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:46', 1),
(62, 'missions@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:48', 1),
(63, 'media@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:38:50', 1),
(64, 'admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:47:19', 0),
(65, 'admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:54:48', 1),
(66, 'admin@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:55:08', 1),
(67, 'founder@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:56:01', 1),
(68, 'executive.director@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:57:27', 1),
(69, 'board.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:58:09', 1),
(70, 'comittee.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:58:47', 0),
(71, 'committee.chair@altaratthegatesministries.org', '102.86.11.8', '2026-12-30 07:59:05', 1),
(72, 'founder@altaratthegatesministries.org', '41.210.159.209', '2026-12-30 17:21:29', 0),
(73, 'founder@altaratthegatesministries.org', '41.210.146.218', '2026-12-30 17:22:33', 0),
(74, 'founder@altaratthegatesministries.org', '41.210.147.207', '2026-12-30 17:24:06', 0),
(75, 'founder@altaratthegatesministries.org', '41.210.147.207', '2026-12-30 17:24:53', 0),
(76, 'founder@altaratthegatesministries.org', '41.210.159.248', '2026-12-30 17:26:41', 1),
(77, 'founder@altaratthegatesministries.org', '41.210.146.70', '2026-12-30 17:44:46', 1),
(78, 'founder@altaratthegatesministries.org', '41.210.147.191', '2026-12-30 17:52:53', 1),
(79, 'committee.chair@altaratthegatesministries.org', '102.80.86.65', '2026-12-31 03:27:21', 1),
(80, 'founder@altaratthegatesministries.org', '102.80.86.65', '2026-12-31 03:27:45', 0);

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
-- Table structure for table `member_profiles`
--

CREATE TABLE `member_profiles` (
  `id` int(10) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `bio` text DEFAULT NULL,
  `ministry_role` varchar(180) DEFAULT NULL,
  `location` varchar(180) DEFAULT NULL,
  `joined_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `member_profiles`
--

INSERT INTO `member_profiles` (`id`, `user_id`, `bio`, `ministry_role`, `location`, `joined_at`, `created_at`, `updated_at`) VALUES
(1, 26, NULL, NULL, NULL, NULL, '2026-12-30 07:52:03', '2026-12-30 07:52:03'),
(2, 27, NULL, NULL, NULL, NULL, '2026-12-30 12:17:01', '2026-12-30 12:17:01'),
(3, 28, NULL, NULL, NULL, NULL, '2026-12-30 17:47:13', '2026-12-30 17:47:13');

-- --------------------------------------------------------

--
-- Table structure for table `messages`
--

CREATE TABLE `messages` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `conversation_id` bigint(20) UNSIGNED NOT NULL,
  `sender_user_id` int(10) UNSIGNED DEFAULT NULL,
  `body` text NOT NULL,
  `is_system` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `ministry_communications`
--

CREATE TABLE `ministry_communications` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `sender_user_id` int(10) UNSIGNED DEFAULT NULL,
  `recipient_role` varchar(80) DEFAULT NULL,
  `recipient_user_id` int(10) UNSIGNED DEFAULT NULL,
  `subject` varchar(255) NOT NULL,
  `body` longtext NOT NULL,
  `channel` varchar(40) NOT NULL DEFAULT 'internal',
  `priority` varchar(30) NOT NULL DEFAULT 'normal',
  `is_important` tinyint(1) NOT NULL DEFAULT 0,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `newsletter_subscribers`
--

CREATE TABLE `newsletter_subscribers` (
  `id` int(10) UNSIGNED NOT NULL,
  `email` varchar(190) NOT NULL,
  `name` varchar(190) DEFAULT NULL,
  `status` varchar(30) NOT NULL DEFAULT 'active',
  `source` varchar(60) DEFAULT 'website',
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

--
-- Dumping data for table `notifications`
--

INSERT INTO `notifications` (`id`, `user_id`, `role_name`, `type`, `title`, `body`, `link`, `is_read`, `created_at`, `read_at`) VALUES
(1, NULL, 'super_admin', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL),
(2, NULL, 'founder', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL),
(3, NULL, 'board_chair', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL),
(4, NULL, 'committee_chair', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL),
(5, NULL, 'board_member', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL),
(6, NULL, 'ministry_admin', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL),
(7, NULL, 'finance_officer', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL),
(8, NULL, 'accountant', 'giving_request', 'New giving request', 'Catherine Atiang requested to give UGX 1,000,000.00. Reference: AATG-20261230175103-0B1E55', '/admin/donations', 0, '2026-12-30 17:51:03', NULL);

-- --------------------------------------------------------

--
-- Table structure for table `notification_deliveries`
--

CREATE TABLE `notification_deliveries` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `notification_id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `channel` varchar(40) NOT NULL DEFAULT 'in_app',
  `status` varchar(40) NOT NULL DEFAULT 'delivered',
  `response` longtext DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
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

--
-- Dumping data for table `notification_reads`
--

INSERT INTO `notification_reads` (`id`, `notification_id`, `user_id`, `read_at`) VALUES
(1, 2, 2, '2026-12-30 17:53:07');

-- --------------------------------------------------------

--
-- Table structure for table `password_resets`
--

CREATE TABLE `password_resets` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED NOT NULL,
  `token` varchar(255) NOT NULL,
  `expires_at` datetime NOT NULL,
  `used_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL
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
  `amount` decimal(12,2) DEFAULT NULL,
  `currency` varchar(10) DEFAULT NULL,
  `provider` varchar(40) DEFAULT NULL,
  `raw_request` longtext DEFAULT NULL,
  `raw_response` longtext DEFAULT NULL,
  `raw_status_response` longtext DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `payment_method` varchar(80) DEFAULT NULL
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
(1, 'manage_users', 'Manage users', '2026-12-23 22:05:38'),
(2, 'manage_content', 'Manage content', '2026-12-23 22:05:38'),
(3, 'manage_events', 'Manage events', '2026-12-23 22:05:38'),
(4, 'manage_daily_words', 'Manage daily words', '2026-12-23 22:05:38'),
(5, 'manage_media', 'Manage media', '2026-12-23 22:05:38'),
(6, 'manage_communications', 'Manage communications', '2026-12-23 22:05:38'),
(7, 'view_donations', 'View donations', '2026-12-23 22:05:38'),
(8, 'manage_settings', 'Manage settings', '2026-12-23 22:05:38'),
(9, 'view_reports', 'View reports', '2026-12-23 22:05:38');

-- --------------------------------------------------------

--
-- Table structure for table `prayer_requests`
--

CREATE TABLE `prayer_requests` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `email` varchar(180) DEFAULT NULL,
  `phone` varchar(60) DEFAULT NULL,
  `category` varchar(120) DEFAULT NULL,
  `request_text` text NOT NULL,
  `is_confidential` tinyint(1) NOT NULL DEFAULT 0,
  `is_public_approved` tinyint(1) NOT NULL DEFAULT 0,
  `status` enum('new','praying','responded','closed') NOT NULL DEFAULT 'new',
  `assigned_to` int(10) UNSIGNED DEFAULT NULL,
  `responded_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL,
  `response_note` text DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- --------------------------------------------------------

--
-- Table structure for table `push_subscriptions`
--

CREATE TABLE `push_subscriptions` (
  `id` bigint(20) UNSIGNED NOT NULL,
  `user_id` int(10) UNSIGNED DEFAULT NULL,
  `endpoint` varchar(1000) NOT NULL,
  `p256dh` varchar(500) DEFAULT NULL,
  `auth` varchar(500) DEFAULT NULL,
  `platform` varchar(80) DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
(1, 'super_admin', 'Super Administrator', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(2, 'founder', 'Founder / Vision Bearer', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(3, 'executive_director', 'Executive Director', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(4, 'board_member', 'Board Member', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(5, 'ministry_admin', 'Ministry Administrator', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(6, 'national_gate_coordinator', 'National Gate Coordinator', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(7, 'international_gate_coordinator', 'International Gate Coordinator', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(8, 'events_manager', 'Events Manager', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(9, 'missions_manager', 'Missions Manager', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(10, 'daily_word_editor', 'Daily Word Editor', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(11, 'communications_officer', 'Communications Officer', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(12, 'prayer_coordinator', 'Prayer Coordinator', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(13, 'finance_officer', 'Finance Officer', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(14, 'accountant', 'Accountant', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(15, 'media_manager', 'Media Manager', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(16, 'content_editor', 'Content Editor', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(17, 'member', 'Registered Member', '2026-12-23 22:05:38', '2026-12-24 14:47:47'),
(52, 'board_chair', 'Chairman, Board of Directors', '2026-12-24 11:35:18', '2026-12-24 14:47:47'),
(53, 'committee_chair', 'Executive Committee Chair', '2026-12-24 11:35:18', '2026-12-24 14:47:47'),
(54, 'assistant_chair', 'Assistant Chairperson', '2026-12-24 11:35:18', '2026-12-24 14:47:47'),
(155, 'admin', 'Administrator', '2026-12-27 06:29:31', '2026-12-27 06:29:31'),
(156, 'editor', 'Editor', '2026-12-27 06:29:31', '2026-12-27 06:29:31');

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
(1, 1),
(1, 2),
(1, 3),
(1, 4),
(1, 5),
(1, 6),
(1, 7),
(1, 8),
(1, 9),
(2, 1),
(2, 2),
(2, 3),
(2, 4),
(2, 5),
(2, 6),
(2, 7),
(2, 8),
(2, 9),
(3, 1),
(3, 2),
(3, 3),
(3, 4),
(3, 5),
(3, 6),
(3, 7),
(3, 8),
(3, 9),
(4, 2),
(4, 3),
(4, 9),
(5, 1),
(5, 2),
(5, 3),
(5, 4),
(5, 5),
(5, 6),
(5, 7),
(5, 8),
(5, 9),
(6, 9),
(7, 9),
(8, 3),
(9, 9),
(10, 4),
(11, 6),
(12, 6),
(13, 7),
(14, 7),
(15, 5),
(16, 2),
(16, 3),
(16, 4),
(16, 5),
(52, 2),
(52, 3),
(52, 9),
(53, 2),
(53, 3),
(53, 9),
(54, 2),
(54, 3),
(54, 9);

-- --------------------------------------------------------

--
-- Table structure for table `users`
--

CREATE TABLE `users` (
  `id` int(10) UNSIGNED NOT NULL,
  `name` varchar(180) NOT NULL,
  `email` varchar(180) NOT NULL,
  `phone` varchar(60) DEFAULT NULL,
  `country` varchar(120) DEFAULT NULL,
  `password_hash` varchar(255) NOT NULL,
  `avatar_url` varchar(500) DEFAULT NULL,
  `status` enum('active','disabled','pending') NOT NULL DEFAULT 'active',
  `email_verified_at` datetime DEFAULT NULL,
  `last_login_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT NULL,
  `updated_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `users`
--

INSERT INTO `users` (`id`, `name`, `email`, `phone`, `country`, `password_hash`, `avatar_url`, `status`, `email_verified_at`, `last_login_at`, `created_at`, `updated_at`) VALUES
(1, 'Ministry Super Admin', 'admin@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$Mmj57t9GGDUAgCaGNDQyTOAISagQdRPVmR9TB13sRxjE6UKY4wlEq', NULL, 'active', '2026-12-23 22:05:38', '2026-12-30 07:55:08', '2026-12-23 22:05:38', '2026-12-23 22:05:38'),
(2, 'Founder / Vision Bearer', 'founder@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$BVpB5I07.QnsD4MQDDvRDuBFyctu4AUEfUAN1/id8u3QmkDHNDLei', NULL, 'active', NULL, '2026-12-30 17:52:53', '2026-12-25 08:47:27', '2026-12-30 17:41:10'),
(3, 'Executive Director Office', 'executive.director@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$GpjMlex.5GYK5DAXvzM0g.PZkLJKJMltv/EgOl129CmgsfTACn73q', NULL, 'active', NULL, '2026-12-30 07:57:27', '2026-12-25 08:47:27', '2026-12-30 07:25:56'),
(4, 'Board Chairman Office', 'board.chair@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$TewixOBlyhNrGRKrEttkEuoBLT8BogMwMt2y0/WOyUkzQ7Z7nXBX.', NULL, 'active', NULL, '2026-12-30 07:58:09', '2026-12-25 08:47:27', '2026-12-30 06:43:57'),
(5, 'Executive Committee Chair', 'committee.chair@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$2mROPZ42mDrF4JSirdWY3eBKI8Z3Sf4v4IRz3RtR9v30iegimqRU2', NULL, 'active', NULL, '2026-12-31 03:27:21', '2026-12-25 08:47:27', '2026-12-30 06:43:57'),
(6, 'Ministry Administrator', 'ministry.admin@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$oxR0P8xgulVMmlGzWMYvye5kTFAKgf2ISwalYX/VfLkBmupzf2NH.', NULL, 'active', NULL, '2026-12-30 07:38:35', '2026-12-25 08:47:27', '2026-12-30 07:26:00'),
(7, 'Events Manager', 'events@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$o/ikBM3VdqzeIw8SPebe5.ZFiaAdZTFT09MNCDBAWpkgU9qM4pVg6', NULL, 'active', NULL, '2026-12-30 07:38:37', '2026-12-25 08:47:27', '2026-12-30 07:26:07'),
(8, 'Daily Word Editor', 'dailyword@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$WMMQh/Wd0JiQWIbYfHXVZOc8FRnVkZ5vxfPOV.pIXzLbVBv4vHm6G', NULL, 'active', NULL, '2026-12-30 07:38:39', '2026-12-25 08:47:27', '2026-12-30 07:26:12'),
(9, 'Communications Officer', 'communications@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$BabiVvlvVa2AR.3CGWgEpOyNa8JlTDsHaEvoL0WGpvLB/EiimeXNS', NULL, 'active', NULL, '2026-12-30 07:38:41', '2026-12-25 08:47:27', '2026-12-30 07:26:16'),
(10, 'Prayer Coordinator', 'prayer@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$RiTueCY0/O.MF3t9zrezjeSvd0S/rEO2r3NjV2bGoJo.ry0VZy5ba', NULL, 'active', NULL, '2026-12-30 07:38:44', '2026-12-25 08:47:27', '2026-12-30 07:26:20'),
(11, 'Finance Officer', 'finance@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$4o9gJAm3BUKhavSyJz0ek.Fc384TLEaTiotmaRFzcP9zHXerhwyAq', NULL, 'active', NULL, '2026-12-30 07:38:46', '2026-12-25 08:47:27', '2026-12-30 06:43:57'),
(12, 'Missions Manager', 'missions@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$ApUCgRtKAZ0kVws3jg.xj.kbmYJ6quJBvB8M8O7YCOTmj0ud0HI4.', NULL, 'active', NULL, '2026-12-30 07:38:48', '2026-12-25 08:47:27', '2026-12-30 07:26:24'),
(13, 'Media Manager', 'media@altaratthegatesministries.org', '+256787427243', 'Uganda', '$2y$10$diB92cVtPrQCp85iGqgmCeQNHP3w44g04iW762QDdTxRpw.A5prZS', NULL, 'active', NULL, '2026-12-30 07:38:50', '2026-12-25 08:47:27', '2026-12-30 07:26:28'),
(26, 'Reagan Otema', 'reaganotemas@gmail.com', '+256772514889', 'Uganda', '$2y$10$r6gKAxBt6/TusH6LL.cFVOaRyxSIF6f1XVyOY8JpkirYqBhaNz9Su', NULL, 'active', NULL, NULL, '2026-12-30 07:52:03', '2026-12-30 07:52:03'),
(27, 'Annette Mirembe', 'annettemirembe256@gmail.com', '0782514889', 'Uganda', '$2y$10$wl1wZt/zbGxqfIqPE2EQu.0in9jpGiJ7L9tsQyfRVxfv8N1WwJ9qy', NULL, 'active', NULL, NULL, '2026-12-30 12:17:01', '2026-12-30 12:17:01'),
(28, 'Catherine Atiang', 'catherineatiang@gmail.com', '0787427243', 'Uganda', '$2y$10$Z9mghPs/AIgJWxovAopYf.tjagds.OBdSFQPdqKyosULdv/DVIa3a', NULL, 'active', NULL, NULL, '2026-12-30 17:47:13', '2026-12-30 17:47:13');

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
-- Dumping data for table `user_password_policy`
--

INSERT INTO `user_password_policy` (`user_id`, `must_change_password`, `updated_at`) VALUES
(1, 1, '2026-12-24 11:35:18'),
(2, 0, '2026-12-30 17:41:10'),
(3, 0, '2026-12-30 07:25:56'),
(4, 0, '2026-12-30 06:43:57'),
(5, 0, '2026-12-30 06:43:57'),
(6, 0, '2026-12-30 07:26:00'),
(7, 0, '2026-12-30 07:26:07'),
(8, 0, '2026-12-30 07:26:12'),
(9, 0, '2026-12-30 07:26:16'),
(10, 0, '2026-12-30 07:26:20'),
(11, 0, '2026-12-30 06:43:57'),
(12, 0, '2026-12-30 07:26:24'),
(13, 0, '2026-12-30 07:26:28');

-- --------------------------------------------------------

--
-- Table structure for table `user_roles`
--

CREATE TABLE `user_roles` (
  `user_id` int(10) UNSIGNED NOT NULL,
  `role_id` int(10) UNSIGNED NOT NULL,
  `created_at` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `user_roles`
--

INSERT INTO `user_roles` (`user_id`, `role_id`, `created_at`) VALUES
(1, 1, '2026-12-23 22:05:38'),
(2, 2, '2026-12-25 08:47:27'),
(3, 3, '2026-12-25 08:47:27'),
(4, 52, '2026-12-25 08:47:27'),
(5, 53, '2026-12-25 08:47:27'),
(6, 5, '2026-12-25 08:47:27'),
(7, 8, '2026-12-25 08:47:27'),
(8, 10, '2026-12-25 08:47:27'),
(9, 11, '2026-12-25 08:47:27'),
(10, 12, '2026-12-25 08:47:27'),
(11, 13, '2026-12-25 08:47:27'),
(12, 9, '2026-12-25 08:47:27'),
(13, 15, '2026-12-25 08:47:27'),
(26, 17, '2026-12-30 07:52:03'),
(27, 17, '2026-12-30 12:17:01'),
(28, 17, '2026-12-30 17:47:13');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `ai_conversations`
--
ALTER TABLE `ai_conversations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `ai_knowledge_base`
--
ALTER TABLE `ai_knowledge_base`
  ADD PRIMARY KEY (`id`);
ALTER TABLE `ai_knowledge_base` ADD FULLTEXT KEY `ft_ai_qa` (`question`,`answer`,`keywords`);

--
-- Indexes for table `ai_messages`
--
ALTER TABLE `ai_messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_ai_msg_conv` (`conversation_id`,`created_at`);

--
-- Indexes for table `announcements`
--
ALTER TABLE `announcements`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_ann_published` (`is_published`,`published_at`);

--
-- Indexes for table `audit_logs`
--
ALTER TABLE `audit_logs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_audit_user` (`user_id`),
  ADD KEY `idx_audit_entity` (`entity`,`entity_id`),
  ADD KEY `idx_audit_created` (`created_at`);

--
-- Indexes for table `chairs`
--
ALTER TABLE `chairs`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_chair_role` (`role_name`);

--
-- Indexes for table `chatbot_enquiries`
--
ALTER TABLE `chatbot_enquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_chatbot_enquiry_status` (`status`,`created_at`),
  ADD KEY `idx_chatbot_enquiry_conversation` (`conversation_id`);

--
-- Indexes for table `chatbot_rate_limits`
--
ALTER TABLE `chatbot_rate_limits`
  ADD PRIMARY KEY (`visitor_hash`),
  ADD KEY `idx_chatbot_rate_window` (`window_started_at`);

--
-- Indexes for table `chatbot_settings`
--
ALTER TABLE `chatbot_settings`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `chatbot_usage`
--
ALTER TABLE `chatbot_usage`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_chatbot_usage_day` (`created_at`,`status`),
  ADD KEY `idx_chatbot_usage_visitor` (`visitor_hash`,`created_at`),
  ADD KEY `idx_chatbot_usage_conversation` (`conversation_id`,`created_at`);

--
-- Indexes for table `contact_inquiries`
--
ALTER TABLE `contact_inquiries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_contact_status` (`status`),
  ADD KEY `idx_contact_created` (`created_at`);

--
-- Indexes for table `conversations`
--
ALTER TABLE `conversations`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `conversation_participants`
--
ALTER TABLE `conversation_participants`
  ADD PRIMARY KEY (`conversation_id`,`user_id`),
  ADD KEY `fk_cp_user` (`user_id`);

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
  ADD KEY `idx_don_ref` (`merchant_reference`),
  ADD KEY `idx_donations_merchant_reference` (`merchant_reference`);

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
  ADD UNIQUE KEY `slug` (`slug`);

--
-- Indexes for table `login_attempts`
--
ALTER TABLE `login_attempts`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_login_identifier_time` (`identifier`,`attempted_at`),
  ADD KEY `idx_login_ip_time` (`ip_address`,`attempted_at`);

--
-- Indexes for table `media_library`
--
ALTER TABLE `media_library`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_media_type_cat` (`media_type`,`category`);

--
-- Indexes for table `member_profiles`
--
ALTER TABLE `member_profiles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `user_id` (`user_id`);

--
-- Indexes for table `messages`
--
ALTER TABLE `messages`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_msg_conv` (`conversation_id`,`created_at`);

--
-- Indexes for table `ministry_communications`
--
ALTER TABLE `ministry_communications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_comm_sender` (`sender_user_id`,`created_at`);

--
-- Indexes for table `newsletter_subscribers`
--
ALTER TABLE `newsletter_subscribers`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_newsletter_email` (`email`);

--
-- Indexes for table `notifications`
--
ALTER TABLE `notifications`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_notif_user_read` (`user_id`,`is_read`),
  ADD KEY `idx_notif_role` (`role_name`),
  ADD KEY `idx_notif_created` (`created_at`);

--
-- Indexes for table `notification_deliveries`
--
ALTER TABLE `notification_deliveries`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_delivery_notification` (`notification_id`);

--
-- Indexes for table `notification_reads`
--
ALTER TABLE `notification_reads`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uq_notification_user` (`notification_id`,`user_id`),
  ADD KEY `idx_notification_reads_user` (`user_id`,`read_at`);

--
-- Indexes for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pr_user` (`user_id`),
  ADD KEY `idx_pr_token` (`token`);

--
-- Indexes for table `payment_transactions`
--
ALTER TABLE `payment_transactions`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_pt_ref` (`merchant_reference`);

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
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `prayer_requests`
--
ALTER TABLE `prayer_requests`
  ADD PRIMARY KEY (`id`),
  ADD KEY `idx_prayer_status` (`status`),
  ADD KEY `idx_prayer_created` (`created_at`);

--
-- Indexes for table `push_subscriptions`
--
ALTER TABLE `push_subscriptions`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `uniq_endpoint` (`endpoint`(190));

--
-- Indexes for table `roles`
--
ALTER TABLE `roles`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `name` (`name`);

--
-- Indexes for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD PRIMARY KEY (`role_id`,`permission_id`),
  ADD KEY `fk_rp_perm` (`permission_id`);

--
-- Indexes for table `users`
--
ALTER TABLE `users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `user_password_policy`
--
ALTER TABLE `user_password_policy`
  ADD PRIMARY KEY (`user_id`);

--
-- Indexes for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD PRIMARY KEY (`user_id`,`role_id`),
  ADD KEY `idx_ur_role` (`role_id`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `ai_conversations`
--
ALTER TABLE `ai_conversations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `ai_knowledge_base`
--
ALTER TABLE `ai_knowledge_base`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=8;

--
-- AUTO_INCREMENT for table `ai_messages`
--
ALTER TABLE `ai_messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=5;

--
-- AUTO_INCREMENT for table `announcements`
--
ALTER TABLE `announcements`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `audit_logs`
--
ALTER TABLE `audit_logs`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=96;

--
-- AUTO_INCREMENT for table `chairs`
--
ALTER TABLE `chairs`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `chatbot_enquiries`
--
ALTER TABLE `chatbot_enquiries`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `chatbot_usage`
--
ALTER TABLE `chatbot_usage`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=3;

--
-- AUTO_INCREMENT for table `contact_inquiries`
--
ALTER TABLE `contact_inquiries`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `conversations`
--
ALTER TABLE `conversations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `departments`
--
ALTER TABLE `departments`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=33;

--
-- AUTO_INCREMENT for table `donations`
--
ALTER TABLE `donations`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `donation_receipts`
--
ALTER TABLE `donation_receipts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `events`
--
ALTER TABLE `events`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `login_attempts`
--
ALTER TABLE `login_attempts`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=81;

--
-- AUTO_INCREMENT for table `media_library`
--
ALTER TABLE `media_library`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `member_profiles`
--
ALTER TABLE `member_profiles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `messages`
--
ALTER TABLE `messages`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `ministry_communications`
--
ALTER TABLE `ministry_communications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `newsletter_subscribers`
--
ALTER TABLE `newsletter_subscribers`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notifications`
--
ALTER TABLE `notifications`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;

--
-- AUTO_INCREMENT for table `notification_deliveries`
--
ALTER TABLE `notification_deliveries`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `notification_reads`
--
ALTER TABLE `notification_reads`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `password_resets`
--
ALTER TABLE `password_resets`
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
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=37;

--
-- AUTO_INCREMENT for table `prayer_requests`
--
ALTER TABLE `prayer_requests`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `push_subscriptions`
--
ALTER TABLE `push_subscriptions`
  MODIFY `id` bigint(20) UNSIGNED NOT NULL AUTO_INCREMENT;

--
-- AUTO_INCREMENT for table `roles`
--
ALTER TABLE `roles`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=259;

--
-- AUTO_INCREMENT for table `users`
--
ALTER TABLE `users`
  MODIFY `id` int(10) UNSIGNED NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=29;

--
-- Constraints for dumped tables
--

--
-- Constraints for table `ai_messages`
--
ALTER TABLE `ai_messages`
  ADD CONSTRAINT `fk_ai_msg_conv` FOREIGN KEY (`conversation_id`) REFERENCES `ai_conversations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `conversation_participants`
--
ALTER TABLE `conversation_participants`
  ADD CONSTRAINT `fk_cp_conv` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_cp_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `member_profiles`
--
ALTER TABLE `member_profiles`
  ADD CONSTRAINT `fk_member_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `messages`
--
ALTER TABLE `messages`
  ADD CONSTRAINT `fk_msg_conv` FOREIGN KEY (`conversation_id`) REFERENCES `conversations` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `notification_reads`
--
ALTER TABLE `notification_reads`
  ADD CONSTRAINT `fk_notification_reads_notification` FOREIGN KEY (`notification_id`) REFERENCES `notifications` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_notification_reads_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `password_resets`
--
ALTER TABLE `password_resets`
  ADD CONSTRAINT `fk_pr_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `role_permissions`
--
ALTER TABLE `role_permissions`
  ADD CONSTRAINT `fk_rp_perm` FOREIGN KEY (`permission_id`) REFERENCES `permissions` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_rp_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_password_policy`
--
ALTER TABLE `user_password_policy`
  ADD CONSTRAINT `fk_user_password_policy_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;

--
-- Constraints for table `user_roles`
--
ALTER TABLE `user_roles`
  ADD CONSTRAINT `fk_ur_role` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `fk_ur_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

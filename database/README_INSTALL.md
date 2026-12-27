# Altar at the Gates Ministries — Database Installation

The application uses **two separate databases**:

- Website/public content: `altaratthegate_websites`
- System/authentication/communications: `altaratthegate_systems`

Use the exact database names created in Webuzo. If Webuzo prefixes them (for example, `account_altaratthegate_systems`), set those exact names in `.env`.

## Fresh installation

1. Create the two databases in Webuzo/cPanel/phpMyAdmin and grant the application database user privileges on both.
2. Select the website database in phpMyAdmin and import `database/website/altaratthegate_websites.sql`.
3. Select the system database and import `database/system/altaratthegate_systems.sql`.
4. Apply the system upgrades in this order:
   - `database/system/2026_05_24_repair_system.sql`
   - `database/system/2026_12_24_notifications_and_security_system.sql`
   - `database/system/2026_12_24_notification_reads.sql`
   - `database/system/2026_12_24_premium_chatbot.sql`
   - `database/system/2026_12_24_account_security.sql`
5. Apply the website upgrades in this order:
   - `database/website/2026_05_24_repair_website.sql`
   - `database/website/2026_12_24_restore_and_upgrade_website.sql`
6. Configure `.env` from `.env.production.example` and verify `/api/health` reports both databases as healthy.

The two base SQL dumps create the original schema and should be imported into **empty databases only**. Do not import a base dump over a live database. The dated repair/upgrade scripts use additive or `IF NOT EXISTS` / `INSERT IGNORE` operations and are intended for existing installations; review each script before running it on a heavily customised database and keep a backup first.

## Additive ministry role and 2027 event migration

For a base or existing installation, apply both files in `database/migrations/` through phpMyAdmin or the MySQL CLI:

1. Select the system database and apply `database/migrations/2026_12_24_roles_chairs_departments_and_setup.sql`.
2. Select the website database and apply `database/migrations/2026_12_24_may_2027_event.sql`.

These migration files are rerunnable and additive. They use `CREATE TABLE IF NOT EXISTS`, `INSERT IGNORE`, or `ON DUPLICATE KEY UPDATE`; they do not re-import or modify the base dumps and they do not configure payment credentials.

The public giving form now creates a secure `awaiting_response` giving request. It does not publish or distribute bank/mobile-money account details. The finance, accountant, board chair, committee chair, and administrator roles receive a dashboard notification and can privately mark the request as responded, accounts shared, or payment confirmed.

## Existing installation

Do not re-import either base SQL dump. Back up both databases, then apply only the dated repair/upgrade scripts listed above, in the stated order. The notification-read migration depends on the `users` and `notifications` tables already existing.

## Initial administrator

The system database seed contains one active administrator:

- Email: `admin@altaratthegatesministries.org`
- Initial password: `ChangeMeNow!123`

The password hash in the supplied SQL dump was verified against that initial password. Change it immediately after the first successful sign-in. No separate board or department accounts are seeded; create those through authorised account administration after deployment.

## Required application configuration

Set `APP_ENV=production`, the real HTTPS `APP_URL` and `FRONTEND_URL`, and a newly generated `APP_KEY` with at least 32 random characters. Set the correct database host, names, users and passwords. Never put real credentials in a source archive or public repository.

Enable PHP `pdo_mysql`, `openssl`, `fileinfo` and `json`. Enable `curl` for integrations that make outbound HTTP requests (including Pesapal). `mbstring` is recommended; the application now has fallbacks for its limited text operations when that extension is absent.

Keep `PESAPAL_ENABLED=false` until official credentials, callback/IPN configuration and end-to-end payment tests are complete.

# Altar at the Gates Ministries — Database Installation

The application uses **two separate databases**:

- Website/public content: `altaratthegate_websites`
- System/authentication/communications: `altaratthegate_systems`

Use the exact database names created in Webuzo. If Webuzo prefixes them (for example, `account_altaratthegate_systems`), set those exact names in `.env`.

## Fresh installation

1. Create the two databases in Webuzo/cPanel/phpMyAdmin and grant the application database user privileges on both.
2. Select the website database in phpMyAdmin and import `database/website/altaratthegate_websites.sql`.
3. Select the system database and import `database/system/altaratthegate_systems.sql`.
4. Apply the additive reconciliation migrations in `database/migrations/` (safe and rerunnable even on the base dumps):
   - Select `altaratthegate_systems` and import `database/migrations/2026_12_29_production_reconcile_system.sql`.
   - Select `altaratthegate_websites` and import `database/migrations/2026_12_29_production_reconcile_website.sql`.
5. Configure `.env.production` (or `.env`) and verify `/api/health` reports both databases as healthy.

The two base SQL dumps create the original schema and should be imported into **empty databases only**. Do not import a base dump over a live database. The dated reconciliation migrations use `CREATE TABLE IF NOT EXISTS` and `INFORMATION_SCHEMA` guards; they never drop, truncate, delete, or overwrite records, and keep a backup first.

## Additive production reconciliation migrations

For a base or existing installation, apply both files in `database/migrations/` through phpMyAdmin or the MySQL CLI:

1. Select `altaratthegate_systems` and apply `database/migrations/2026_12_29_production_reconcile_system.sql`.
2. Select `altaratthegate_websites` and apply `database/migrations/2026_12_29_production_reconcile_website.sql`.

These migrations are rerunnable and additive. They add any missing tables/columns required by the current application (login throttling, password policy, notification reads, newsletter subscriptions, payment transactions/webhooks, donation receipts, password resets, Daily Word and event engagement). They do not re-import or modify the base dumps and they do not configure payment credentials.

The public giving form now creates a secure `awaiting_response` giving request. It does not publish or distribute bank/mobile-money account details. The finance, accountant, board chair, committee chair, and administrator roles receive a dashboard notification and can privately mark the request as responded, accounts shared, or payment confirmed.

## Existing installation

Do not re-import either base SQL dump. Back up both databases, then apply the two `2026_12_29_production_reconcile_*` migrations above. The system migration depends on the `users` and `notifications` tables already existing.

## Initial administrator

The system database seed contains one active administrator:

- Email: `admin@altaratthegatesministries.org`
- Initial password: `ChangeMeNow!123`

The password hash in the supplied SQL dump was verified against that initial password. Change it immediately after the first successful sign-in. No separate board or department accounts are seeded; create those through authorised account administration after deployment.

## Required application configuration

Set `APP_ENV=production`, the real HTTPS `APP_URL` and `FRONTEND_URL`, and a newly generated `APP_KEY` with at least 32 random characters. Set the correct database host, names, users and passwords. Never put real credentials in a source archive or public repository.

Enable PHP `pdo_mysql`, `openssl`, `fileinfo` and `json`. Enable `curl` for integrations that make outbound HTTP requests (including Pesapal). `mbstring` is recommended; the application now has fallbacks for its limited text operations when that extension is absent.

Keep `PESAPAL_ENABLED=false` until official credentials, callback/IPN configuration and end-to-end payment tests are complete.

# Additive Database Migrations

Apply these migrations only to the named database. Back up the database before deployment.
Use the exact database names created on the hosting account (for example `altaratthegate_systems` and `altaratthegate_websites`, or any hosting-prefixed equivalents configured in `.env.production`).

1. Open phpMyAdmin and select the **system** database (`altaratthegate_systems`).
2. Import `2026_12_29_production_reconcile_system.sql`, `2026_12_30_office_dashboards_system.sql`, `2026_12_30_engagement_workflow_system.sql`, and `2026_12_30_member_leader_messaging_system.sql`.
3. Select the **website** database (`altaratthegate_websites`).
4. Import `2026_12_29_production_reconcile_website.sql` and `2026_12_30_office_dashboards_website.sql`.

These migrations are additive and rerunnable. They use `CREATE TABLE IF NOT EXISTS` and `INFORMATION_SCHEMA` guards, so they work on both fresh and existing installations without dropping, truncating, deleting, or overwriting records. They do not replace the base SQL dumps, reset accounts, create passwords, or configure payment credentials.

The system migration adds login throttling, notification-read tracking, password-policy support, newsletter subscriptions, payment transactions/webhooks, donation receipts, password resets, and the secure giving-request fields on `donations`.

The website migration adds newsletter subscriptions and Daily Word / event engagement tables.

The `2026_12_30_office_dashboards_system.sql` and `2026_12_30_office_dashboards_website.sql` migrations reconcile the office and admin dashboard infrastructure. Both run `CREATE TABLE IF NOT EXISTS` for `roles`, `departments`, and `chairs`, then seed the dashboard roles, the ten departments (`national-gates`, `international-gates`, `events`, `missions`, `daily-word`, `communications`, `prayer`, `finance`, `media`, `content`), and the three chair offices (`board_chair`, `committee_chair`, `assistant_chair`) with `INSERT IGNORE` on their unique keys. The website migration also creates `announcements` and `media_library` if they are absent. Existing rows are never updated or overwritten, so rerunning the files is a no-op on a healthy database. Verified against scratch copies of both base dumps with the dashboard tables and seed rows removed: both files restored the schema and seeds, and a second run changed nothing.

The `2026_12_30_engagement_workflow_system.sql` migration adds nullable `response_note` columns to `contact_inquiries` and `prayer_requests` so replies recorded by staff persist.

The `2026_12_30_member_leader_messaging_system.sql` migration adds the `channel` column (default `team`) to `conversations`, the `last_read_message_id` read marker to `conversation_participants`, plus supporting indexes, and creates the messaging tables if they are absent. Existing team conversations remain `team`; member messages to leaders use `member`. Existing read timestamps stay effective until each participant next opens a conversation. Apply (or re-run) this system migration before members use the new Messages section. Note: the `conversations` table and related tables are part of the existing base schema; this migration only adds what is missing and preserves all records.

The public giving workflow stores a first-contact request with status `awaiting_response`. No public account details are returned. Authorized finance and board roles can respond and update the status from the Donations dashboard.

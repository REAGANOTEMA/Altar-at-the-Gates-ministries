# Additive Database Migrations

Apply these migrations only to the named database. Back up the database before deployment.
Use the exact database names created on the hosting account (for example `altaratthegate_systems` and `altaratthegate_websites`, or any hosting-prefixed equivalents configured in `.env.production`).

1. Open phpMyAdmin and select the **system** database (`altaratthegate_systems`).
2. Import `2026_12_29_production_reconcile_system.sql`.
3. Select the **website** database (`altaratthegate_websites`).
4. Import `2026_12_29_production_reconcile_website.sql`.

These migrations are additive and rerunnable. They use `CREATE TABLE IF NOT EXISTS` and `INFORMATION_SCHEMA` guards, so they work on both fresh and existing installations without dropping, truncating, deleting, or overwriting records. They do not replace the base SQL dumps, reset accounts, create passwords, or configure payment credentials.

The system migration adds login throttling, notification-read tracking, password-policy support, newsletter subscriptions, payment transactions/webhooks, donation receipts, password resets, and the secure giving-request fields on `donations`.

The website migration adds newsletter subscriptions and Daily Word / event engagement tables.

The public giving workflow stores a first-contact request with status `awaiting_response`. No public account details are returned. Authorized finance and board roles can respond and update the status from the Donations dashboard.

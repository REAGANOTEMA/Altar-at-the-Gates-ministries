# Additive Database Migrations

Apply these migrations only to the named database. Back up the database before deployment.

1. Open phpMyAdmin and select `altaratthegate_system`.
2. Import `2026_12_24_roles_chairs_departments_and_setup.sql`.
3. Select `altaratthegate_website`.
4. Import `2026_12_24_may_2027_event.sql`.

The migrations are additive and rerunnable. They do not replace the base SQL dumps, reset accounts, create passwords, or configure payment credentials.

The system migration adds the role/department structure, login throttling, notification tables, password-policy support, secure giving-request fields, and the role permissions used by the dashboard.

The public giving workflow stores a first-contact request with status `awaiting_response`. No public account details are returned. Authorized finance and board roles can respond and update the status from the Donations dashboard.

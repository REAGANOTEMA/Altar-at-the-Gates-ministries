# Installation — Local / XAMPP and Webuzo

## Prerequisites
- PHP 8.2+ with `pdo_mysql`, `openssl`, `fileinfo` and `json` enabled.
- MySQL or MariaDB.
- Node.js 18+ for building the React frontend.
- `curl` enabled if outbound payment/API integrations are to be used.

## Database setup

This project uses two databases, not one combined database:

- `altaratthegate_websites`
- `altaratthegate_systems`

For a fresh installation, create both databases and import the matching base dump:

1. Website DB: `database/website/altaratthegate_websites.sql`
2. System DB: `database/system/altaratthegate_systems.sql`

Then apply the dated migrations in `database/README_INSTALL.md`. For an existing live installation, back up first and apply only the dated repair/upgrade scripts; never re-import a base dump over live data.

## Local XAMPP

1. Place the project in `C:\xampp\htdocs\Altar at the Gates ministries`.
2. Start Apache and MySQL.
3. Create/import the two databases as described above.
4. Copy `.env.example` to `.env` and set both DB names/users/passwords, `APP_URL`, `FRONTEND_URL` and a random `APP_KEY` of at least 32 characters.
5. Build/run the frontend:

   ```powershell
   cd "C:\xampp\htdocs\Altar at the Gates ministries\frontend"
   npm ci
   npm run dev
   ```

6. Open `http://localhost:5173`. The Vite development proxy forwards `/api` to the local PHP application.

## Webuzo production

1. Create the two databases and grant the application database user access to both.
2. Configure a production `.env` using `.env.production.example`; use exact Webuzo database names and host.
3. Build the frontend with `npm ci` and `npm run build` on a machine with internet/package access.
4. Upload the contents of `frontend/dist/` to the domain document root and place `backend/` beside `index.html`.
5. Preserve the hardened `.htaccess` and `backend/storage/uploads/.htaccess` files.
6. Confirm `/api/health` reports both databases as healthy, then test the seeded administrator login.

## Initial administrator and office accounts

- Email: `admin@altaratthegatesministries.org`
- Initial password: `ChangeMeNow!123`

Change the seeded administrator password immediately after the first successful sign-in. Only that administrator is included in the supplied seed data; official office-holder email addresses were not supplied, so no additional accounts are fabricated. After applying `2026_12_24_account_security.sql`, an authorized administrator can create accounts and assign the seeded department roles. The system generates a unique temporary password, displays it once, and requires the user to change it before using protected ministry tools. Share that temporary password only through a private channel.

## Important integrations

Pesapal remains disabled until credentials and official callback/IPN configuration have been supplied and tested. The password-reset flow currently provides an administrator-assisted response; automated reset email delivery must be configured and verified before promising self-service password resets.

## Ministry assistant

The assistant uses verified ministry information when no OpenAI key is configured. To enable OpenAI Responses API answers, set `OPENAI_API_KEY` and optionally `OPENAI_MODEL` (the template defaults to `gpt-4o-mini`) in the private server `.env`. Never add the key to frontend code or source control. The hosting PHP runtime needs cURL and outbound HTTPS access. Apply `database/system/2026_12_24_premium_chatbot.sql` and `database/system/2026_12_24_account_security.sql` on the system database before enabling chatbot and account administration. Answers use verified website information where available, but AI output is not guaranteed to be correct; visitors are told to confirm important details with the ministry.

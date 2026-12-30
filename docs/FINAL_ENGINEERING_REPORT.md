# Final Functional Audit, Repair and Production Readiness Report

Date: 2026-12-30
Project: `C:\xampp\htdocs\Altar at the Gates ministries`

## Verification scope

- All runtime verification below was performed locally against an isolated MariaDB 10.4.32 test instance (port 3307, local scratch data) and PHP 8.0.30 built-in server (port 8099). It is **not** production verification.
- Production/live hosting was not accessed, no production database migration was executed, and no existing production records were modified.
- Interactive browser click-through (typing/submitting/modals) was not automated. UI behavior was verified by TypeScript type-checking, production build, PHP syntax checks, route-shell/asset checks, API integration tests, and a headless Chrome render smoke check of the built login page and the authenticated `/portal/messages` page (confirmed rendered "Messages & Leaders", "My Conversations", and "Available Leaders" from the live local API; the temporary account was deleted afterward).
- Latest pass (member portal, member-to-leader messaging, leader Member Messages inbox, Daily Words hardening): local API integration suite executed with `SUMMARY pass=243 fail=0` (exit 0) after cleanup verification; final production build and deployment package regenerated (168 files).

## 1. Dashboards and modules audited

Public: Home, About, Founder, Leadership, National Gates, International Gates, Gate detail, Ministry Activities, Missions, Mission detail, Testimonies, Events, Event detail/registration, Daily Word, Daily Word detail/comments/reactions, Partner, Give, Give success, Contact, Search, Privacy, Terms, Login, Register, Forgot Password, 404.

Admin/Portal: Admin dashboard shell, Security, Website, Content (settings, hero slides, gates, missions, leadership, testimonies, announcements, media library), Departments, Events and registrations, Daily Words, Donations, Messages (contact inquiries, prayer requests, team messaging, Member Messages), Users, Settings, Chatbot; Member dashboard, Member Messages & Leaders (`/portal/messages`) and member profile.

## 2. Broken/incomplete features found

- Admin Events page lacked full event field management, publish/draft controls, registration management, registration status updates, active registration counts and CSV export.
- Admin Settings page was informational/partial and did not persist ministry settings or expose safe system diagnostics.
- Content manager lacked media deletion and giving settings fields.
- Messages admin page did not persist response notes, did not support team replies/status workflow, and could hide prayer-request load failures.
- Member dashboard showed hardcoded verse/static data instead of real `/member/overview` data and notification/read actions.
- Public pages relied on inconsistent response handling/loading/error states; several public routes needed API-aligned fields and empty/error handling.
- Team messaging allowed selecting/creating conversations with non-staff/member accounts through the contacts/participant path.
- Several backend list/comment/reaction/word endpoints returned silent empty `200` success on DB unavailability/errors instead of a real `503`.
- Public leadership endpoint returned duplicate imported rows (three repeated copies per person).
- Daily word creation returned HTTP `200` without a message instead of `201`.
- Admin media deletion endpoint/UI was missing.
- Contact/prayer reply notes had no persisted schema fields.
- Deployment root shells/asset references were stale relative to the rebuilt frontend, and the deploy packager could carry runtime/dev private files if present.
- Members had no direct in-portal way to message leaders or track unread replies; `/portal/messages` did not exist and member dashboard had no messaging/prayer shortcuts.
- Admin Messages had no Member Messages inbox/tab; non-oversight leaders could not see only assigned conversations, and oversight leaders had no read-only-to-participate workflow. Non-participant oversight also accumulated misleading unread badges.
- Unread state relied only on second-precision `last_read_at`, so messages created in the same second as a read could be missed.
- PHP default timezone (`Europe/Berlin`) differed from the database session UTC timezone, so a Daily Word published with a blank `published_at` could be hidden from the public for up to about an hour; scheduled future words could also send premature notifications.
- Daily Word create/update lacked complete validation for title length, status, date format, and URL schemes.

## 3. Root causes

- Dashboard pages were built as partial UI prototypes calling only a subset of available backend operations.
- Backend controllers had inconsistent error contracts (`json_response(['data' => []])` on failure) and incomplete validation/authorization on newer team-message and engagement endpoints.
- Schema lacked additive columns for response notes.
- Public leadership data import duplicated rows without a read-side dedupe or cleanup migration.
- Frontend build output and root fallback route shells were not synchronized after source changes.
- Deployment packaging copied broad directories without explicit exclusion of dev/runtime/private files.
- Member-leader communication was not separated from staff `team` conversations, the staff inbox had no member channel view, and unread tracking used only timestamp ordering.
- `now_sql()` used PHP's local timezone while PDO sessions and MySQL `NOW()` used UTC, causing publication window mismatches and premature scheduled notifications.
- Daily Word write paths had incomplete server-side validation and did not guard notifications against future publication dates.

## 4. Features repaired

- Events admin: complete create/edit/delete, publish/unpublish, paid/free/capacity/registration toggles, validation, retry/error states, registrations list, confirm/registered/cancel actions, capacity enforcement, CSV export.
- Settings admin: real ministry settings load/save with validation, dirty state, save/discard/refresh, and read-only system diagnostics without secrets.
- Content admin: media delete with confirmation and safe endpoint; giving title/instructions settings fields.
- Messages admin: role-aware tabs, persisted response notes for contact/prayer requests, status transitions, mailto draft (explicitly not auto-sent), team contacts/conversations/create/open/reply/close/reopen/unread/polling/deep-links.
- Member dashboard: real overview data (upcoming events, latest Daily Word, notifications with mark-read actions, giving summary/history), loading/error/retry/refresh states.
- Public pages: real API data, validation/loading/error/empty handling, safe links and submission flows, event/daily word comments/reactions/read, search, testimony submission.
- Backend hardening: honest 503 errors for unavailable storage instead of fake empty success; team messaging restricted to staff roles; read-side leadership dedupe; daily word create returns 201 with message.
- Frontend deployment: rebuilt and synchronized root `index.html`, root `assets/`, all 85 route/index HTML shells (including new `portal/messages`), and service worker cache version (`altar-v10`).
- Member portal: added `/portal/messages` ("Messages & Leaders") with conversation list, leader directory, new-message modal, prayer/support categories, reply form, close/reopen control, unread badges, polling, deep links, loading/empty/error/validation states, and mobile/desktop layout; added nav item and dashboard cards/panels for unread messages, recent conversations, and prayer requests.
- Member-to-leader backend: added member leader directory and member conversation endpoints with leader-role filtering, participant privacy, validation, transactional create/reply, notifications to selected leaders, accurate `last_read_message_id` unread tracking, and automatic creator read markers.
- Leader inbox: added Member Messages tab to Admin Messages with oversight vs assigned scoping, member name/email, participants/roles, reply auto-join for oversight, close/reopen, search, polling, unread badges, and deep links; existing contact/prayer/team tabs preserved.
- Daily Words: added timezone alignment (`date_default_timezone_set('UTC')` in bootstrap), schedule-aware public visibility, notification only on immediate publish, full validation (title/content lengths, status, date, safe URL schemes, author/image/prayer limits), 201 create response, clean 503 DB-error handling, and archive preservation.

## 5. CRUD coverage

- Users: create/edit/activate/deactivate/role assignment/password reset/forced password change/search/filter (local API verified).
- Events: full CRUD, publish state, registrations CRUD/status, capacity, CSV export (local API verified).
- Daily Words: create/update/archive, draft/review/published/archived statuses, scheduled publication, comments/reactions/read (local API verified, including 243-check latest suite).
- Member conversations: create/read/reply/close/reopen with participant privacy, multi-leader recipients, oversight read access, notifications, and unread clearing (local API verified).
- Member portal dashboard: overview unread counts, recent conversations, prayer requests, leader count, and messages shortcuts from real DB data (local API verified; browser click-through not run).
- Testimonies: public submission, admin moderation approve/reject, public visibility (local API verified).
- Announcements: create/update/delete, publish visibility (local API verified).
- Contact inquiries and prayer requests: public create, admin list/status/response note persistence (local API verified).
- Team messages: contacts, conversations, messages, close/reopen, unread/read state (local API verified).
- Media: upload validation (rejects executable PHP), list, delete, missing delete 404 (local API verified).
- Donations: admin listing/status update; public giving request flow remains dependent on configured Pesapal credentials for live payment.

## 6. Posting/publication workflows

- Draft or unpublished events/announcements/daily words return 404 publicly until published; publishing exposes them through public endpoints.
- Scheduled Daily Words with a future `published_at` stay hidden from public list/detail and member overview until due, and do not send premature notifications; immediate publishes with blank `published_at` become visible at once (UTC alignment verified).
- Unpublish and archive hide Daily Words publicly while preserving the database record; archive status is stored as `archived`.
- Testimonies stay hidden until approved.
- Admin/API write authorization and role checks verified through integration tests.

## 7. Messaging/communication

- Contact and prayer workflows persist status and response notes.
- Team messaging supports staff-only contacts/conversations, unread counts, message send, closed-conversation rejection (`409`), reopen, and participant visibility rules.
- Member-to-leader messaging uses the `member` channel: members select one or more active staff leaders, create a conversation with an initial message, receive in-app notifications/reply links, and cannot see other members' conversations. Leaders see member conversations in Admin Messages -> Member Messages (oversight roles see all; other staff see only assigned conversations and get `404` for unassigned ones).
- Leader replies notify the member (`/portal/messages?conversation=ID`); member follow-ups notify assigned leaders (`/admin/messages?tab=members&conversation=ID`). Read state uses an additive `last_read_message_id` marker with legacy `last_read_at` fallback.
- Oversight leaders who read without participating see zero unread badge; replying auto-joins the conversation and records the sender marker.
- Real email/SMS delivery is **not** claimed: SMTP/email credentials are not verified in the current environment. The UI provides a mailto draft and clearly states it does not auto-send; in-app notifications are real DB records.

## 8. File uploads/downloads

- Media upload validates type and rejects PHP/executable upload; stored files are managed by the existing backend upload path and deletion removes metadata/file safely.
- CSV export for event registrations is generated client-side from real registration data.
- No live uploads were overwritten; local test upload files were removed.

## 9. API/backend completion

- Added/completed routes for event registrations, registration status, system info, media delete, team contacts/conversations/messages, testimony submission, and engagement workflows.
- Added member-leader API routes: `GET /member/leaders`, `GET/POST /member/conversations`, `GET/PATCH /member/conversations/{id}`, `POST /member/conversations/{id}/messages`, `GET /admin/member-conversations`, `GET/PATCH /admin/member-conversations/{id}`, `POST /admin/member-conversations/{id}/messages`.
- Completed/hardened Daily Word routes: `POST /admin/daily-words` (201 on success), `PUT /admin/daily-words/{id}`, `DELETE /admin/daily-words/{id}` (archive), public `GET /daily-words`, `GET /daily-words/{id}` (schedule-aware), plus schedule-aware member overview.
- Backend syntax check passed for all PHP files under `backend/` and `api.php`; the final edits were re-linted individually with no syntax errors.
- All API requests in the local test suite returned expected methods, status codes, validation errors, auth errors, and JSON error shapes.

## 10. Workflows repaired end-to-end

- Event: admin creates -> public sees -> registration submitted -> capacity enforced -> admin confirms/cancels -> capacity recalculated -> CSV export.
- Daily Word: admin creates/publishes -> public detail/comments/reactions/read -> archive hides publicly.
- Testimony: public submit -> admin approve/reject -> public visibility changes.
- Engagement: contact/prayer public submit -> admin updates status/note -> persisted after refresh/reload query.
- Team messaging: staff conversation create -> participant sees unread -> open marks read -> reply -> close blocks sending -> reopen resumes.
- Member/leader messaging: member creates prayer/direct/support/admin conversation -> selected leader notified -> leader opens conversation marks read -> leader replies -> member unread/notification -> member reads/replies -> same-second unread count increments correctly -> close blocks both sides with `409` -> oversight/owner reopen -> oversight reply auto-joins -> member sees reply and unread clears. Multi-leader conversation only notifies/visible to assigned participants; non-participants and other members receive `404`; team conversations do not leak into member routes or member inbox.
- Daily Word publishing: draft hidden -> leader publishes immediate -> public list/detail visible at once -> member notification -> member marks notification read -> draft-to-published transition notifies; future schedule stays hidden with no premature notification; unpublish/archive hide publicly while preserving records; invalid inputs rejected with `422` and no DB row.
- User management: admin create -> temp password login -> forced password change blocks admin API -> update/reset flow.

## 11. Database queries and schema

- Preserved existing database names and connection configuration behavior.
- Prepared statements, transactions, validation, duplicate handling (`409`), capacity checks (`409`), ownership checks, and timestamp updates verified in local test DB.
- Additive migrations only; no destructive schema changes were made. Member messaging migration adds `conversations.channel` (default `team`), `conversation_participants.last_read_message_id`, and supporting indexes; existing rows remain valid and legacy read timestamps stay effective.
- `backend/config/bootstrap.php` now sets PHP timezone to UTC to match PDO/MySQL session UTC so `now_sql()`, `time()`, `strtotime()`, and `NOW()` agree.
- Production migrations were **not executed** and must be applied only after backup and authorization.

## 12. Permissions and RBAC

- Verified unauthenticated admin/member access `401`, member admin access `403`, staff-without-message-role `403`, and team conversation restrictions.
- Team contacts/participants now exclude ordinary `member` accounts.
- Member messaging: only active staff-role accounts can be selected as leaders; disabled leaders/non-leaders are rejected (`422`). Members can only read/reply/update their own conversations (`404` otherwise). Non-oversight leaders see only assigned member conversations (`404` for others); oversight roles see all and can reply to join. Members are blocked (`403`) from all leader inbox endpoints; non-leader AI/other roles cannot post Daily Words without the required permission (`403`).
- Staff roles allowed to post Daily Words include the configured dashboard roles (`super_admin`, `founder`, `executive_director`, `ministry_admin`, `daily_word_editor`, `content_editor`, `media_manager`, etc., per backend role check); local test verified `daily_word_editor` and `media_manager` create/publish and `member` `403`.
- Admin UI navigation reflects role access; backend remains the enforcement point.

## 13. Security fixes and protections

- No fake success responses on storage failures.
- Server-side validation and authorization for new endpoints, including conversation subject/body/type/participant checks, max lengths, closed-conversation `409`, and Daily Word title/content/status/date/URL scheme validation (`javascript:` and `ftp://` rejected).
- Media upload rejection of executable PHP files.
- Member conversation privacy and oversight authorization verified; notification links use only internal routes; no passwords/tokens/hashes are returned in API responses or test output.
- System diagnostics omit secrets, passwords, and raw PDO details.
- Error messages do not expose sensitive database credentials.
- Existing `.env`/`.env.production` secrets are excluded from the deployment archive; no credentials are printed in this report.

## 14. Performance considerations

- Frontend production bundle built with Vite (single bundle ~767 kB minified, ~197 kB gzip; CSS ~74.8 kB minified, ~15.1 kB gzip).
- Existing API queries were kept prepared and targeted; public leadership dedupe is performed in SQL; member conversation list unread uses one subquery with ID-based read condition; polling intervals are 15 seconds on messaging pages and existing 30-second notification poll.
- Service worker cache bumped to `altar-v10` to prevent stale shell/assets after the new bundle and `portal/messages` route; route shells updated to new hashed bundle.

## 15. Files modified

Backend:
- `backend/api/index.php`
- `backend/controllers/ContentController.php`
- `backend/controllers/DonationController.php`
- `backend/controllers/WebsiteAdminController.php`
- `backend/controllers/TeamMessageController.php` (new)
- `backend/middleware/auth.php`

Frontend source:
- `frontend/src/components/layout/DashboardLayout.tsx`
- `frontend/src/hooks/useApi.ts`
- `frontend/src/pages/admin/AdminContentPage.tsx`
- `frontend/src/pages/admin/AdminEventsPage.tsx`
- `frontend/src/pages/admin/AdminMessagesPage.tsx`
- `frontend/src/pages/admin/AdminSettingsPage.tsx`
- `frontend/src/pages/member/MemberDashboard.tsx`
- `frontend/src/pages/public/ContactPage.tsx`
- `frontend/src/pages/public/DailyWordDetailPage.tsx`
- `frontend/src/pages/public/DailyWordPage.tsx`
- `frontend/src/pages/public/EventDetailPage.tsx`
- `frontend/src/pages/public/EventsPage.tsx`
- `frontend/src/pages/public/GateDetailPage.tsx`
- `frontend/src/pages/public/HomePage.tsx`
- `frontend/src/pages/public/InternationalGatesPage.tsx`
- `frontend/src/pages/public/LeadershipPage.tsx`
- `frontend/src/pages/public/MissionDetailPage.tsx`
- `frontend/src/pages/public/MissionsPage.tsx`
- `frontend/src/pages/public/NationalGatesPage.tsx`
- `frontend/src/pages/public/SearchPage.tsx`
- `frontend/src/pages/public/TestimoniesPage.tsx`
- `frontend/src/utilities/content.ts` (new)
- `frontend/public/service-worker.js`

Deployment/runtime:
- `index.html`
- 85 static route/index `index.html` files updated to the new bundle hashes, including new `portal/messages/index.html`
- `assets/index-N_TTJw1m.js` (current production bundle)
- `assets/index-jDP3B86q.css` (current production stylesheet)
- old root bundles (`index-DEAivC1o.js`, `index-TwQGvHOj.css`) removed/replaced after rebuild
- `service-worker.js` (cache `altar-v10`)
- `scripts/build-deploy-package.ps1`

Latest pass member/leader/Daily Word modifications:
- `backend/config/bootstrap.php` (UTC timezone alignment)
- `backend/controllers/MemberMessageController.php` (new)
- `backend/controllers/TeamMessageController.php` (ID-based unread/read marker with legacy fallback)
- `backend/controllers/ContentController.php` (member overview messaging fields, schedule-aware public Daily Words, create validation/201/notifications, overview unread query)
- `backend/controllers/WebsiteAdminController.php` (Daily Word update validation, notification guard, helper notifications)
- `frontend/src/App.tsx` (portal messages route)
- `frontend/src/components/layout/DashboardLayout.tsx` (member Messages & Leaders nav and admin messages access)
- `frontend/src/pages/member/MemberMessagesPage.tsx` (new)
- `frontend/src/pages/member/MemberDashboard.tsx` (messages/prayer panels, cards, overview mapping)
- `frontend/src/pages/admin/AdminMessagesPage.tsx` (Member Messages tab and panel)
- `frontend/public/service-worker.js` (cache `altar-v10`)
- `database/migrations/2026_12_30_member_leader_messaging_system.sql`
- `database/migrations/README.md`
- `docs/FINAL_ENGINEERING_REPORT.md` (this report)

## 16. Files created

- `backend/controllers/TeamMessageController.php`
- `backend/controllers/MemberMessageController.php`
- `frontend/src/pages/member/MemberMessagesPage.tsx`
- `frontend/src/utilities/content.ts`
- `portal/messages/index.html` (new route shell)
- `database/migrations/2026_12_29_production_reconcile_system.sql`
- `database/migrations/2026_12_29_production_reconcile_website.sql`
- `database/migrations/2026_12_30_office_dashboards_system.sql`
- `database/migrations/2026_12_30_office_dashboards_website.sql`
- `database/migrations/2026_12_30_engagement_workflow_system.sql`
- `database/migrations/2026_12_30_member_leader_messaging_system.sql`
- `database/migrations/README.md`
- `database/README_INSTALL.md`
- `docs/FINAL_ENGINEERING_REPORT.md` (this report)
- `deploy-output/altar-at-the-gates-upload/` and `deploy-output/altar-at-the-gates-upload.zip` (generated package, not source)

## 17. SQL migration

Files under `database/migrations/` (apply only to the named database; full instructions in `database/migrations/README.md`):

**System database**
- `2026_12_29_production_reconcile_system.sql` - login throttling, notification-read tracking, password-policy support, newsletter subscriptions, payment transactions/webhooks, donation receipts, password resets, secure giving-request fields.
- `2026_12_30_office_dashboards_system.sql` - `roles`/`departments`/`chairs` tables with `INSERT IGNORE` dashboard role and office seed rows; preserves existing rows.
- `2026_12_30_engagement_workflow_system.sql` - nullable `response_note` on `contact_inquiries` and `prayer_requests`.
- `2026_12_30_member_leader_messaging_system.sql` - adds `conversations.channel` (default `team`) and `conversation_participants.last_read_message_id` with `INFORMATION_SCHEMA` guards, supporting indexes, and `CREATE TABLE IF NOT EXISTS` for messaging tables. Existing team conversations remain `team`; member conversations use `member`. Legacy `last_read_at` remains effective until next open.

**Website database**
- `2026_12_29_production_reconcile_website.sql` - newsletter subscriptions and Daily Word/event engagement tables.
- `2026_12_30_office_dashboards_website.sql` - office dashboard website tables, including `announcements` and `media_library` if absent.

- All migrations are additive, guarded and rerunnable; no updates/deletes/drops/truncates, no account resets, no credential creation.
- Applied only to the isolated local test database during verification; production not touched.
- Backup instructions: export the system and website databases (`altaratthegate_systems` / `altaratthegate_websites` or configured production names) via phpMyAdmin/mysqldump before import. Do not reimport base dumps over existing production data.
- Apply only after authorization and a verified backup.

## 18. Tests executed and results

- `frontend`: `npm run lint` (`tsc --noEmit`) -> passed, exit 0.
- `frontend`: `npm run build` (`tsc -b && vite build`) -> passed, exit 0; current output `index-N_TTJw1m.js` (~767 kB) and `index-jDP3B86q.css` (~74.8 kB). (Earlier pass produced `index-DEAivC1o.js` / `index-TwQGvHOj.css`; replaced.)
- `backend`: PHP syntax lint on `api.php` and all PHP under `backend/` passed; final edited files (`backend/config/bootstrap.php`, `ContentController.php`, `WebsiteAdminController.php`, `MemberMessageController.php`, `TeamMessageController.php`) re-linted individually -> all `No syntax errors detected`.
- Local API integration suite (previous 126 checks: public reads/forms, auth/RBAC, event CRUD + registrations/capacity/limits, testimony moderation, announcements, settings persistence/validation, contact/prayer notes, team messaging/unread/close/reopen, media upload/delete/PHP rejection, daily words/comments/reactions/read/archive, users/create/reset/forced password change, donations permissions, member notifications) -> `RESULT pass=126 fail=0`.
- Latest local API integration suite (243 checks: migration schema/default guards; active/disabled auth; member overview/leader directory; conversation validation/no-write on failure; member create/list/detail privacy; leader scoping/oversight/non-participant unread; notifications and read receipts; same-second follow-up unread; close/reopen/409; oversight reply auto-join; multi-recipient conversation; team messaging/channel isolation regression; Daily Word permissions/validation/draft/immediate publish with blank date/scheduled future visibility/no premature notification/update publish/unpublish/archive preservation) -> `SUMMARY pass=243 fail=0`, `EXIT=0`; cleanup confirmed `conversations_deleted=3 notifications_deleted=21 words_deleted=3 users_deleted=6 cleanup_users_remaining=0 cleanup_conversations_remaining=0`, and post-run DB queries for test users, conversations, login attempts, test Daily Words and test notifications all returned `0`.
- Migration preservation on isolated test DB (earlier same pass): a pre-existing `team` conversation and its message survived applying the updated migration twice; `channel` default and `last_read_message_id` column present.
- Local root/deployment smoke checks after rebuild: `/`, `/portal/messages/`, `/admin/messages/` -> `200 text/html`; `/service-worker.js` -> `200 application/javascript` with `altar-v10`; new JS/CSS assets -> `200` with correct MIME types; built bundle contains Messages & Leaders, My Conversations, Available Leaders, Member Messages and Oversight view markers.
- Headless Chrome smoke checks: built `/#/login` rendered "Welcome Back" / "Sign In"; after isolated temp member login seeded in localStorage, built `/#/portal/messages` rendered "Messages & Leaders", "My Conversations", and "Available Leaders" from the local API. Cleanup removed the temp account (`ui_smoke_cleanup_remaining=0`, `qa_users=0`, `qa_attempts=0`) and temp smoke files. Interactive click-through (modal submit, reply typing) was not automated.
- Deployment package regenerated: `168` files in `deploy-output/altar-at-the-gates-upload/` and zip; verified new controller/assets/shell present and no SQL/logs/env/docs/tests/frontend/node_modules/Git files included.
- Test records and temporary isolated test accounts were cleaned from the isolated test database; no production data was touched. Local test services were stopped after verification.

## 19. External configuration required

- SMTP/email delivery: configure `MAIL_HOST`, `MAIL_PORT`, `MAIL_USER`, `MAIL_PASS`, `MAIL_ENCRYPTION`, `MAIL_FROM_ADDRESS` in production environment; until confirmed, email is only drafted via mailto, not sent by the app. Member/leader messaging notifications are in-app database notifications only; no email/SMS delivery is claimed.
- Pesapal: configure `PESAPAL_CONSUMER_KEY`, `PESAPAL_CONSUMER_SECRET`, `PESAPAL_IPN_ID`, `PESAPAL_CALLBACK_URL`, enable `PESAPAL_ENABLED` after verifying live credentials and callback/HTTPS setup.
- AI chatbot: optional `OPENAI_API_KEY` / `OPENAI_MODEL`; absent key means verified-information/fallback mode, not AI-enhanced responses.
- Hosting: PHP extensions (`pdo_mysql`, `mbstring`, `curl`, `json`), writable upload/storage path, Apache/LiteSpeed rewrite support for `.htaccess`, HTTPS, and production `.env.production` with correct DB/database user grants.
- Production credentials must be supplied/rotated on the server; never deploy `.env` files from local or include secrets in the archive.

## 20. Unresolved items / limitations

- **Production/live verification not performed**: no live hosting access, no live login/payment/email test, and production migrations were not applied. Member messaging requires the additive system migration to be applied (or verified already present) before production use; if missing, the API returns a clear `503` schema message rather than fake success.
- **Interactive browser click-through not automated**: UI compiled, API-tested, and headless Chrome render smoke passed for login and the authenticated member Messages & Leaders page (including API-loaded labels), but typing/submitting/modals and leader-dashboard clicks were not exercised interactively in a real browser in this pass.
- **Email/SMS/Pesapal credentials**: external delivery/payment success cannot be claimed until configured and verified live.
- **Duplicate leadership source rows**: public endpoint deduplicates on read; underlying duplicate records remain in the local imported data and should be cleaned only with authorization/backup.
- **Static route shells**: known routes have static shells; newly added dynamic slugs require server rewrite (`.htaccess`) or shell regeneration via `backend/bin/build_route_shells.php`.
- **Deployment artifacts**: dev/debug files remain in the source checkout for history/reference but are excluded from the generated deployment package; do not upload them.

## 21. Deployment instructions

1. Back up both production databases and current document root. Do not drop/truncate tables or overwrite existing user uploads.
2. Upload contents of `deploy-output/altar-at-the-gates-upload/` to the domain document root (`public_html`), including `.htaccess`, `api.php`, `backend/`, `assets/`, `imgs/`, and route shells.
3. Upload/provision production `.env.production` separately (not included in archive) with `APP_ENV=production`, `APP_DEBUG=false`, correct DB names/users/passwords, strong `APP_KEY`, URLs, and external keys. Preserve any existing live `.env.production`; do not overwrite with local values.
4. Apply pending additive migrations per `database/migrations/README.md` only after backup and authorization: system database `2026_12_29_production_reconcile_system.sql`, `2026_12_30_office_dashboards_system.sql`, `2026_12_30_engagement_workflow_system.sql`, `2026_12_30_member_leader_messaging_system.sql`; website database `2026_12_29_production_reconcile_website.sql`, `2026_12_30_office_dashboards_website.sql`. The member/leader messaging migration must be applied (or re-run) before members use Messages & Leaders and before leaders use the Member Messages tab.
5. Ensure `backend/storage/uploads` and `backend/logs` are writable by PHP but not publicly executable; keep `.htaccess` protections.
6. Verify `https://<domain>/api.php?__api_route=/health` -> both DB OK; `/api.php?__api_route=/settings/public` -> JSON; `/`, `/about/`, `/admin/events/`, `/login/` -> `200`; new hash assets load; protected paths (`/database/`, `/docs/`, `/backend/config/`) return `403/404`.
7. Run `php backend/bin/diagnose.php --env=production --url=https://<domain>` on server CLI if available.

## 22. Rollback instructions

- Keep the previous document-root backup before upload.
- If frontend rollback is needed, restore the previous `index.html`, `assets/`, and route shells from the backup.
- Backend rollback: restore prior `backend/` files from backup; the only new DB columns are nullable/additive and can remain without breaking older code. Do not drop columns or tables during emergency rollback without a planned backup.
- Database remains untouched by deployment until explicitly applying the additive migration; if migration must be reverted, restore the pre-migration database backup rather than destructive manual drops.

## 23. Functional testing checklist (post-deployment)

- [ ] Health/settings/public APIs return intended JSON and `200`.
- [ ] Public pages load directly and via refresh/hash navigation; new bundle loads; service worker updates.
- [ ] Register/login/logout/forgot-password with isolated test account; verify session expiry handling.
- [ ] Admin login and each dashboard route loads without console/API errors.
- [ ] Events: create draft, publish, public visibility, register, duplicate rejection, capacity limit, confirm/cancel, CSV export.
- [ ] Content: settings save/refresh; hero/gate/mission/leadership/testimony/announcement CRUD; media upload safe image, reject PHP, delete.
- [ ] Daily Word: create/publish, public detail, comment, react toggle, mark read, archive hides.
- [ ] Testimonies: submit, approve/reject, public visibility.
- [ ] Contact/prayer: submit, admin status/response note persisted after refresh.
- [ ] Team messaging: staff contact filtering, conversation create/open/unread/reply/close/reopen.
- [ ] Member portal: login as isolated member; `/portal` dashboard shows Messages & Leaders cards/panels; `/portal/messages` lists leaders; create prayer/direct message; check validation errors and mobile/desktop layout; refresh/direct URL works (`portal/messages` shell).
- [ ] Leader inbox: login as assigned leader; Member Messages tab shows conversation and unread; reply -> member receives notification/unread -> member opens -> unread clears; close/reopen `409` behavior; non-oversight leader cannot see unassigned; oversight can read and reply to join; disabled/non-leader accounts cannot be recipients.
- [ ] Daily Words as leader: create draft hidden; create published immediately visible publicly and member notified; scheduled future hidden/no premature notification; invalid fields/URLs rejected; unpublish/archive hides while preserving record; notifications read state persists.
- [ ] Users: create/edit/role change/reset password/forced change/disable protections.
- [ ] Donations/Pesapal: only mark PASS after live credentials/callback and transaction verification.
- [ ] Email/SMS: only mark delivered after provider confirmation; no simulated delivery.
- [ ] Permissions: member blocked from admin APIs; staff role matrix verified.
- [ ] Mobile/nav/modals/pagination/search/filter/confirmations; no dead buttons or fake success messages.

## 24. Final status matrix

| Area | Status | Basis |
|---|---|---|
| Backend API/auth/RBAC/CRUD endpoints | PASS (local) | Latest 243/243 checks plus previous 126/126 local integration suite; PHP lint passed |
| Contact/prayer notes & migrations | PASS (local) | Persisted and verified on isolated test DB; production migrations BLOCKED until backup/authorization |
| Member portal messaging + dashboard | PASS (local API); PARTIAL (browser render smoke passed, interactive clicks not automated) | Latest API checks cover create/list/detail/privacy/reply/notifications/unread/reopen/oversight; headless Chrome rendered authenticated `/portal/messages` with API-loaded labels; interactive browser flow not run |
| Leader Member Messages inbox | PASS (local API); PARTIAL (browser UI not click-tested) | Oversight/assigned scoping, reply, auto-join, read markers, unread clearing verified via API; browser click-through not run |
| Daily Words (create/update/publish/schedule/archive) | PASS (local API); PARTIAL (browser UI not click-tested) | Permissions, validation, UTC immediate visibility, schedule hiding, notifications, archive preservation verified; browser click-through not run |
| Team messaging | PASS (local API) | Local integration checks (including regression and channel isolation in latest 243 suite) passed; browser click-through not run |
| Admin Events + registrations | PASS (local API), PARTIAL (browser UI not click-tested) | API tests and TypeScript build passed |
| Admin Settings/Content/Messages/Users | PARTIAL | Source + API/typecheck verified; no live browser session |
| Public pages/forms/search | PARTIAL | APIs and build verified; no full browser automation |
| File uploads/media | PASS (local API) | Upload/list/delete/PHP rejection verified; live storage permissions not tested |
| Payments (Pesapal) | BLOCKED/PARTIAL | Requires live credentials/callback verification |
| Email/SMS delivery | BLOCKED/PARTIAL | Requires provider credentials; app only drafts/records; in-app notifications are DB-backed |
| AI chatbot | PARTIAL | Requires production key/config verification |
| Production deployment | BLOCKED | Live hosting not accessed; package ready for authorized deployment |
| Frontend production build | PASS | `npm run lint`, `npm run build` passed; root assets/shells synchronized (85 shells + root, cache `altar-v10`) |
| Deployment package | PASS (contents verified) | 168 files; excludes node_modules/.git/docs/tests/SQL/logs/env/secrets/dev scripts |

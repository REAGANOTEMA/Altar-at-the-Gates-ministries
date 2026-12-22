# Administrator Guide (Quick)

## Roles
Super Admin, Founder/Ministry Director, Executive Director, Board Member, Ministry Admin, Gate Coordinators, Events/Missions/Daily Word/Communications/Prayer/Finance/Accountant/Media/Content managers, Member.

## Key workflows
- **Daily Word**: Admin > Daily Words > fill scripture/content > Publish. Appears on public Daily Word page.
- **Events**: Admin > Events > create with date/location/banner (via media) > Publish. Shows on Events page.
- **Messages/Prayer**: Admin > Messages to review contact inquiries. Prayer requests stored in DB (module extensible).
- **Donations**: Admin > Donations to view Pesapal transactions/status/refs. Configure Pesapal in `.env`.
- **Users**: Admin > Users to view members. Assign roles via SQL/role management (secure, server-enforced).
- **Content/Settings**: Admin > Content/Settings for ministry profile; extend to hero slides/gates/missions/media via provided tables/APIs.

## Publishing rules
- Keep sensitive donor/prayer data private.
- Verify Pesapal in sandbox before live.
- Upload only official ministry media (optimize images/video before upload).

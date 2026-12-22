# API Documentation (Summary)

Base: `/backend/api/index.php` (or `/api` via frontend proxy)

## Auth
- `POST /auth/register` {name,email,phone,country,password,password_confirmation,consent}
- `POST /auth/login` {email,password} -> {user,token}
- `GET /auth/me` (Bearer token)
- `POST /auth/logout`
- `POST /auth/forgot-password` {email}

## Public content
- `GET /settings/public`
- `GET /hero-slides`
- `GET /daily-words` | `GET /daily-words/{id}`
- `GET /events` | `GET /events/{slug}`
- `GET /missions` | `GET /missions/{slug}`
- `GET /gates/national` | `GET /gates/national/{slug}`
- `GET /gates/international` | `GET /gates/international/{slug}`
- `GET /leadership`
- `GET /testimonies`
- `POST /contact` {name,email,phone,subject,category,message,consent}
- `POST /prayer-requests` {name,email,phone,category,request_text,is_confidential}

## Donations (Pesapal)
- `POST /donations/initiate` {donor_name,email,phone,country,amount,currency,purpose,message,is_monthly,is_anonymous,consent} -> {redirect_url,reference}
- `GET /donations/callback` (Pesapal redirect; verifies then forwards to frontend)
- `POST|GET /donations/ipn` (Pesapal IPN; verifies and updates)
- `GET /donations/status/{reference}`

## Admin (Bearer token + role)
- `GET /admin/overview`
- `GET /admin/messages`
- `GET /admin/donations`
- `GET /admin/users`
- `POST /admin/daily-words`
- `POST /admin/events`

Auth: `Authorization: Bearer <JWT>`. Roles enforced server-side.

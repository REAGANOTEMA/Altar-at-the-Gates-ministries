# API Documentation (Summary)

Base: `/backend/api/index.php` (or `/api` via frontend proxy)

## Auth
- `POST /auth/register` {name,email,phone,country,password,password_confirmation,consent}
- `POST /auth/login` {email,password} -> {user,token}
- `GET /auth/me` (Bearer token)
- `POST /auth/logout`
- `POST /auth/forgot-password` {email}
- `POST /auth/change-password` {current_password,new_password} (new password: at least 12 characters)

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

## Ministry assistant
- `GET /chatbot/config` -> public availability, welcome message, enquiry availability, suggested questions
- `POST /chatbot/message` {message,session_key} -> {reply,session_key,mode,timestamp}
- `POST /chatbot/clear` {session_key} -> clears only that visitor's stored transcript
- `POST /chatbot/enquiries` {name,email,phone,message,session_key,consent:true}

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
- `POST /admin/users` (creates an account and returns its one-time temporary password)
- `PUT /admin/users/{id}` (edit details/roles or disable; account records are preserved)
- `POST /admin/users/{id}/reset-password` (returns a one-time temporary password)
- `GET /admin/events`; `POST /admin/events`; `PUT /admin/events/{id}`; `DELETE /admin/events/{id}` (DELETE safely unpublishes)
- `POST /admin/daily-words`
- `POST /admin/events`
- `GET /admin/chatbot` -> settings, knowledge entries, usage summary
- `PUT /admin/chatbot/settings`
- `POST /admin/chatbot/knowledge`; `PUT|DELETE /admin/chatbot/knowledge/{id}` (DELETE deactivates)
- `GET /admin/chatbot/conversations`; `GET /admin/chatbot/conversations/{id}`
- `GET /admin/chatbot/enquiries`; `PATCH /admin/chatbot/enquiries/{id}`
- `GET /admin/chatbot/usage`
- `POST /admin/chatbot/test` (uses the configured OpenAI Responses API and standard usage limits)

Auth: `Authorization: Bearer <JWT>`. Roles enforced server-side.

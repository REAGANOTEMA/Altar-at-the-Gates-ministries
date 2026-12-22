# Pesapal Setup

## 1. Credentials
Obtain from Pesapal dashboard (sandbox first, then live):
- Consumer Key
- Consumer Secret

Add to `.env`:
```
PESAPAL_ENV=sandbox
PESAPAL_CONSUMER_KEY=...
PESAPAL_CONSUMER_SECRET=...
PESAPAL_CALLBACK_URL=https://yourdomain.com/backend/api/index.php/donations/callback
PESAPAL_IPN_ID=   # optional; auto-registered if empty
```

## 2. Endpoints used (v3)
- Auth: `POST /Auth/RequestToken`
- Register IPN: `POST /URLSetup/RegisterIPN`
- Submit order: `POST /Transactions/SubmitOrderRequest`
- Verify: `GET /Transactions/GetTransactionStatus?orderTrackingId=...`

## 3. Flow (implemented)
1. Frontend posts donation to `/api/donations/initiate`.
2. Backend creates pending donation + transaction, requests Pesapal token, submits order, returns `redirect_url`.
3. User pays on Pesapal.
4. Pesapal redirects to callback; backend verifies status server-side then redirects to frontend success page.
5. Pesapal IPN hits `/api/donations/ipn`; backend verifies and updates donation/receipt (idempotent).

## 4. Safety
- Secrets only in `.env` (server-side).
- Status is verified via GetTransactionStatus; browser redirect alone never marks paid.
- Transactions/ webhooks logged in DB for reconciliation.

## 5. Go-live checklist
- Sandbox end-to-end test (success, failed, cancelled).
- Confirm IPN reachable publicly over HTTPS.
- Switch to live base/keys.
- Real small-amount test and confirm receipt/report.

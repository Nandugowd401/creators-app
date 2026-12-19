# Creators.app — Full Stack Developer Assignment

React.js (JavaScript) + Node.js + Express.js + MongoDB (with automatic local JSON persistence fallback) implementation of the Creators Registration, Login, Storefront Customization, and 1:1 Bookings & Availability flows.

## Tech Stack
- **Frontend:** React 18 (JavaScript), Vite, React Router v7, Lucide React
- **Backend:** Node.js, Express.js, JWT authentication (`crypto.scryptSync` password hashing)
- **Database:** MongoDB via Mongoose when `MONGODB_URI` is provided in `server/.env`, with automatic persistent JSON storage (`server/data/db.json`) fallback so the app runs out of the box without requiring external database setup.

## Implemented Flows
1. **01 — Creator Registration & Login**
   - Landing page with blurred modal backdrop
   - Email & Mobile Number login/signup entry + validation error states
   - Returning user Password login + Forgot Password (real reset link emailed via Nodemailer) + Check Inbox flow + Reset Password page (`/reset-password`)
   - New user Password creation + strength validation (`weak123` error state)
   - 6-digit Mobile OTP verification (random code sent by SMS via Twilio) + `00:30` resend countdown + invalid / expired code errors
   - Profile Completion with interactive Photo Cropper modal, >5MB/required/upload-failure states, and Username uniqueness suggestions (`aanya.kapoor`, `aanya_k`, `itsaanya`)
   - Live Website Customizer (`Here's your website`) with reactive Color themes (`Purple`, `Charcoal`, `Orange`, `Red`) and Fonts (`Geist`, `Figtree`, `DM Sans`, `Urbanist`)

2. **Bookings & Availability**
   - First-time Creator Onboarding landing banner & 2-step checklist
   - Bookings Dashboard: Top metrics, Brands/Fans filter tabs, Past calls history, Needs Your Response cards (`View details` drawer, `Decline` modal + refund toast with `Undo`, `Accept`), Upcoming calls with time-aware `Starts in 2h 15m` / `Starts in 8 min` / `Live now` call lobby states, `Cancel all upcoming calls`, AI Agent brand summary, and Public Booking link (`/creator/:slug`)
   - Global 10-min & Live call notification popups across dashboard pages
   - Availability & Pricing editor: Weekly hours with inline slot adder (greyed-out `In use` times), `Copy` hours popover (`Same hours` / `Turns it on`), Calendar `Add unavailable days` modal with upcoming call conflict warnings, Booking rules, Unsaved changes guard modals when switching tabs or leaving, and `Pricing` tab

## Running Locally

```bash
npm run install:all
npm run dev
```

- Frontend Dev Server: `http://localhost:5173`
- Backend API Server: `http://localhost:5000`

### Production Build & Start (Single Command)
```bash
npm run build
npm start
```

## Demo Credentials
- **Existing Creator Email:** `aanya@example.com`
- **Password:** `Password@123`
- **Mobile OTP Code:** generated randomly on each request (see *Mobile OTP & Test Mode* below)
- **New Creator Signup:** Any other valid email (e.g. `new.creator@example.com`)

## Mobile OTP & Test Mode (please read before testing)

The mobile login sends a **real, random 6-digit OTP** by SMS using **Twilio**. Each code:
- expires after **5 minutes**,
- can be used **only once**,
- is blocked after **5 wrong attempts**,
- can be resent only after **30 seconds**.

**Twilio trial limitation:** this project uses a free Twilio trial account. Twilio trial accounts can only send SMS to phone numbers that have been verified in the Twilio console in advance, so an SMS **cannot** be delivered to reviewers' numbers.

So that reviewers can still test the full flow with **any mobile number**, the backend has a **Test Mode** (`OTP_TEST_MODE=true` in `server/.env`):

1. The server first tries to send the OTP by SMS through Twilio.
2. If the SMS is delivered (verified numbers), the code arrives on the phone as normal.
3. If the SMS **cannot** be delivered (unverified number on the trial account), the OTP screen shows a yellow box with the code:
   > **Test mode:** SMS could not be delivered to this number. Your code is **123456**

   The code is still random, still expires in 5 minutes, and is still checked by the server. Test mode only changes where it is shown.

For production, set `OTP_TEST_MODE=false` and upgrade the Twilio account (or use another SMS provider). Unverified numbers then get a normal "We couldn't send the code" error, and the code is never sent to the browser.

## Forgot Password (Email)

"Forgot password?" → "Send Reset Link" emails a **real password reset link** to the entered address, using the **Brevo** email API in production (Render) or **Nodemailer** + Gmail SMTP locally. This works for **any email address** that has an account.

- The link opens `/reset-password`, where the user sets a new password (same strength rules as signup).
- The link is valid for **30 minutes** and works **once**. Only a SHA-256 hash of the token is stored in the database.
- If the email is not registered, the same "check your inbox" message is shown, so the app doesn't reveal which emails have accounts.
- If the email doesn't arrive, check the **Spam** folder.

## Environment Variables (`server/.env`)

Copy `server/.env.example` to `server/.env` and fill in:

| Variable | Purpose |
|---|---|
| `MONGODB_URI` | MongoDB Atlas connection string (falls back to `server/data/db.json` if missing or unreachable) |
| `CLIENT_URL` | Frontend URL used in reset-password links (default `http://localhost:5173`) |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` | SMTP login for sending emails (for Gmail, `SMTP_PASS` is a 16-character App Password) |
| `MAIL_FROM_NAME`, `MAIL_FROM_EMAIL` | "From" name and address for emails (with Brevo, the address must be a verified sender) |
| `BREVO_API_KEY` | Brevo API key. If set, emails go through Brevo's HTTPS API instead of SMTP (needed on Render's free plan, which blocks SMTP ports) |
| `SMS_PROVIDER` | `twilio`, `fast2sms`, or `console` (prints the OTP in the server log) |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_PHONE_NUMBER` | Twilio credentials |
| `FAST2SMS_API_KEY` | Fast2SMS key (Indian numbers only), if `SMS_PROVIDER=fast2sms` |
| `DEFAULT_COUNTRY_CODE` | Added to 10-digit numbers without a `+` prefix (default `91`) |
| `OTP_TEST_MODE` | `true` = show the OTP on screen when the SMS can't be delivered (testing / review only) |

If SMTP or SMS details are missing, the server prints the reset link / OTP in its terminal, so you can still test locally.

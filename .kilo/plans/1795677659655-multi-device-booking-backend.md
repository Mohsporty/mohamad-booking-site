# Plan: Real Multi-Device Booking (Express + Postgres backend)

## Goal
Convert the current local-only Vite SPA into a real multi-device booking product: bookings made on any client device are persisted in a shared Postgres DB and appear instantly in the admin dashboard, with server-authoritative conflict prevention and Email + SMS notifications.

## Decisions (resolved with user)
- **Backend:** custom Node/Express + PostgreSQL API (separate from the Vite frontend).
- **Client identity:** guest booking (name + contact, no login). Clients cannot self-manage; all cancel/reschedule is admin-only.
- **Notifications:** Email via Resend + SMS via Twilio, on create/confirm/cancel.
- **DB/ORM:** Prisma + PostgreSQL. Local Postgres via Docker for dev.
- **Hosting:** API + Postgres on Railway; Vite frontend on Vercel.
- **Sync/concurrency:** polling (frontend refetches ~30s + on window focus) + server-authoritative booking (DB unique constraint + transaction prevents double-booking).
- **Admin auth:** single admin, email + password (bcrypt), JWT (Bearer token in `localStorage`); replaces the `1234` PIN gate. First admin seeded from env.
- **Timezone:** store slot `date` (YYYY-MM-DD) + `startTime` (HH:mm) in `Asia/Kuwait`; compute "today"/min-notice in that TZ (Luxon) to remove browser-TZ bugs.

## Target architecture
```
[Client browser] --book/availability--> [Express API on Railway] --Prisma--> [Postgres on Railway]
[Admin browser ] --login/CRUD--------->        |            |
                                                 |--Resend (email)
                                                 |--Twilio (SMS)
[Vite frontend on Vercel]  (talks to API via VITE_API_URL, CORS allowlist)
```

## Repo layout (same repo)
```
/server
  src/index.js            # Express app + listen
  src/app.js              # middleware (cors, helmet, json), routes mount
  src/routes/*.js         # auth, availability, bookings, admin, settings
  src/middleware/auth.js  # JWT verify
  src/lib/prisma.js       # Prisma client singleton
  src/lib/mail.js         # Resend wrapper + .ics
  src/lib/sms.js          # Twilio wrapper
  src/lib/availability.js # server-authoritative slot computation (Asia/Kuwait)
  src/seed.js             # seed first admin (+ optional dev data)
  prisma/schema.prisma
  prisma/migrations/*
  .env.example
/src                      # existing Vite frontend (refactored, see mapping)
```

## Data model (Prisma)
- `Admin` — id, email (unique), passwordHash, createdAt.
- `Setting` — singleton row: slotMinutes, windowDays, minNoticeMin, autoConfirm, timezone, adminNotifications(email/phone), clientNotifications(bool).
- `WeeklyRule` — id, dayOfWeek (0–6), startTime, endTime. (replaces `availability` ranges)
- `Blackout` — id, date (unique).
- `Booking` — id, date, startTime, name, contact, topic, notes, status(confirmed|pending|cancelled), createdAt, updatedAt.
  - **Concurrency guard:** unique index on `(date, startTime)` where status != cancelled (Prisma partial unique via raw migration SQL), enforced inside a transaction on create.

## API surface (REST, JSON)
- `POST /api/auth/login` → { token } (bcrypt verify, JWT sign).
- `GET  /api/availability?date=YYYY-MM-DD` → { slots: ["09:00", ...] } (public).
- `GET  /api/availability/range?from=&to=` → per-day slot counts for the booking strip (public).
- `POST /api/bookings` → create (guest fields + date + startTime); server re-validates slot, transaction + unique guard; returns 409 on conflict; sends email+SMS. (public)
- `GET  /api/admin/bookings?search=&status=&time=` → list (auth).
- `PATCH /api/admin/bookings/:id/status` → confirm/cancel/reactivate (auth; sends notifications).
- `DELETE /api/admin/bookings/:id` (auth).
- `GET/PUT /api/admin/settings` (auth).
- `GET/PUT /api/admin/schedule` (WeeklyRule CRUD) (auth).
- `GET/PUT /api/admin/blackouts` (auth).
- `POST /api/admin/import` → validate + bulk insert from exported JSON (auth) — migration path.
- `GET  /api/admin/export` → JSON backup (auth).
- Validation with `zod` on every input.

## Ordered task list
1. **Scaffold server**: `server/` with Express, Prisma init, Docker `docker-compose.yml` (Postgres), `.env.example`, npm scripts (dev/build/start/prisma migrate/seed).
2. **Prisma schema + first migration** for Admin/Setting/WeeklyRule/Blackout/Booking incl. partial unique index (raw SQL migration).
3. **Auth**: bcrypt + JWT, `POST /api/auth/login`, `auth` middleware, `seed.js` first admin from env.
4. **Availability engine** (`lib/availability.js`): port `computeAvailableSlots` to Asia/Kuwait via Luxon; expose public endpoints. Add Vitest unit tests mirroring current slot logic + edge cases (blackouts, min-notice, collisions).
5. **Booking create**: zod validation, transaction + unique-guard, 409 handling; wire Resend (`.ics`) + Twilio; tests for conflict rejection.
6. **Admin CRUD**: bookings list/status/delete, settings, schedule, blackouts, import/export endpoints (auth).
7. **Frontend data layer swap**: add `src/services/api.js` (fetch wrapper, token, `VITE_API_URL`); replace `storage.js` localStorage calls in `App.jsx` with API calls; move slot computation to server responses.
8. **Frontend booking page**: `BookingSection.jsx` consumes `/availability`; submit to `/bookings`; handle 409 (refresh slots + message); remove client-side `getSeededData` usage.
9. **Admin auth UI**: replace `PinGate.jsx` with `LoginGate.jsx` (email+password → JWT); store token; attach to admin calls; logout clears token.
10. **Admin dashboard**: `AdminDashboard.jsx` loads from API; add polling (30s + focus) for bookings/availability; keep KPI/charts/table/panel/schedule/blackouts/settings wired to API.
11. **Settings/Backup**: `SettingsManager.jsx` import → `POST /admin/import`; export → `/admin/export`; add notification recipients + timezone fields.
12. **Timezone correctness**: ensure all "today"/min-notice/“upcoming” use Asia/Kuwait server-side and client labels stay consistent.
13. **Tooling**: add ESLint + Vitest; scripts `lint`, `test`; minimal CI note.
14. **Deploy**: Railway service (API) + managed Postgres; set env; Vercel `VITE_API_URL` + CORS allowlist; run `prisma migrate deploy` + seed on release.
15. **Docs**: update `README.md` / `docs/README.md` with new setup, env, API, migration.

## Frontend refactor mapping (file-by-file)
- `services/storage.js` → keep only pure formatters (`formatTime12`, `WD_AR`, `toMinutes`); remove localStorage DB + `computeAvailableSlots` (moves server-side). Add `services/api.js`.
- `App.jsx` → load bookings/settings from API; `handleNewBooking`/`handleUpdateDB` become API mutations; add loading/error states.
- `Public/BookingSection.jsx` → fetch availability; POST booking; 409 handling.
- `Admin/PinGate.jsx` → `LoginGate.jsx` (JWT).
- `Admin/AdminDashboard.jsx` → API-backed + polling; remove `localStorage` reset (use server reset/seed guard).
- `Admin/SettingsManager.jsx` → import/export via API; new notification/timezone fields.
- `Admin/ScheduleManager.jsx`, `BlackoutsManager.jsx` → PUT to API instead of `onUpdateDB`.
- `index.html` / env → add `VITE_API_URL`.

## Security
- `helmet`, CORS allowlist (Vercel + localhost), rate-limit on login + booking create.
- bcrypt (cost ≥ 12); JWT secret from env; short-ish expiry.
- Never expose secrets to client; `.env` gitignored; validate/sanitize all inputs (zod).
- Replace client-readable PIN with server-verified admin auth.

## Migration / rollout
- Existing local data: admin uses current JSON export → `POST /api/admin/import` once after deploy.
- Remove mock `getSeededData` from client; DB starts empty (optional dev seed script, never in prod).
- Keep `index.legacy.html` untouched. Feature is additive; no destructive change to public content.

## Validation plan
- Unit (Vitest): availability engine (collisions, blackouts, min-notice, TZ), booking conflict (409), auth.
- Manual: two devices — book on client, see it live in admin; double-book same slot → 409; cancel → slot reopens; email + SMS received; import/export round-trip; login/logout; CORS from Vercel.
- `npm run lint`, `npm test`, `npm run build` (frontend) and server build/start must pass.

## Risks
- Partial unique index + transaction must be correct or double-booking slips through — covered by tests.
- Cross-origin cookies vs token: using Bearer token in localStorage (admin-only) to avoid SameSite cookie complexity; note XSS tradeoff, mitigated by CSP/helmet.
- Timezone drift if server TZ differs — mitigated by explicit `Asia/Kuwait` everywhere.
- Email/SMS deliverability (Resend domain verification, Twilio trial limits) — verify in validation.

## Out of scope
- Client self-service accounts / self-cancel (admin-only by decision).
- SSE/WebSocket realtime (polling chosen).
- Multi-admin / RBAC (single admin).
- Payments, multi-language i18n, mobile apps.
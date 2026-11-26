# Mohamad Booking — API Server

Express + Prisma + PostgreSQL API for the booking platform.

## Architecture (clean / layered)
```
routes → controllers → services → repositories → Prisma
```
- `routes/` — thin URL→controller wiring.
- `controllers/` — validate input (zod via `utils/validate`), call a service, send JSON.
- `services/` — business logic; each function does one thing.
- `repositories/` — Prisma data access only.
- `middleware/` — `auth` (JWT), `rateLimit`, central `error`.
- `utils/` — `ApiError`, `asyncHandler`, `parse`.
- `lib/` — Prisma client, pure availability engine, mail (Resend), sms (Twilio).

## Quick start (dev)
```bash
cp .env.example .env        # set ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET
docker compose up -d        # local Postgres
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed                # first admin + default settings/schedule
npm run dev                 # http://localhost:4000
```

## Scripts
- `dev` — `node --watch src/index.js`
- `start` — run server (prod)
- `seed` — create first admin + defaults
- `test` — Vitest
- `lint` — ESLint
- `prisma:generate` / `prisma:migrate` / `prisma:deploy`

## API
Public:
- `GET /api/health`
- `GET /api/config` → `{ slotMinutes, windowDays, timezone }`
- `GET /api/availability?date=YYYY-MM-DD` → `{ slots: [...] }`
- `GET /api/availability/range?from=&to=` → `{ days: [{date, slotsCount, available}] }`
- `GET /api/availability/today` → `{ today }`
- `POST /api/bookings` (guest) → `201 { booking }` | `409` on conflict

Auth:
- `POST /api/auth/login` `{ email, password }` → `{ token }`

Admin (Bearer token):
- `GET /api/admin/bookings?search=&status=&time=`
- `PATCH /api/admin/bookings/:id/status` `{ status }`
- `DELETE /api/admin/bookings/:id`
- `GET/PUT /api/admin/settings`
- `GET/PUT /api/admin/schedule`
- `GET/PUT /api/admin/blackouts`
- `GET /api/admin/export`
- `POST /api/admin/import`

## Concurrency
Double-booking is prevented by a partial unique index
`UNIQUE(date, startTime) WHERE status <> 'cancelled'` plus a server-side
availability re-check before insert. Concurrent inserts return `409`.

## Deploy (Railway)
`railway.json` builds with `npm install && npx prisma generate` and starts with
`npx prisma migrate deploy && npm start`. Set env vars (DATABASE_URL, JWT_SECRET,
CORS_ORIGINS, RESEND_API_KEY, TWILIO_*, ADMIN_*). Health check: `/api/health`.
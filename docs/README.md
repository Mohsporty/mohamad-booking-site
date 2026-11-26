# Mohamad Booking Site — Full Documentation

## نظرة عامة / Overview

**العربية:** تطبيق ويب تفاعلي (React 18 + Vite + Tailwind CSS + Apache ECharts) لمنصة استشارات المهندس محمد (Solutions Architect Manager) مع لوحة تحليلات وإدارة مواعيد.

**English:** An interactive web app (React 18 + Vite + Tailwind CSS + Apache ECharts) for Engineer Mohamad's consulting platform, with an analytics and appointment management dashboard.

- Repo: `/Users/sportymacpro/Desktop/mohamad-booking-site`
- Entry: `src/main.jsx` → `src/App.jsx`

## التقنية المستخدمة / Tech Stack

**Frontend:** React 18.3, Vite 6, Tailwind CSS 3.4, Apache ECharts 5 + echarts-for-react, lucide-react, @vercel/analytics + speed-insights.

**Backend (`server/`):** Node + Express 4, Prisma 6 + PostgreSQL, JWT auth (bcrypt), zod validation, Luxon (Asia/Kuwait), Resend (email) + Twilio (SMS), Vitest + ESLint.

## هيكل المشروع / Project Structure

```
mohamad-booking-site/
├── index.html
├── index.legacy.html       # legacy backup
├── package.json            # frontend
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── .env.example            # VITE_API_URL
├── src/                    # Vite React frontend
│   ├── main.jsx
│   ├── App.jsx             # hash routing (#/admin), API-driven
│   ├── index.css
│   ├── context/ThemeContext.jsx
│   ├── services/
│   │   ├── api.js          # API client (fetch + JWT)
│   │   ├── storage.js      # pure formatters only
│   │   └── analytics.js
│   └── components/
│       ├── Navbar.jsx, Footer.jsx
│       ├── Public/         # Hero, Services, Skills, Journey, BookingSection, FAQ
│       └── Admin/          # AdminDashboard, LoginGate, KpiCards, AnalyticsCharts,
│                            # PrimaryDataTable, InvestigationPanel, ScheduleManager,
│                            # BlackoutsManager, SettingsManager
└── server/                 # Express + Prisma API (layered / clean architecture)
    ├── src/
    │   ├── app.js, index.js, config.js
    │   ├── routes/         # thin: map URLs -> controllers
    │   ├── controllers/    # parse request, call service, respond
    │   ├── services/       # business logic (one job per function)
    │   ├── repositories/   # Prisma data access only
    │   ├── validators/     # zod schemas
    │   ├── middleware/     # auth, rateLimit, error
    │   ├── utils/          # errors, validate
    │   └── lib/            # prisma client, availability engine, mail, sms
    ├── prisma/ (schema.prisma, migrations/)
    ├── seed.js
    ├── docker-compose.yml  # local Postgres
    ├── railway.json        # deploy config
    └── test/               # Vitest
```

## البنية الطبقية للخادم / Backend layering

`routes → controllers → services → repositories → Prisma`
- **routes**: تربط المسارات بالـ controllers فقط.
- **controllers**: تحقق المدخلات (zod) وتستدعي الخدمة وتُرجع JSON.
- **services**: منطق العمل، كل دالة تقوم بمهمة واحدة.
- **repositories**: وصول البيانات (Prisma) فقط.
- **middleware**: `auth` (JWT)، `rateLimit`، `error` مركزي.
- **utils**: `ApiError` + `asyncHandler` + `parse`.

## البنية الأمامية / Frontend structure

- `src/hooks/useBooking.js` — منطق حجز العميل (الأيام، الأوقات، الإرسال، 409).
- `src/hooks/useAdminData.js` — تحميل بيانات الإدارة + التحديث الدوري + التعديلات.
- `src/components/Public/booking/*` — مكونات صغيرة (DayStrip, TimeSlots, Modal, Success).
- `src/i18n/*` — الترجمة (ar/en) + `LanguageContext`.

## الميزات / Features

### Public site
- Experience/services overview, skills & stack, career journey timeline.
- Interactive booking: calendar with available days & free slots, time grid, instant conflict checks, blackout exclusion, confirmation modal with auto-confirm.
- Dark/light theme toggle (Zinc palette, Shadcn-inspired), persisted in browser.
- Fonts: DM Sans, IBM Plex Sans Arabic, JetBrains Mono.

### Admin dashboard (`#/admin`)
- PIN gate (default `1234`) with shake animation.
- Executive KPI cards: total sessions, growth, slot utilization, today/week upcoming, confirmation rate, pending.
- ECharts: volume trend (area), day-of-week demand (bar), topic categorization (donut), time-slot preferences.
- Data table: search by name/email/topic, filter by status & date range, sticky header, pagination, sparkline indicators.
- Investigation side panel (w-1/3): client details, actions (accept/cancel/delete/reactivate).
- Schedule Manager: enable/disable weekdays, add/remove daily slots, auto slot count by session duration.
- Blackouts Manager: add holidays to hide from booking.
- Settings & Backup: session duration (30/45/60/90), booking horizon, min notice, change PIN, JSON export/import.

## الإعداد والتشغيل / Getting Started

### Server
```bash
cd server
cp .env.example .env
docker compose up -d        # local Postgres
npm install
npx prisma generate
npx prisma migrate deploy
npm run seed
npm run dev                 # http://localhost:4000
```

### Frontend
```bash
cp .env.example .env        # VITE_API_URL
npm install
npm run dev                 # http://localhost:3000
npm run build
```

## سكربتات NPM / NPM Scripts

- Frontend: `dev`, `build`, `preview`.
- Server: `dev`, `start`, `seed`, `test`, `lint`, `prisma:generate`, `prisma:migrate`, `prisma:deploy`.

## نموذج البيانات / Data Model

Stored in PostgreSQL via `server/prisma/schema.prisma`:
- `Admin` (email + bcrypt hash), `Setting` (singleton), `WeeklyRule` (dayOfWeek + ranges), `Blackout` (date), `Booking` (date, startTime, status…).
- Double-booking prevented by a partial unique index `UNIQUE(date, startTime) WHERE status <> 'cancelled'`.
- Slot computation is server-authoritative (`server/src/lib/availability.js`, Asia/Kuwait).

## التوجيه / Routing

Hash-based routing in `App.jsx`: `#/admin` → admin view, else public. `hashchange` listener syncs `currentView`.

## النشر / Deployment

- **API + Postgres:** Railway (`server/railway.json` runs `prisma migrate deploy && npm start`).
- **Frontend:** Vercel (set `VITE_API_URL` to the Railway API URL; add the Vercel domain to `CORS_ORIGINS`).
- Vercel Analytics & Speed Insights integrated in `App.jsx`.

## ملاحظات / Notes

- Admin login uses JWT (email + password from `ADMIN_EMAIL`/`ADMIN_PASSWORD`); the old `1234` PIN is gone.
- Notifications (Resend + Twilio) are skipped automatically if their env keys are empty.
- Original legacy file preserved as `index.legacy.html`.

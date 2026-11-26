# Mohamad Booking Site — Full Documentation

## نظرة عامة / Overview

**العربية:** تطبيق ويب تفاعلي (React 18 + Vite + Tailwind CSS + Apache ECharts) لمنصة استشارات المهندس محمد (Solutions Architect Manager) مع لوحة تحليلات وإدارة مواعيد.

**English:** An interactive web app (React 18 + Vite + Tailwind CSS + Apache ECharts) for Engineer Mohamad's consulting platform, with an analytics and appointment management dashboard.

- Repo: `/Users/sportymacpro/Desktop/mohamad-booking-site`
- Entry: `src/main.jsx` → `src/App.jsx`

## التقنية المستخدمة / Tech Stack

- React 18.3, React DOM
- Vite 6
- Tailwind CSS 3.4
- Apache ECharts 5 + echarts-for-react
- date-fns, clsx, tailwind-merge
- lucide-react icons
- @vercel/analytics, @vercel/speed-insights

## هيكل المشروع / Project Structure

```
mohamad-booking-site/
├── index.html
├── index.legacy.html       # legacy backup
├── package.json
├── vite.config.js
├── tailwind.config.js
├── postcss.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx             # routing via hash (#/admin)
│   ├── index.css
│   ├── context/ThemeContext.jsx
│   ├── services/
│   │   ├── storage.js      # localStorage DB + slot computation
│   │   └── analytics.js
│   └── components/
│       ├── Navbar.jsx, Footer.jsx
│       ├── Public/          # Hero, Services, Skills, Journey, BookingSection, FAQ
│       └── Admin/           # AdminDashboard, PinGate, KpiCards, AnalyticsCharts,
│                            # PrimaryDataTable, InvestigationPanel, ScheduleManager,
│                            # BlackoutsManager, SettingsManager
└── docs/README.md
```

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

```bash
npm install
npm run dev        # dev server
npm run build      # production build
npm run preview    # preview build
```

## سكربتات NPM / NPM Scripts

- `dev` — Vite dev server
- `build` — production build
- `preview` — preview built app

## نموذج البيانات / Data Model

Stored in `localStorage` via `src/services/storage.js`:
- `loadDatabase()` / `saveDatabase()` — load/persist DB.
- `computeAvailableSlots(date, db)` — available slots for a date.
- `formatDateISO(date)` — ISO date string.

DB contains: bookings (with status confirmed/pending/cancelled), schedule (weekdays + daily slots), blackouts, settings (duration, horizon, minNotice, PIN).

## التوجيه / Routing

Hash-based routing in `App.jsx`: `#/admin` → admin view, else public. `hashchange` listener syncs `currentView`.

## نظام التصميم / Design System

- Zinc color system, dark & light modes.
- Theme toggle in navbar, preference persisted.
- Responsive 100% (mobile/tablet/wide).

## النشر / Deployment

- Built with Vite; deploy `dist/` to any static host (Vercel recommended given analytics/speed-insights).
- Vercel Analytics & Speed Insights integrated in `App.jsx`.

## ملاحظات / Notes

- Original legacy file preserved as `index.legacy.html`.
- PIN default is `1234` — change in admin Settings.

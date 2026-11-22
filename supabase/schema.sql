-- ============================================================================
-- Supabase Schema — منصة استشارات م. محمد
-- شغّل هذا الملف في: Supabase Dashboard → SQL Editor → New Query → Run
-- ============================================================================

-- 1) جدول الإعدادات (settings) — صف واحد فقط (id = 1)
create table if not exists public.settings (
  id          integer primary key default 1 check (id = 1),
  slot_minutes   integer not null default 45,
  window_days    integer not null default 28,
  min_notice_min integer not null default 120,
  auto_confirm   boolean not null default true,
  pin            text    not null default '1234',
  updated_at     timestamptz not null default now()
);

-- 2) جدول الجدول الأسبوعي (availability) — صف لكل يوم (0=الأحد .. 6=السبت)
create table if not exists public.availability (
  day_of_week integer primary key check (day_of_week between 0 and 6),
  on_flag     boolean not null default true,
  ranges      jsonb   not null default '[]'::jsonb,  -- [['09:00','13:00'], ...]
  updated_at  timestamptz not null default now()
);

-- 3) جدول الأيام المحظورة (blackouts) — صف لكل تاريخ
create table if not exists public.blackouts (
  date        date primary key,
  created_at  timestamptz not null default now()
);

-- 4) جدول الحجوزات (bookings)
create table if not exists public.bookings (
  id          text primary key,
  date        date        not null,
  time        text        not null,          -- HH:MM
  name        text        not null,
  contact     text        not null,
  topic       text        not null,
  notes       text        default '',
  status      text        not null default 'confirmed'
                          check (status in ('confirmed','pending','cancelled')),
  created_at  timestamptz not null default now()
);

-- فهارس لتسريع البحث
create index if not exists idx_bookings_date on public.bookings (date);
create index if not exists idx_bookings_status on public.bookings (status);

-- ============================================================================
-- 5) تفعيل Row Level Security (RLS)
-- ============================================================================
alter table public.settings      enable row level security;
alter table public.availability  enable row level security;
alter table public.blackouts     enable row level security;
alter table public.bookings      enable row level security;

-- ============================================================================
-- 6) السياسات (Policies)
--    - القراءة (SELECT) متاحة للجميع (الجمهور يشاهد الأوقات المتاحة)
--    - الكتابة (INSERT/UPDATE/DELETE) للمصادقين فقط (authenticated)
--    ملاحظة: الحجز العام يتم عبر anon key مع سياسة INSERT مخصصة بالأسفل
-- ============================================================================

-- settings: قراءة عامة، كتابة للمصادقين
drop policy if exists "settings public read" on public.settings;
create policy "settings public read" on public.settings for select using (true);
drop policy if exists "settings auth write" on public.settings;
create policy "settings auth write" on public.settings for all to authenticated using (true) with check (true);

-- availability: قراءة عامة، كتابة للمصادقين
drop policy if exists "availability public read" on public.availability;
create policy "availability public read" on public.availability for select using (true);
drop policy if exists "availability auth write" on public.availability;
create policy "availability auth write" on public.availability for all to authenticated using (true) with check (true);

-- blackouts: قراءة عامة، كتابة للمصادقين
drop policy if exists "blackouts public read" on public.blackouts;
create policy "blackouts public read" on public.blackouts for select using (true);
drop policy if exists "blackouts auth write" on public.blackouts;
create policy "blackouts auth write" on public.blackouts for all to authenticated using (true) with check (true);

-- bookings:
--   قراءة عامة ( لعرض الأوقات المحجوزة ومنع التعارض )
--   حجز عام (INSERT) متاح للجميع لتجربة الحجز، مع إبقاء التعديل والحذف للمصادقين
drop policy if exists "bookings public read" on public.bookings;
create policy "bookings public read" on public.bookings for select using (true);

drop policy if exists "bookings public insert" on public.bookings;
create policy "bookings public insert" on public.bookings for insert with check (true);

drop policy if exists "bookings auth update" on public.bookings;
create policy "bookings auth update" on public.bookings for update to authenticated using (true) with check (true);

drop policy if exists "bookings auth delete" on public.bookings;
create policy "bookings auth delete" on public.bookings for delete to authenticated using (true);

-- ============================================================================
-- 7) تفعيل Realtime على الجداول
-- ============================================================================
do $$
begin
  begin
    alter publication supabase_realtime add table public.bookings;
    alter publication supabase_realtime add table public.settings;
    alter publication supabase_realtime add table public.availability;
    alter publication supabase_realtime add table public.blackouts;
  exception when others then
    raise notice 'Realtime publication update skipped: %', SQLERRM;
  end;
end $$;

-- ============================================================================
-- 8) بيانات أولية (Seed) — الصف الافتراضي للإعدادات + الجدول الأسبوعي
-- ============================================================================
insert into public.settings (id) values (1) on conflict (id) do nothing;

insert into public.availability (day_of_week, on_flag, ranges) values
  (0, true,  '[["09:00","13:00"],["14:30","17:00"]]'::jsonb),
  (1, true,  '[["09:00","13:00"],["14:30","17:00"]]'::jsonb),
  (2, true,  '[["09:00","13:00"],["14:30","17:00"]]'::jsonb),
  (3, true,  '[["09:00","13:00"],["14:30","17:00"]]'::jsonb),
  (4, true,  '[["09:00","14:00"]]'::jsonb),
  (5, false, '[]'::jsonb),
  (6, false, '[]'::jsonb)
on conflict (day_of_week) do nothing;

-- ============================================================================
-- 9) (اختياري) إنشاء مستخدم مدير
--    من Dashboard → Authentication → Users → Add user
--    أو استخدم سطر SQL التالي بعد إنشاء المستخدم:
--    (ضع الإيميل الذي أنشأته)
-- ============================================================================
-- لا يوجد شيء مطلوب هنا — أنشئ المستخدم من لوحة التحكم.

-- تم. ✅
# دليل ربط المشروع بقاعدة بيانات Supabase (سحابي + Realtime + Auth)

هذا الدليل يحوّل المشروع من التخزين المحلي (`localStorage`) إلى قاعدة بيانات سحابية حقيقية.

---

## 1) إنشاء مشروع Supabase

1. اذهب إلى [https://supabase.com](https://supabase.com) وأنشئ حساباً (مجاني).
2. أنشئ مشروعاً جديداً (New Project) وانتظر حتى يجهز.
3. من **Project Settings → API** انسخ:
   - `Project URL`
   - `anon public` key

---

## 2) تنفيذ مخطط قاعدة البيانات

1. افتح **SQL Editor** في لوحة تحكم Supabase.
2. انسخ محتوى الملف `supabase/schema.sql` والصقه واضغط **Run**.
3. هذا ينشئ الجداول (settings, availability, blackouts, bookings) + تفعيل RLS + Realtime + بيانات أولية.

---

## 3) إعداد متغيرات البيئة

1. انسخ `.env.example` إلى `.env`:
   ```bash
   cp .env.example .env
   ```
2. املأ القيم:
   ```
   VITE_SUPABASE_URL=https://xxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJ...
   VITE_USE_PIN_ONLY=false
   ```

> **مهم:** لا تضع هذا الملف في Git — إنه يحتوي على مفاتيح. (أضف `.env` إلى `.gitignore`)

---

## 4) إنشاء مستخدم المدير (Authentication)

1. من **Authentication → Users → Add user**.
2. أدخل إيميلاً وكلمة مرور (مثل `admin@example.com`).
3. (اختياري) فعّل **Confirm email** أو عطّلها حسب رغبتك.

هذا المستخدم هو من يدخل للوحة الإدارة عبر تبويب "دخول بالبريد".

---

## 5) التشغيل

```bash
npm install
npm run dev
```

- `/` → الصفحة العامة + الحجز.
- `/#/admin` → لوحة الإدارة (تتطلب تسجيل دخول).

---

## 6) النشر على Vercel

1. ارفع المشروع على GitHub.
2. من Vercel → Import Project.
3. أضف نفس متغيرات البيئة في **Project Settings → Environment Variables**.
4. انشر.

---

## ملاحظات الأمان (RLS)

- **قراءة عامة:** أي شخص يمكنه قراءة الأوقات المتاحة (لمنع التعارض) —chant قراءة فقط.
- **حجز عام (INSERT):** متاح للجميع لتجربة الحجز.
- **تعديل/حذف/إدارة:** للمصادقين فقط (`authenticated`).
- إذا أردت تشديد أمان الحجز (مثلاً منع حجز أكثر من X)، يمكن إضافة قيود في SQL أو دوال (RPC).

---

## الرجوع للتخزين المحلي (للتجربة فقط)

- ضع `VITE_USE_PIN_ONLY=true` + استخدم رمز PIN الافتراضي `1234`.
- لكن البيانات ستبقى محلية في المتصفح ولن تتزامن.
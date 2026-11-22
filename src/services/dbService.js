// ============================================================================
// dbService.js — طبقة البيانات السحابية (Supabase)
// تحل محل localStorage: تحمّل كل الجداول وتحوّلها لكائن db واحد (نفس شكل الواجهة)
// وتوفّر دوال الحفظ + Realtime subscription.
// ============================================================================
import { supabase } from './supabaseClient';

// تحويل صفوف availability (كل يوم) إلى كائن {0:{on,ranges}, ...}
function rowsToAvailability(rows) {
  const out = {};
  for (let i = 0; i < 7; i++) out[i] = { on: false, ranges: [] };
  (rows || []).forEach((r) => {
    out[r.day_of_week] = { on: !!r.on_flag, ranges: r.ranges || [] };
  });
  return out;
}

// تحويل صف settings (صف واحد) إلى كائن settings
function rowToSettings(row) {
  return {
    slotMinutes: row?.slot_minutes ?? 45,
    windowDays: row?.window_days ?? 28,
    minNoticeMin: row?.min_notice_min ?? 120,
    autoConfirm: row?.auto_confirm ?? true,
    pin: row?.pin ?? '1234',
  };
}

// تحويل صف bookings إلى كائن booking
function rowToBooking(b) {
  return {
    id: b.id,
    date: b.date,
    time: b.time,
    name: b.name,
    contact: b.contact,
    topic: b.topic,
    notes: b.notes || '',
    status: b.status,
    createdAt: b.created_at,
  };
}

//جلب كل البيانات وتحويلها إلى كائن db (نفس بنية الواجهة)
export async function fetchDB() {
  const [settingsRes, availRes, blackoutsRes, bookingsRes] = await Promise.all([
    supabase.from('settings').select('*').eq('id', 1).maybeSingle(),
    supabase.from('availability').select('*').order('day_of_week'),
    supabase.from('blackouts').select('date'),
    supabase.from('bookings').select('*'),
  ]);

  const errors = [settingsRes.error, availRes.error, blackoutsRes.error, bookingsRes.error].filter(Boolean);
  if (errors.length) {
    // eslint-disable-next-line no-console
    console.error('fetchDB errors:', errors);
    throw errors[0];
  }

  const settings = rowToSettings(settingsRes.data);
  const availability = rowsToAvailability(availRes.data);
  const blackouts = (blackoutsRes.data || []).map((b) => b.date);
  // ترتيب الأحدث أولاً (نفس منطق الواجهة)
  const bookings = (bookingsRes.data || []).map(rowToBooking).sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return {
    settings,
    availability,
    blackouts,
    bookings,
    version: 2,
  };
}

// حفظ كائن db كامل (للاستيراد / إعادة الضبط / النسخ الاحتياطي)
export async function saveFullDB(db) {
  // settings
  const s = db.settings;
  const { error: sErr } = await supabase.from('settings').upsert({
    id: 1,
    slot_minutes: s.slotMinutes,
    window_days: s.windowDays,
    min_notice_min: s.minNoticeMin,
    auto_confirm: s.autoConfirm,
    pin: s.pin,
    updated_at: new Date().toISOString(),
  });
  if (sErr) throw sErr;

  // availability
  const availRows = Object.entries(db.availability).map(([d, cfg]) => ({
    day_of_week: Number(d),
    on_flag: cfg.on,
    ranges: cfg.ranges || [],
    updated_at: new Date().toISOString(),
  }));
  const { error: aErr } = await supabase.from('availability').upsert(availRows);
  if (aErr) throw aErr;

  // blackouts (نستبدل القائمة بالكامل)
  const { error: bDelErr } = await supabase.from('blackouts').delete().neq('date', '1900-01-01');
  if (bDelErr) throw bDelErr;
  if (db.blackouts && db.blackouts.length) {
    const bRows = db.blackouts.map((date) => ({ date }));
    const { error: bErr } = await supabase.from('blackouts').insert(bRows);
    if (bErr) throw bErr;
  }

  // bookings
  const bookRows = (db.bookings || []).map((b) => ({
    id: b.id,
    date: b.date,
    time: b.time,
    name: b.name,
    contact: b.contact,
    topic: b.topic,
    notes: b.notes || '',
    status: b.status,
    created_at: b.createdAt || new Date().toISOString(),
  }));
  const { error: bkErr } = await supabase.from('bookings').upsert(bookRows);
  if (bkErr) throw bkErr;

  return true;
}

// إضافة حجز جديد
export async function insertBooking(booking) {
  const row = {
    id: booking.id,
    date: booking.date,
    time: booking.time,
    name: booking.name,
    contact: booking.contact,
    topic: booking.topic,
    notes: booking.notes || '',
    status: booking.status,
    created_at: booking.createdAt || new Date().toISOString(),
  };
  const { data, error } = await supabase.from('bookings').insert(row).select().single();
  if (error) throw error;
  return rowToBooking(data);
}

// تحديث حالة حجز
export async function updateBookingStatus(id, status) {
  const { error } = await supabase.from('bookings').update({ status }).eq('id', id);
  if (error) throw error;
  return true;
}

// حذف حجز
export async function deleteBooking(id) {
  const { error } = await supabase.from('bookings').delete().eq('id', id);
  if (error) throw error;
  return true;
}

// حفظ الإعدادات فقط
export async function saveSettings(settings) {
  const { error } = await supabase.from('settings').upsert({
    id: 1,
    slot_minutes: settings.slotMinutes,
    window_days: settings.windowDays,
    min_notice_min: settings.minNoticeMin,
    auto_confirm: settings.autoConfirm,
    pin: settings.pin,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
  return true;
}

// حفظ الجدول الأسبوعي
export async function saveAvailability(availability) {
  const rows = Object.entries(availability).map(([d, cfg]) => ({
    day_of_week: Number(d),
    on_flag: cfg.on,
    ranges: cfg.ranges || [],
    updated_at: new Date().toISOString(),
  }));
  const { error } = await supabase.from('availability').upsert(rows);
  if (error) throw error;
  return true;
}

// حفظ الأيام المحظورة (استبدال كامل)
export async function saveBlackouts(blackouts) {
  const { error: delErr } = await supabase.from('blackouts').delete().neq('date', '1900-01-01');
  if (delErr) throw delErr;
  if (blackouts && blackouts.length) {
    const { error } = await supabase.from('blackouts').insert(blackouts.map((date) => ({ date })));
    if (error) throw error;
  }
  return true;
}

// الاشتراك في Realtime — يعيد دالة إلغاء الاشتراك
export function subscribeToChanges(onChange) {
  const channel = supabase
    .channel('db-changes')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'bookings' }, () => onChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'settings' }, () => onChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'availability' }, () => onChange())
    .on('postgres_changes', { event: '*', schema: 'public', table: 'blackouts' }, () => onChange())
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}
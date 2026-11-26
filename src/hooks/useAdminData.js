import { useState, useEffect, useCallback } from 'react';
import { api, isLoggedIn } from '../services/api';

const DEFAULT_SETTINGS = {
  slotMinutes: 45,
  windowDays: 28,
  minNoticeMin: 120,
  autoConfirm: true,
  timezone: 'Asia/Kuwait',
  adminEmail: '',
  adminPhone: '',
  clientNotifications: true,
};

function rulesToAvailability(rules) {
  const availability = {};
  for (let d = 0; d < 7; d++) availability[d] = { on: false, ranges: [] };
  (rules || []).forEach((r) => {
    if (!availability[r.dayOfWeek]) availability[r.dayOfWeek] = { on: true, ranges: [] };
    availability[r.dayOfWeek].on = true;
    availability[r.dayOfWeek].ranges.push([r.startTime, r.endTime]);
  });
  return availability;
}

function mapBooking(b) {
  return {
    id: b.id,
    date: b.date,
    time: b.startTime || b.time,
    name: b.name,
    contact: b.contact,
    topic: b.topic,
    notes: b.notes || '',
    status: b.status,
    createdAt: b.createdAt,
  };
}

// Loads admin data, keeps it fresh (polling), and exposes single-purpose mutations.
export function useAdminData() {
  const [isUnlocked, setIsUnlocked] = useState(isLoggedIn);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [availability, setAvailability] = useState({});
  const [blackouts, setBlackouts] = useState([]);
  const [bookings, setBookings] = useState([]);

  const loadAll = useCallback(async () => {
    if (!isLoggedIn()) return;
    setLoading(true);
    setError('');
    try {
      const [s, sched, bl, bk] = await Promise.all([
        api.adminGetSettings(),
        api.adminGetSchedule(),
        api.adminGetBlackouts(),
        api.adminListBookings({ time: 'all' }),
      ]);
      setSettings({ ...DEFAULT_SETTINGS, ...(s.settings || {}) });
      setAvailability(rulesToAvailability(sched.rules || []));
      setBlackouts(bl.dates || []);
      setBookings((bk.bookings || []).map(mapBooking));
    } catch (err) {
      setError(err.message || 'تعذّر تحميل البيانات');
      if (err.status === 401) setIsUnlocked(false);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isUnlocked) return undefined;
    loadAll();
    const onFocus = () => loadAll();
    window.addEventListener('focus', onFocus);
    const id = setInterval(loadAll, 30000);
    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(id);
    };
  }, [isUnlocked, loadAll]);

  const unlock = () => setIsUnlocked(true);
  const lock = () => {
    api.logout();
    setIsUnlocked(false);
    setBookings([]);
  };

  const updateStatus = async (id, status) => {
    try {
      const { booking } = await api.adminUpdateStatus(id, status);
      setBookings((prev) => prev.map((b) => (b.id === id ? mapBooking(booking) : b)));
      return mapBooking(booking);
    } catch (err) {
      setError(err.message || 'تعذّر تحديث الحالة');
      return null;
    }
  };

  const deleteBooking = async (id) => {
    try {
      await api.adminDeleteBooking(id);
      setBookings((prev) => prev.filter((b) => b.id !== id));
      return true;
    } catch (err) {
      setError(err.message || 'تعذّر حذف الحجز');
      return false;
    }
  };

  const updateAvailability = async (next) => {
    setAvailability(next);
    const rules = [];
    Object.entries(next).forEach(([day, cfg]) => {
      if (cfg?.on && Array.isArray(cfg.ranges)) cfg.ranges.forEach(([st, en]) => rules.push({ dayOfWeek: Number(day), startTime: st, endTime: en }));
    });
    try {
      await api.adminUpdateSchedule(rules);
    } catch (err) {
      setError(err.message || 'تعذّر حفظ الجدول');
      loadAll();
    }
  };

  const updateBlackouts = async (next) => {
    setBlackouts(next);
    try {
      await api.adminUpdateBlackouts(next);
    } catch (err) {
      setError(err.message || 'تعذّر حفظ الأيام المحظورة');
      loadAll();
    }
  };

  const updateSettings = async (next) => {
    setSettings(next);
    try {
      await api.adminUpdateSettings(next);
    } catch (err) {
      setError(err.message || 'تعذّر حفظ الإعدادات');
    }
  };

  const exportJSON = async () => {
    try {
      const data = await api.adminExport();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `mohamad-booking-data-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      setError(err.message || 'تعذّر التصدير');
    }
  };

  const importJSON = async (data) => {
    try {
      await api.adminImport(data);
      await loadAll();
      alert('تم استيراد البيانات وتحديث النظام بنجاح!');
    } catch (err) {
      alert(err.message || 'فشل استيراد البيانات');
    }
  };

  return {
    isUnlocked,
    loading,
    error,
    settings,
    availability,
    blackouts,
    bookings,
    unlock,
    lock,
    reload: loadAll,
    updateStatus,
    deleteBooking,
    updateAvailability,
    updateBlackouts,
    updateSettings,
    exportJSON,
    importJSON,
  };
}
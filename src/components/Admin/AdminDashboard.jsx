import React, { useState, useEffect, useCallback } from 'react';
import { calculateAnalytics } from '../../services/analytics';
import { supabase } from '../../services/supabaseClient';
import {
  insertBooking,
  updateBookingStatus as svcUpdateStatus,
  deleteBooking as svcDeleteBooking,
  saveSettings as svcSaveSettings,
  saveAvailability as svcSaveAvailability,
  saveBlackouts as svcSaveBlackouts,
  saveFullDB,
  fetchDB,
} from '../../services/dbService';
import PinGate from './PinGate';
import KpiCards from './KpiCards';
import AnalyticsCharts from './AnalyticsCharts';
import PrimaryDataTable from './PrimaryDataTable';
import InvestigationPanel from './InvestigationPanel';
import ScheduleManager from './ScheduleManager';
import BlackoutsManager from './BlackoutsManager';
import SettingsManager from './SettingsManager';
import {
  CalendarDays,
  CalendarX,
  Settings,
  TableProperties,
  Lock,
  ExternalLink,
  BarChart2,
  LogOut,
} from 'lucide-react';

export default function AdminDashboard({
  db,
  onUpdateDB,
  onBackToPublic,
  onRefresh,
}) {
  // مصادقة Supabase: نتحقق من وجود جلسة نشطة
  const [session, setSession] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const analytics = calculateAnalytics(db);

  // مراقبة حالة المصادقة
  useEffect(() => {
    let mounted = true;
    supabase.auth.getSession().then(({ data }) => {
      if (mounted) {
        setSession(data?.session || null);
        setAuthChecked(true);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });

    return () => {
      mounted = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const handleUnlock = () => {
    // في وضع البريد: الجلسة هي ما يتحكم. في وضع PIN: نعتبرها مفتوحة محلياً.
    // PinGate يستدعي onUnlock بعد نجاح الدخول، لذلك نترك session كما هو.
    setAuthChecked(true);
  };

  const handleLock = async () => {
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // تجاهل
    }
    setSelectedBooking(null);
  };

  // تحديث الحالة (مؤكدة/ملغاة) — كتابة على السحابة ثم إعادة جلب
  const handleUpdateStatus = async (bookingId, newStatus) => {
    try {
      await svcUpdateStatus(bookingId, newStatus);
      setSelectedBooking((prev) => (prev && prev.id === bookingId ? { ...prev, status: newStatus } : prev));
      await onRefresh?.();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('update status failed:', err);
      alert('تعذّر تحديث الحالة: ' + (err?.message || 'خطأ غير معروف'));
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    try {
      await svcDeleteBooking(bookingId);
      if (selectedBooking && selectedBooking.id === bookingId) setSelectedBooking(null);
      await onRefresh?.();
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('delete failed:', err);
      alert('تعذّر حذف الحجز: ' + (err?.message || 'خطأ غير معروف'));
    }
  };

  // الجدول الأسبوعي
  const handleUpdateAvailability = async (newAvailability) => {
    try {
      await svcSaveAvailability(newAvailability);
      await onRefresh?.();
    } catch (err) {
      console.error(err);
      alert('تعذّر حفظ الجدول: ' + (err?.message || 'خطأ'));
    }
  };

  // الأيام المحظورة
  const handleUpdateBlackouts = async (newBlackouts) => {
    try {
      await svcSaveBlackouts(newBlackouts);
      await onRefresh?.();
    } catch (err) {
      console.error(err);
      alert('تعذّر حفظ الأيام المحظورة: ' + (err?.message || 'خطأ'));
    }
  };

  // الإعدادات
  const handleUpdateSettings = async (newSettings) => {
    try {
      await svcSaveSettings(newSettings);
      await onRefresh?.();
    } catch (err) {
      console.error(err);
      alert('تعذّر حفظ الإعدادات: ' + (err?.message || 'خطأ'));
    }
  };

  // تصدير JSON
  const handleExportJSON = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(db, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `mohamad-booking-data-${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  // استيراد JSON (كتابة كاملة على السحابة)
  const handleImportJSON = async (importedData) => {
    try {
      await saveFullDB(importedData);
      await onRefresh?.();
      alert('تم استيراد البيانات وتحديث النظام بنجاح!');
    } catch (err) {
      console.error(err);
      alert('فشل الاستيراد: ' + (err?.message || 'خطأ'));
    }
  };

  // إعادة الضبط: حذف كل الحجوزات (مع الاحتفاظ بالإعدادات والجدول)
  const handleResetDB = async () => {
    try {
      // نحذف كل الحجوزات، الأيام المحظورة، ونعيد مضبوطات الجدول الافتراضية
      const fresh = {
        settings: db.settings,
        availability: db.availability,
        blackouts: [],
        bookings: [],
      };
      await saveFullDB(fresh);
      await onRefresh?.();
      alert('تمت إعادة ضبط البيانات بنجاح.');
    } catch (err) {
      console.error(err);
      alert('فشلت إعادة الضبط: ' + (err?.message || 'خطأ'));
    }
  };

  // إذا لم نتحقق من المصادقة بعد
  if (!authChecked) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // بوابة الدخول: إذا لا توجد جلسة، نعرض PinGate (يدعم PIN أو Auth)
  if (!session) {
    return (
      <PinGate
        correctPin={db.settings.pin || '1234'}
        onUnlock={handleUnlock}
        onBackToPublic={onBackToPublic}
      />
    );
  }

  const userEmail = session?.user?.email || 'مدير';

  return (
    <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-8">

      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-zinc-200 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">
              لوحة تحليلات وإدارة الاستhemer
            </h1>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-data font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800/60">
              Live Analytics
            </span>
          </div>
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            متابعة دقيقة لمؤشرات الأداء، استغلال فترات الحجز، إدارة أيام العمل، وتفاصيل العملاء.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <span className="hidden sm:inline-flex items-center gap-1.5 text-xs text-zinc-500 dark:text-zinc-400 px-3 py-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-[#0c0c0f] font-mono-data dir-ltr">
            {userEmail}
          </span>
          <button
            onClick={onBackToPublic}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-teal-500 transition-colors"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            <span>عرض الموقع للجمهور</span>
          </button>

          <button
            onClick={handleLock}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </div>

      {/* Tabs Navigation */}
      <div className="flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 mb-6 overflow-x-auto pb-px">
        {[
          { key: 'overview', icon: BarChart2, label: 'نظرة عامة والتحليلات' },
          { key: 'table', icon: TableProperties, label: `سجل الحجوزات والعملاء (${db.bookings.length})` },
          { key: 'schedule', icon: CalendarDays, label: 'جدول الأوقات الأسبوعي' },
          { key: 'blackouts', icon: CalendarX, label: `الأيام المحظورة (${db.blackouts.length})` },
          { key: 'settings', icon: Settings, label: 'الإعدادات والنسخ الاحتياطي' },
        ].map(({ key, icon: Icon, label }) => (
          <button
            key={key}
            onClick={() => setActiveTab(key)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              activeTab === key
                ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{label}</span>
          </button>
        ))}
      </div>

      {/* Tab Contents */}
      {activeTab === 'overview' && (
        <div>
          <KpiCards analytics={analytics} />
          <AnalyticsCharts analytics={analytics} />
          <div className="pt-2">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">أحدث الجلسات المسجلة</h3>
              <button
                onClick={() => setActiveTab('table')}
                className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline"
              >
                عرض السجل الكامل مع التفاصيل ←
              </button>
            </div>
            <div className="flex flex-col lg:flex-row gap-6 transition-all duration-300">
              <div className={`transition-all duration-300 ${selectedBooking ? 'w-full lg:w-2/3' : 'w-full'}`}>
                <PrimaryDataTable
                  bookings={db.bookings}
                  selectedBooking={selectedBooking}
                  onSelectBooking={setSelectedBooking}
                  onUpdateStatus={handleUpdateStatus}
                  slotMinutes={db.settings.slotMinutes}
                />
              </div>
              {selectedBooking && (
                <div className="w-full lg:w-1/3">
                  <InvestigationPanel
                    booking={selectedBooking}
                    onClose={() => setSelectedBooking(null)}
                    onUpdateStatus={handleUpdateStatus}
                    onDeleteBooking={handleDeleteBooking}
                    slotMinutes={db.settings.slotMinutes}
                  />
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'table' && (
        <div className="flex flex-col lg:flex-row gap-6 transition-all duration-300">
          <div className={`transition-all duration-300 ${selectedBooking ? 'w-full lg:w-2/3' : 'w-full'}`}>
            <PrimaryDataTable
              bookings={db.bookings}
              selectedBooking={selectedBooking}
              onSelectBooking={setSelectedBooking}
              onUpdateStatus={handleUpdateStatus}
              slotMinutes={db.settings.slotMinutes}
            />
          </div>
          {selectedBooking && (
            <div className="w-full lg:w-1/3">
              <InvestigationPanel
                booking={selectedBooking}
                onClose={() => setSelectedBooking(null)}
                onUpdateStatus={handleUpdateStatus}
                onDeleteBooking={handleDeleteBooking}
                slotMinutes={db.settings.slotMinutes}
              />
            </div>
          )}
        </div>
      )}

      {activeTab === 'schedule' && (
        <ScheduleManager
          availability={db.availability}
          slotMinutes={db.settings.slotMinutes}
          onUpdateAvailability={handleUpdateAvailability}
        />
      )}

      {activeTab === 'blackouts' && (
        <BlackoutsManager
          blackouts={db.blackouts}
          onUpdateBlackouts={handleUpdateBlackouts}
        />
      )}

      {activeTab === 'settings' && (
        <SettingsManager
          settings={db.settings}
          onUpdateSettings={handleUpdateSettings}
          onExportJSON={handleExportJSON}
          onImportJSON={handleImportJSON}
          onResetDB={handleResetDB}
        />
      )}

    </div>
  );
}
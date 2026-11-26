import React, { useState } from 'react';
import { calculateAnalytics } from '../../services/analytics';
import { useAdminData } from '../../hooks/useAdminData';
import LoginGate from './LoginGate';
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
  RefreshCw,
} from 'lucide-react';

export default function AdminDashboard({ onBackToPublic }) {
  const admin = useAdminData();
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedBooking, setSelectedBooking] = useState(null);

  const handleUpdateStatus = async (id, status) => {
    const updated = await admin.updateStatus(id, status);
    if (updated && selectedBooking?.id === id) setSelectedBooking(updated);
  };

  const handleDeleteBooking = async (id) => {
    const ok = await admin.deleteBooking(id);
    if (ok && selectedBooking?.id === id) setSelectedBooking(null);
  };

  if (!admin.isUnlocked) {
    return <LoginGate onUnlock={admin.unlock} onBackToPublic={onBackToPublic} />;
  }

  const dbLike = { settings: admin.settings, availability: admin.availability, blackouts: admin.blackouts, bookings: admin.bookings };
  const analytics = calculateAnalytics(dbLike);

  return (
    <div className="max-w-[1500px] mx-auto px-4 sm:px-6 py-8">
      <Header
        loading={admin.loading}
        onRefresh={admin.reload}
        onBackToPublic={onBackToPublic}
        onLock={() => {
          admin.lock();
          setSelectedBooking(null);
        }}
      />

      {admin.error && <ErrorBox message={admin.error} />}

      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} bookingsCount={admin.bookings.length} blackoutsCount={admin.blackouts.length} />

      {activeTab === 'overview' && (
        <OverviewTab
          analytics={analytics}
          bookings={admin.bookings}
          slotMinutes={admin.settings.slotMinutes}
          selectedBooking={selectedBooking}
          setSelectedBooking={setSelectedBooking}
          onUpdateStatus={handleUpdateStatus}
          onDeleteBooking={handleDeleteBooking}
          onOpenTable={() => setActiveTab('table')}
        />
      )}

      {activeTab === 'table' && (
        <TableTab
          bookings={admin.bookings}
          slotMinutes={admin.settings.slotMinutes}
          selectedBooking={selectedBooking}
          setSelectedBooking={setSelectedBooking}
          onUpdateStatus={handleUpdateStatus}
          onDeleteBooking={handleDeleteBooking}
        />
      )}

      {activeTab === 'schedule' && (
        <ScheduleManager availability={admin.availability} slotMinutes={admin.settings.slotMinutes} onUpdateAvailability={admin.updateAvailability} />
      )}

      {activeTab === 'blackouts' && <BlackoutsManager blackouts={admin.blackouts} onUpdateBlackouts={admin.updateBlackouts} />}

      {activeTab === 'settings' && (
        <SettingsManager
          settings={admin.settings}
          onUpdateSettings={admin.updateSettings}
          onExportJSON={admin.exportJSON}
          onImportJSON={admin.importJSON}
          onResetDB={admin.reload}
        />
      )}
    </div>
  );
}

function Header({ loading, onRefresh, onBackToPublic, onLock }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-zinc-200 dark:border-zinc-800">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-950 dark:text-zinc-50">لوحة تحليلات وإدارة الاستشارات</h1>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-mono-data font-semibold bg-teal-50 dark:bg-teal-950/60 text-teal-700 dark:text-teal-400 border border-teal-200 dark:border-teal-800/60">Live Analytics</span>
        </div>
        <p className="text-xs text-zinc-500 dark:text-zinc-400">متابعة دقيقة لمؤشرات الأداء، استغلال فترات الحجز، إدارة أيام العمل، وتفاصيل العملاء.</p>
      </div>
      <div className="flex items-center gap-2.5">
        <button onClick={onRefresh} disabled={loading} title="تحديث البيانات" className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-teal-500 transition-colors disabled:opacity-50">
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>تحديث</span>
        </button>
        <button onClick={onBackToPublic} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-zinc-200 dark:border-zinc-800 text-zinc-700 dark:text-zinc-300 hover:border-teal-500 transition-colors">
          <ExternalLink className="w-3.5 h-3.5" />
          <span>عرض الموقع للجمهور</span>
        </button>
        <button onClick={onLock} className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-900/60 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors">
          <Lock className="w-3.5 h-3.5" />
          <span>قفل اللوحة</span>
        </button>
      </div>
    </div>
  );
}

function ErrorBox({ message }) {
  return <div className="mb-4 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-lg p-3">{message}</div>;
}

function Tabs({ activeTab, setActiveTab, bookingsCount, blackoutsCount }) {
  const tabs = [
    { id: 'overview', icon: BarChart2, label: 'نظرة عامة والتحليلات' },
    { id: 'table', icon: TableProperties, label: `سجل الحجوزات والعملاء (${bookingsCount})` },
    { id: 'schedule', icon: CalendarDays, label: 'جدول الأوقات الأسبوعي' },
    { id: 'blackouts', icon: CalendarX, label: `الأيام المحظورة (${blackoutsCount})` },
    { id: 'settings', icon: Settings, label: 'الإعدادات والنسخ الاحتياطي' },
  ];
  return (
    <div className="flex items-center gap-1 border-b border-zinc-200 dark:border-zinc-800 mb-6 overflow-x-auto pb-px">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const active = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold border-b-2 whitespace-nowrap transition-all ${
              active ? 'border-teal-500 text-teal-600 dark:text-teal-400' : 'border-transparent text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200'
            }`}
          >
            <Icon className="w-4 h-4" />
            <span>{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function OverviewTab({ analytics, bookings, slotMinutes, selectedBooking, setSelectedBooking, onUpdateStatus, onDeleteBooking, onOpenTable }) {
  return (
    <div>
      <KpiCards analytics={analytics} />
      <AnalyticsCharts analytics={analytics} />
      <div className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-bold text-zinc-900 dark:text-zinc-100">أحدث الجلسات المسجلة</h3>
          <button onClick={onOpenTable} className="text-xs font-semibold text-teal-600 dark:text-teal-400 hover:underline">عرض السجل الكامل مع التفاصيل ←</button>
        </div>
        <BookingSplit
          bookings={bookings}
          slotMinutes={slotMinutes}
          selectedBooking={selectedBooking}
          setSelectedBooking={setSelectedBooking}
          onUpdateStatus={onUpdateStatus}
          onDeleteBooking={onDeleteBooking}
        />
      </div>
    </div>
  );
}

function TableTab({ bookings, slotMinutes, selectedBooking, setSelectedBooking, onUpdateStatus, onDeleteBooking }) {
  return (
    <BookingSplit
      bookings={bookings}
      slotMinutes={slotMinutes}
      selectedBooking={selectedBooking}
      setSelectedBooking={setSelectedBooking}
      onUpdateStatus={onUpdateStatus}
      onDeleteBooking={onDeleteBooking}
    />
  );
}

function BookingSplit({ bookings, slotMinutes, selectedBooking, setSelectedBooking, onUpdateStatus, onDeleteBooking }) {
  return (
    <div className="flex flex-col lg:flex-row gap-6 transition-all duration-300">
      <div className={`transition-all duration-300 ${selectedBooking ? 'w-full lg:w-2/3' : 'w-full'}`}>
        <PrimaryDataTable bookings={bookings} selectedBooking={selectedBooking} onSelectBooking={setSelectedBooking} onUpdateStatus={onUpdateStatus} slotMinutes={slotMinutes} />
      </div>
      {selectedBooking && (
        <div className="w-full lg:w-1/3">
          <InvestigationPanel booking={selectedBooking} onClose={() => setSelectedBooking(null)} onUpdateStatus={onUpdateStatus} onDeleteBooking={onDeleteBooking} slotMinutes={slotMinutes} />
        </div>
      )}
    </div>
  );
}
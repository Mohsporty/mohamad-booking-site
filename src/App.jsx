import React, { useState, useEffect, useCallback } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from '@vercel/analytics/react';
import { computeAvailableSlots, formatDateISO } from './services/storage';
import { fetchDB, subscribeToChanges } from './services/dbService';
import { ThemeProvider } from './context/ThemeContext';
import Navbar from './components/Navbar';
import Hero from './components/Public/Hero';
import Services from './components/Public/Services';
import Skills from './components/Public/Skills';
import Journey from './components/Public/Journey';
import BookingSection from './components/Public/BookingSection';
import FAQ from './components/Public/FAQ';
import AdminDashboard from './components/Admin/AdminDashboard';
import Footer from './components/Footer';

const EMPTY_DB = {
  settings: {
    slotMinutes: 45,
    windowDays: 28,
    minNoticeMin: 120,
    autoConfirm: true,
    pin: '1234',
  },
  availability: {},
  blackouts: [],
  bookings: [],
  version: 2,
};

export default function App() {
  const [db, setDb] = useState(EMPTY_DB);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [currentView, setCurrentView] = useState(() => {
    return window.location.hash.startsWith('#/admin') ? 'admin' : 'public';
  });

  // جلب البيانات من Supabase عند الإقلاع
  const reload = useCallback(async () => {
    try {
      const data = await fetchDB();
      setDb(data);
      setError(null);
    } catch (err) {
      // eslint-disable-next-line no-console
      console.error('Failed to load DB:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  // Realtime: إعادة الجلب تلقائياً عند أي تغيير من أي جهاز
  useEffect(() => {
    const unsubscribe = subscribeToChanges(() => {
      reload();
    });
    return () => unsubscribe();
  }, [reload]);

  // Sync hash routing
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash.startsWith('#/admin')) {
        setCurrentView('admin');
      } else {
        setCurrentView('public');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const handleSetView = (view) => {
    setCurrentView(view);
    if (view === 'admin') {
      window.location.hash = '#/admin';
    } else {
      window.location.hash = '#/';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUpdateDB = (updatedDB) => {
    setDb(updatedDB);
  };

  const handleNewBooking = (newBooking) => {
    setDb((prev) => ({
      ...prev,
      bookings: [newBooking, ...prev.bookings],
    }));
  };

  const todayStr = formatDateISO(new Date());
  const todaySlots = computeAvailableSlots(todayStr, db);

  if (loading) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3 text-zinc-500 dark:text-zinc-400">
          <div className="w-10 h-10 border-2 border-teal-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-xs font-mono-data">جارٍ تحميل البيانات...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] flex items-center justify-center p-6">
        <div className="max-w-md bg-white dark:bg-[#0c0c0f] border border-rose-200 dark:border-rose-900/60 rounded-2xl p-6 text-center">
          <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800/80 flex items-center justify-center mx-auto mb-4 text-rose-500 text-2xl">!</div>
          <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-2">تعذّر الاتصال بقاعدة البيانات</h2>
          <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 leading-relaxed">
            تأكد من ضبط متغيرات <code>VITE_SUPABASE_URL</code> و <code>VITE_SUPABASE_ANON_KEY</code> في ملف <code>.env</code>،
            ومن تنفيذ ملف <code>supabase/schema.sql</code>.
          </p>
          <p className="text-[11px] text-rose-500 mb-4 font-mono-data break-all">{error?.message || 'Unknown error'}</p>
          <button
            onClick={() => { setLoading(true); setError(null); reload(); }}
            className="py-2 px-4 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-50 flex flex-col font-sans transition-colors duration-200">

        {/* Navigation */}
        <Navbar
          currentView={currentView}
          setCurrentView={handleSetView}
          todaySlotsCount={todaySlots.length}
        />

        {/* Main Content Area */}
        <main className="flex-1">
          {currentView === 'public' ? (
            <>
              <Hero
                onBookClick={() => {
                  const el = document.getElementById('booking');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                onExploreClick={() => {
                  const el = document.getElementById('services');
                  if (el) el.scrollIntoView({ behavior: 'smooth' });
                }}
                todaySlotsCount={todaySlots.length}
              />
              <Services />
              <Skills />
              <Journey />
              <BookingSection db={db} onNewBooking={handleNewBooking} />
              <FAQ />
            </>
          ) : (
            <AdminDashboard
              db={db}
              onUpdateDB={handleUpdateDB}
              onBackToPublic={() => handleSetView('public')}
              onRefresh={reload}
            />
          )}
        </main>

        {/* Footer */}
        <Footer onAdminClick={() => handleSetView('admin')} />

        {/* Vercel Speed Insights & Web Analytics */}
        <SpeedInsights />
        <Analytics />

      </div>
    </ThemeProvider>
  );
}
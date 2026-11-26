import React, { useState, useEffect, useCallback } from 'react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import { Analytics } from '@vercel/analytics/react';
import { api } from './services/api';
import { ThemeProvider } from './context/ThemeContext';
import { LanguageProvider } from './i18n/LanguageContext';
import Navbar from './components/Navbar';
import Hero from './components/Public/Hero';
import Services from './components/Public/Services';
import Skills from './components/Public/Skills';
import Journey from './components/Public/Journey';
import BookingSection from './components/Public/BookingSection';
import FAQ from './components/Public/FAQ';
import AdminDashboard from './components/Admin/AdminDashboard';
import Footer from './components/Footer';

export default function App() {
  const [currentView, setCurrentView] = useState(() => {
    return window.location.hash.startsWith('#/admin') ? 'admin' : 'public';
  });
  const [todaySlotsCount, setTodaySlotsCount] = useState(0);
  const [config, setConfig] = useState({ slotMinutes: 45, windowDays: 28, timezone: 'Asia/Kuwait' });

  // Sync hash routing
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash.startsWith('#/admin')) setCurrentView('admin');
      else setCurrentView('public');
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const refreshToday = useCallback(async () => {
    try {
      const cfg = await api.getConfig();
      setConfig(cfg);
      const { today } = await api.getToday();
      const { slots } = await api.getAvailability(today);
      setTodaySlotsCount(slots.length);
    } catch {
      /* keep defaults if server unreachable */
    }
  }, []);

  useEffect(() => {
    refreshToday();
    const onFocus = () => refreshToday();
    window.addEventListener('focus', onFocus);
    const id = setInterval(refreshToday, 60000);
    return () => {
      window.removeEventListener('focus', onFocus);
      clearInterval(id);
    };
  }, [refreshToday]);

  const handleSetView = (view) => {
    setCurrentView(view);
    if (view === 'admin') {
      window.location.hash = '#/admin';
    } else {
      window.location.hash = '#/';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  return (
    <ThemeProvider>
      <LanguageProvider>
        <div className="min-h-screen bg-zinc-50 dark:bg-[#09090b] text-zinc-900 dark:text-zinc-50 flex flex-col font-sans transition-colors duration-200">

        <Navbar
          currentView={currentView}
          setCurrentView={handleSetView}
          todaySlotsCount={todaySlotsCount}
        />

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
                todaySlotsCount={todaySlotsCount}
              />
              <Services />
              <Skills />
              <Journey />
              <BookingSection config={config} onBooked={refreshToday} />
              <FAQ />
            </>
          ) : (
            <AdminDashboard onBackToPublic={() => handleSetView('public')} />
          )}
        </main>

        <Footer onAdminClick={() => handleSetView('admin')} />

        <SpeedInsights />
        <Analytics />
        </div>
      </LanguageProvider>
    </ThemeProvider>
  );
}
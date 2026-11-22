import React, { useState } from 'react';
import { supabase } from '../../services/supabaseClient';
import { Lock, ArrowRight, ShieldCheck, Mail } from 'lucide-react';

// مصادقة حقيقية عبر Supabase Auth (إيميل + كلمة مرور)
// ملاحظة: إذا لم تُفعّل Supabase Auth بعد، يمكنك ضبط VITE_USE_PIN_ONLY=true
// للرجوع لرمز PIN المحلي (للتجربة فقط).
const USE_PIN_ONLY = import.meta.env.VITE_USE_PIN_ONLY === 'true';

export default function PinGate({ correctPin, onUnlock, onBackToPublic }) {
  const [mode, setMode] = useState(USE_PIN_ONLY ? 'pin' : 'email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false);

  const fail = (msg) => {
    setError(msg);
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 500);
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pin === correctPin) {
      onUnlock();
    } else {
      setPin('');
      fail('رمز الدخول غير صحيح، حاول مرة أخرى');
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({ email, password });
      if (authErr) throw authErr;
      if (data?.user) {
        onUnlock();
      } else {
        fail('بيانات الدخول غير صحيحة');
      }
    } catch (err) {
      fail(err?.message || 'تعذّر تسجيل الدخول');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div
        className={`bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 max-w-sm w-full shadow-xl text-center transition-transform ${
          isShaking ? 'animate-bounce' : ''
        }`}
      >
        <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/80 flex items-center justify-center text-teal-600 dark:text-teal-400 mx-auto mb-4 shadow-sm">
          <Lock className="w-6 h-6" />
        </div>

        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-1">
          لوحة تحليلات وإدارة المواعيد
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
          هذه المنطقة مخصصة للمهندس محمد فقط. {mode === 'email' ? 'سجّل دخولك بحساب المدير.' : 'أدخل رمز الحماية للمتابعة.'}
        </p>

        {/* Mode tabs */}
        <div className="flex gap-1 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg p-1 mb-5 text-xs">
          <button
            type="button"
            onClick={() => { setMode('email'); setError(''); }}
            className={`flex-1 py-1.5 rounded-md font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === 'email'
                ? 'bg-teal-600 text-white'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-teal-600'
            }`}
          >
            <Mail className="w-3.5 h-3.5" />
            دخول بالبريد
          </button>
          <button
            type="button"
            onClick={() => { setMode('pin'); setError(''); }}
            className={`flex-1 py-1.5 rounded-md font-semibold flex items-center justify-center gap-1.5 transition-colors ${
              mode === 'pin'
                ? 'bg-teal-600 text-white'
                : 'text-zinc-500 dark:text-zinc-400 hover:text-teal-600'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            رمز PIN
          </button>
        </div>

        {mode === 'email' ? (
          <form onSubmit={handleEmailSubmit} className="space-y-4 text-right">
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                البريد الإلكتروني
              </label>
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => { setEmail(e.target.value); if (error) setError(''); }}
                placeholder="admin@example.com"
                dir="ltr"
                className="w-full text-left py-2.5 px-4 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-zinc-900 dark:text-zinc-50 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
                كلمة المرور
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => { setPassword(e.target.value); if (error) setError(''); }}
                placeholder="••••••••"
                className="w-full py-2.5 px-4 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-zinc-900 dark:text-zinc-50"
              />
            </div>
            {error && <p className="text-xs text-rose-500 font-medium">{error}</p>}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-500/20 transition-all disabled:opacity-50"
            >
              {loading ? 'جارٍ التحقق...' : 'تسجيل الدخول'}
            </button>
          </form>
        ) : (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                inputMode="numeric"
                maxLength={8}
                autoFocus
                value={pin}
                onChange={(e) => { setPin(e.target.value); if (error) setError(''); }}
                placeholder="••••"
                className="w-full text-center tracking-[12px] font-mono-data text-2xl py-2.5 px-4 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 text-zinc-900 dark:text-zinc-50 transition-all placeholder:tracking-normal placeholder:text-zinc-300 dark:placeholder:text-zinc-700"
              />
              {error && <p className="text-xs text-rose-500 mt-2 font-medium">{error}</p>}
            </div>
            <button
              type="submit"
              className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-500/20 transition-all"
            >
              دخول للوحة الإدارة
            </button>
          </form>
        )}

        <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex items-center justify-between text-xs text-zinc-400">
          <button
            type="button"
            onClick={onBackToPublic}
            className="inline-flex items-center gap-1 hover:text-teal-500 transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            العودة لصفحة الحجز العامة
          </button>
          {mode === 'pin' && (
            <span className="font-mono-data text-[10px] text-zinc-400">الرمز الافتراضي: {correctPin}</span>
          )}
        </div>
      </div>
    </div>
  );
}
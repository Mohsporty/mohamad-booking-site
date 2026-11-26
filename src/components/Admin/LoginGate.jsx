import React, { useState } from 'react';
import { Lock, ArrowRight, Mail, KeyRound } from 'lucide-react';
import { api } from '../../services/api';

export default function LoginGate({ onUnlock, onBackToPublic }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await api.login(email.trim(), password);
      onUnlock();
    } catch (err) {
      setError(err.message || 'تعذّر تسجيل الدخول');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-8 max-w-sm w-full shadow-xl text-center">
        <div className="w-14 h-14 rounded-2xl bg-teal-50 dark:bg-teal-950/60 border border-teal-200 dark:border-teal-800/80 flex items-center justify-center text-teal-600 dark:text-teal-400 mx-auto mb-4 shadow-sm">
          <Lock className="w-6 h-6" />
        </div>

        <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mb-1">
          لوحة تحليلات وإدارة المواعيد
        </h2>
        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-6">
          هذه المنطقة مخصصة للمهندس محمد فقط. سجّل الدخول للمتابعة.
        </p>

        <form onSubmit={handleSubmit} className="space-y-3 text-right">
          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              البريد الإلكتروني
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 absolute inset-inline-start-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="email"
                required
                autoFocus
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                placeholder="admin@example.com"
                className="w-full ps-9 pe-3 py-2.5 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-500 dir-ltr"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">
              كلمة المرور
            </label>
            <div className="relative">
              <KeyRound className="w-4 h-4 absolute inset-inline-start-3 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (error) setError('');
                }}
                placeholder="••••••••"
                className="w-full ps-9 pe-3 py-2.5 bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-xl text-xs text-zinc-900 dark:text-zinc-50 focus:outline-none focus:ring-2 focus:ring-teal-500 dir-ltr"
              />
            </div>
          </div>

          {error && (
            <p className="text-xs text-rose-500 font-medium">{error}</p>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-500/20 transition-all disabled:opacity-50"
          >
            {isLoading ? 'جارٍ الدخول...' : 'دخول للوحة الإدارة'}
          </button>
        </form>

        <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-center">
          <button
            type="button"
            onClick={onBackToPublic}
            className="inline-flex items-center gap-1 text-xs text-zinc-400 hover:text-teal-500 transition-colors"
          >
            <ArrowRight className="w-3.5 h-3.5" />
            العودة لصفحة الحجز العامة
          </button>
        </div>
      </div>
    </div>
  );
}
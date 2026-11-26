import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { formatTime12 } from '../../../services/storage';

export default function BookingSuccess({ booking, slotMinutes, minLabel, labels, successBody, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 max-w-sm w-full shadow-2xl text-center animate-in fade-in zoom-in-95 duration-200">
        <div className="w-14 h-14 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 flex items-center justify-center text-emerald-600 dark:text-emerald-400 mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <h3 className="text-lg font-bold text-zinc-900 dark:text-zinc-50 mb-1">{labels.successTitle}</h3>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 mb-4 leading-relaxed">{successBody(booking.name)}</p>

        <div className="bg-zinc-50 dark:bg-zinc-900/60 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-xs font-mono-data mb-6 space-y-1 text-zinc-700 dark:text-zinc-300">
          <div>📅 {booking.date}</div>
          <div className="text-teal-600 dark:text-teal-400 font-bold">
            ⏰ {formatTime12(booking.startTime)} ({slotMinutes} {minLabel})
          </div>
          <div className="text-[11px] text-zinc-400 truncate">{booking.topic}</div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-500/20 transition-all"
        >
          {labels.successDone}
        </button>
      </div>
    </div>
  );
}
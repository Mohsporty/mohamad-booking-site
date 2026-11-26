import React from 'react';
import { formatTime12 } from '../../../services/storage';

export default function BookingTimeSlots({
  slots,
  loading,
  slotMinutes,
  minLabel,
  selectedDate,
  step2Label,
  selectedDateLabel,
  loadingLabel,
  noSlotsLabel,
  onPick,
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300">{step2Label}</span>
        <span className="text-[11px] font-mono-data text-zinc-400">
          {selectedDateLabel} {selectedDate}
        </span>
      </div>

      {loading ? (
        <Placeholder label={loadingLabel} />
      ) : slots.length === 0 ? (
        <Placeholder label={noSlotsLabel} />
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
          {slots.map((timeStr) => (
            <button
              key={timeStr}
              type="button"
              onClick={() => onPick(timeStr)}
              className="p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/80 dark:bg-zinc-900/60 hover:bg-teal-50 dark:hover:bg-teal-950/40 hover:border-teal-500 dark:hover:border-teal-500/80 text-zinc-900 dark:text-zinc-100 font-mono-data font-bold text-xs text-center transition-all shadow-sm hover:scale-[1.02]"
            >
              {formatTime12(timeStr)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function Placeholder({ label }) {
  return (
    <div className="p-8 text-center text-xs text-zinc-400 border border-dashed border-zinc-200 dark:border-zinc-800 rounded-xl bg-zinc-50 dark:bg-zinc-900/30">
      {label}
    </div>
  );
}
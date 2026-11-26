import React from 'react';

export default function BookingDayStrip({ daysList, selectedDate, onSelect, step1Label, periodsLabel, fullLabel, loadingLabel }) {
  return (
    <div className="mb-8">
      <span className="text-xs font-bold text-zinc-700 dark:text-zinc-300 block mb-3">{step1Label}</span>
      <div className="flex gap-2.5 overflow-x-auto pb-3 pt-1 scrollbar-thin">
        {daysList.map((item) => (
          <DayButton
            key={item.dateStr}
            item={item}
            selected={selectedDate === item.dateStr}
            onSelect={onSelect}
            periodsLabel={periodsLabel}
            fullLabel={fullLabel}
          />
        ))}
        {daysList.length === 0 && <div className="text-xs text-zinc-400 py-3">{loadingLabel}</div>}
      </div>
    </div>
  );
}

function DayButton({ item, selected, onSelect, periodsLabel, fullLabel }) {
  return (
    <button
      type="button"
      disabled={!item.isAvailable}
      onClick={() => onSelect(item.dateStr)}
      className={`flex-shrink-0 min-w-[85px] py-3 px-2 rounded-xl text-center border transition-all ${
        selected
          ? 'border-teal-500 bg-teal-50/80 dark:bg-teal-950/40 shadow-sm ring-2 ring-teal-500/20'
          : item.isAvailable
          ? 'border-zinc-200 dark:border-zinc-800 bg-zinc-50/60 dark:bg-zinc-900/40 hover:border-zinc-300 dark:hover:border-zinc-700'
          : 'border-zinc-100 dark:border-zinc-900 opacity-40 cursor-not-allowed bg-transparent'
      }`}
    >
      <span className={`block text-[11px] font-semibold mb-1 ${selected ? 'text-teal-700 dark:text-teal-400' : 'text-zinc-400'}`}>
        {item.weekdayName}
      </span>
      <span className="block text-lg font-extrabold font-mono-data text-zinc-900 dark:text-zinc-100 leading-tight">
        {item.dayNum}
      </span>
      <span className="block text-[10px] text-zinc-400 mb-1">{item.monthName}</span>
      <span
        className={`block text-[10px] font-mono-data font-semibold ${
          item.isAvailable ? (selected ? 'text-teal-600 dark:text-teal-400' : 'text-zinc-500 dark:text-zinc-400') : 'text-zinc-400'
        }`}
      >
        {item.isAvailable ? `${item.slotsCount} ${periodsLabel}` : fullLabel}
      </span>
    </button>
  );
}
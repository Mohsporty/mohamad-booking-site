import React from 'react';
import { X, AlertCircle } from 'lucide-react';
import { formatTime12 } from '../../../services/storage';

export default function BookingModal({
  booking,
  slotMinutes,
  minLabel,
  labels,
  formData,
  onField,
  onSubmit,
  onCancel,
  isSubmitting,
  error,
}) {
  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <Header labels={labels} onClose={onCancel} />
        <SlotBadge booking={booking} slotMinutes={slotMinutes} minLabel={minLabel} />
        {error && <ErrorBox message={error} />}
        <form onSubmit={onSubmit} className="space-y-4">
          <Field label={labels.nameLabel} placeholder={labels.namePlaceholder} value={formData.name} onChange={(v) => onField('name', v)} required />
          <Field label={labels.contactLabel} placeholder={labels.contactPlaceholder} value={formData.contact} onChange={(v) => onField('contact', v)} required />
          <Field label={labels.topicLabel} placeholder={labels.topicPlaceholder} value={formData.topic} onChange={(v) => onField('topic', v)} required />
          <Field label={labels.notesLabel} placeholder={labels.notesPlaceholder} value={formData.notes} onChange={(v) => onField('notes', v)} textarea />
          <div className="pt-2 flex items-center gap-3">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 py-2.5 px-4 rounded-xl text-xs font-bold bg-teal-600 hover:bg-teal-500 text-white shadow-md shadow-teal-500/20 disabled:opacity-50 transition-all"
            >
              {isSubmitting ? labels.submitting : labels.submit}
            </button>
            <button
              type="button"
              onClick={onCancel}
              className="py-2.5 px-4 rounded-xl text-xs font-semibold border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
            >
              {labels.cancel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Header({ labels, onClose }) {
  return (
    <div className="flex items-center justify-between pb-4 mb-5 border-b border-zinc-100 dark:border-zinc-800">
      <div>
        <span className="text-[10px] font-mono-data font-bold uppercase text-teal-600 dark:text-teal-400">{labels.modalEyebrow}</span>
        <h3 className="text-base font-bold text-zinc-950 dark:text-zinc-50">{labels.modalTitle}</h3>
      </div>
      <button
        type="button"
        onClick={onClose}
        className="w-8 h-8 rounded-lg border border-zinc-200 dark:border-zinc-800 flex items-center justify-center text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition-colors"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

function SlotBadge({ booking, slotMinutes, minLabel }) {
  return (
    <div className="bg-teal-50/60 dark:bg-teal-950/30 border border-teal-200 dark:border-teal-800/60 rounded-xl p-3.5 mb-5 flex items-center justify-between text-xs font-mono-data">
      <span className="text-teal-900 dark:text-teal-200 font-semibold">📅 {booking.date}</span>
      <span className="text-teal-700 dark:text-teal-400 font-bold">
        ⏰ {formatTime12(booking.time)} ({slotMinutes} {minLabel})
      </span>
    </div>
  );
}

function ErrorBox({ message }) {
  return (
    <div className="mb-4 flex items-center gap-2 text-xs text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-lg p-2.5">
      <AlertCircle className="w-4 h-4 flex-shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function Field({ label, placeholder, value, onChange, required, textarea }) {
  const shared = 'w-full bg-zinc-50 dark:bg-[#09090b] border border-zinc-200 dark:border-zinc-800 rounded-lg p-2.5 text-xs text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-1 focus:ring-teal-500';
  return (
    <div>
      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 mb-1">{label}</label>
      {textarea ? (
        <textarea rows={2} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={`${shared} resize-none`} />
      ) : (
        <input type="text" required={required} placeholder={placeholder} value={value} onChange={(e) => onChange(e.target.value)} className={shared} />
      )}
    </div>
  );
}
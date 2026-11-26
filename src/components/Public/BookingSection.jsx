import React from 'react';
import { Calendar, Clock } from 'lucide-react';
import { useLanguage } from '../../i18n/LanguageContext';
import { useBooking } from '../../hooks/useBooking';
import BookingDayStrip from './booking/BookingDayStrip';
import BookingTimeSlots from './booking/BookingTimeSlots';
import BookingModal from './booking/BookingModal';
import BookingSuccess from './booking/BookingSuccess';

export default function BookingSection({ config, onBooked }) {
  const { c, t } = useLanguage();
  const b = c.booking;
  const minLabel = c.common.min;
  const booking = useBooking({ config, onBooked });

  return (
    <section id="booking" className="py-16 border-t border-zinc-200/60 dark:border-zinc-800/60 scroll-mt-20">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6">
        <SectionHeader eyebrow={b.eyebrow} title={b.title} subtitle={b.subtitle} />

        <div className="bg-white dark:bg-[#0c0c0f] border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 sm:p-8 shadow-sm">
          <MetaBanner slotMinutes={booking.slotMinutes} minLabel={minLabel} durationLabel={b.durationLabel} timezoneLabel={b.timezoneLabel} timezoneValue={b.timezoneValue} instant={b.instant} />

          <BookingDayStrip
            daysList={booking.daysList}
            selectedDate={booking.selectedDate}
            onSelect={booking.setSelectedDate}
            step1Label={b.step1}
            periodsLabel={c.common.periods}
            fullLabel={b.full}
            loadingLabel={b.loading}
          />

          <BookingTimeSlots
            slots={booking.slots}
            loading={booking.loadingSlots}
            selectedDate={booking.selectedDate}
            step2Label={b.step2}
            selectedDateLabel={b.selectedDate}
            loadingLabel={b.loadingSlots}
            noSlotsLabel={b.noSlots}
            onPick={booking.openModal}
          />
        </div>
      </div>

      {booking.bookingModal && (
        <BookingModal
          booking={booking.bookingModal}
          slotMinutes={booking.slotMinutes}
          minLabel={minLabel}
          labels={b}
          formData={booking.formData}
          onField={booking.setField}
          onSubmit={(e) => {
            e.preventDefault();
            booking.submit(b);
          }}
          onCancel={booking.closeModal}
          isSubmitting={booking.isSubmitting}
          error={booking.submitError}
        />
      )}

      {booking.successInfo && (
        <BookingSuccess
          booking={booking.successInfo}
          slotMinutes={booking.slotMinutes}
          minLabel={minLabel}
          labels={b}
          successBody={(name) => t('booking.successBody', { name })}
          onClose={booking.clearSuccess}
        />
      )}
    </section>
  );
}

function SectionHeader({ eyebrow, title, subtitle }) {
  return (
    <div className="max-w-2xl mb-10">
      <span className="text-xs font-mono-data font-semibold text-teal-600 dark:text-teal-400 uppercase tracking-wider block mb-2">{eyebrow}</span>
      <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-950 dark:text-zinc-50 mb-3">{title}</h2>
      <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{subtitle}</p>
    </div>
  );
}

function MetaBanner({ slotMinutes, minLabel, durationLabel, timezoneLabel, timezoneValue, instant }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 pb-6 mb-6 border-b border-zinc-100 dark:border-zinc-800/80 text-xs">
      <div className="flex flex-wrap items-center gap-4 text-zinc-600 dark:text-zinc-400">
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Clock className="w-4 h-4 text-teal-500" />
          {durationLabel} <b className="text-zinc-900 dark:text-zinc-100 font-mono-data">{slotMinutes} {minLabel}</b>
        </span>
        <span className="inline-flex items-center gap-1.5 font-medium">
          <Calendar className="w-4 h-4 text-blue-500" />
          {timezoneLabel} <b className="text-zinc-900 dark:text-zinc-100 font-mono-data">{timezoneValue}</b>
        </span>
      </div>
      <div className="inline-flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-xs">
        <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
        {instant}
      </div>
    </div>
  );
}
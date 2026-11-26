import { useState, useEffect, useCallback } from 'react';
import { WD_SHORT_AR, formatDateISO, addDays } from '../services/storage';
import { api } from '../services/api';
import { useLanguage } from '../i18n/LanguageContext';

// Encapsulates the entire customer booking flow: availability strip,
// selected-day slots, modal form state, submit + conflict handling.
export function useBooking({ config, onBooked }) {
  const { lang } = useLanguage();
  const slotMinutes = config.slotMinutes || 45;
  const windowDays = config.windowDays || 28;

  const [daysList, setDaysList] = useState([]);
  const [selectedDate, setSelectedDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [loadingSlots, setLoadingSlots] = useState(false);

  const [bookingModal, setBookingModal] = useState(null);
  const [successInfo, setSuccessInfo] = useState(null);
  const [formData, setFormData] = useState({ name: '', contact: '', topic: '', notes: '' });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  const loadRange = useCallback(async () => {
    try {
      const { today } = await api.getToday();
      const to = formatDateISO(addDays(new Date(`${today}T12:00:00`), windowDays - 1));
      const { days } = await api.getAvailabilityRange(today, to);
      setDaysList(days.map(toDayItem(lang)));
      setSelectedDate((prev) => prev || firstAvailableDate(days, today));
    } catch {
      setDaysList([]);
    }
  }, [windowDays, lang]);

  useEffect(() => {
    loadRange();
  }, [loadRange]);

  useEffect(() => {
    if (!selectedDate) return undefined;
    let cancelled = false;
    setLoadingSlots(true);
    api
      .getAvailability(selectedDate)
      .then(({ slots: s }) => !cancelled && setSlots(s))
      .catch(() => !cancelled && setSlots([]))
      .finally(() => !cancelled && setLoadingSlots(false));
    return () => {
      cancelled = true;
    };
  }, [selectedDate, daysList]);

  const openModal = (time) => {
    setSubmitError('');
    setFormData({ name: '', contact: '', topic: '', notes: '' });
    setBookingModal({ date: selectedDate, time });
  };

  const closeModal = () => setBookingModal(null);
  const clearSuccess = () => setSuccessInfo(null);
  const setField = (field, value) => setFormData((prev) => ({ ...prev, [field]: value }));

  const submit = async (labels) => {
    if (!formData.name.trim() || !formData.contact.trim() || !formData.topic.trim()) {
      setSubmitError(labels.fillRequired);
      return;
    }
    setIsSubmitting(true);
    setSubmitError('');
    try {
      const { booking } = await api.createBooking({
        date: bookingModal.date,
        startTime: bookingModal.time,
        name: formData.name.trim(),
        contact: formData.contact.trim(),
        topic: formData.topic.trim(),
        notes: formData.notes.trim(),
      });
      setBookingModal(null);
      setSuccessInfo(booking);
      onBooked?.();
      loadRange();
    } catch (err) {
      handleSubmitError(err, labels);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSubmitError = (err, labels) => {
    if (err.status === 409) {
      setSubmitError(labels.slotGone);
      loadRange();
      api.getAvailability(bookingModal.date).then(({ slots: s }) => setSlots(s)).catch(() => {});
    } else {
      setSubmitError(err.message || labels.genericError);
    }
  };

  return {
    slotMinutes,
    daysList,
    selectedDate,
    setSelectedDate,
    slots,
    loadingSlots,
    bookingModal,
    successInfo,
    formData,
    isSubmitting,
    submitError,
    openModal,
    closeModal,
    clearSuccess,
    setField,
    submit,
  };
}

function toDayItem(lang) {
  const locale = lang === 'ar' ? 'ar-KW' : 'en-GB';
  return (d) => {
    const dateObj = new Date(`${d.date}T12:00:00`);
    return {
      dateStr: d.date,
      dayNum: dateObj.getDate(),
      monthName: dateObj.toLocaleDateString(locale, { month: 'short' }),
      weekdayName: WD_SHORT_AR[dateObj.getDay()],
      slotsCount: d.slotsCount,
      isAvailable: d.available,
    };
  };
}

function firstAvailableDate(days, fallback) {
  const first = days.find((d) => d.available);
  return first ? first.date : fallback;
}
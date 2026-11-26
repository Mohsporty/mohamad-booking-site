import { bookingRepo } from '../repositories/booking.repo.js';
import { computeAvailableSlots } from '../lib/availability.js';
import { loadAvailabilityContext } from './availability.service.js';
import { notifyBooking } from './notification.service.js';
import { conflict } from '../utils/errors.js';

export async function createBooking(payload) {
  const ctx = await loadAvailabilityContext();

  const available = computeAvailableSlots({ dateStr: payload.date, ...ctx });
  if (!available.includes(payload.startTime)) {
    throw conflict('هذا الموعد لم يعد متاحاً. يرجى اختيار وقت آخر.', 'SLOT_UNAVAILABLE');
  }

  const status = ctx.settings.autoConfirm ? 'confirmed' : 'pending';

  let booking;
  try {
    booking = await bookingRepo.create({
      date: payload.date,
      startTime: payload.startTime,
      name: payload.name,
      contact: payload.contact,
      topic: payload.topic,
      notes: payload.notes || null,
      status,
    });
  } catch (err) {
    // P2002 = unique violation from the partial unique index (concurrent booking)
    if (err && err.code === 'P2002') {
      throw conflict('تم حجز هذا الموعد للتو. يرجى اختيار وقت آخر.', 'SLOT_TAKEN');
    }
    throw err;
  }

  // Fire-and-forget: notifications must not block or fail the booking
  notifyBooking({ booking, settings: ctx.settings, type: 'created' }).catch((e) =>
    console.error('notifyBooking failed:', e)
  );

  return booking;
}
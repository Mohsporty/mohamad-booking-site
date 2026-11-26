import { settingRepo } from '../repositories/setting.repo.js';
import { scheduleRepo } from '../repositories/schedule.repo.js';
import { blackoutRepo } from '../repositories/blackout.repo.js';
import { bookingRepo } from '../repositories/booking.repo.js';
import { config } from '../config.js';
import { computeAvailableSlots, addDaysISO, todayInTZ } from '../lib/availability.js';

const DEFAULT_SETTINGS = {
  slotMinutes: 45,
  minNoticeMin: 120,
  timezone: config.timezone,
  autoConfirm: true,
};

// Loads everything the availability engine needs in one read-only snapshot.
export async function loadAvailabilityContext() {
  const [settings, weeklyRules, blackouts, bookings] = await Promise.all([
    settingRepo.get(),
    scheduleRepo.findAll(),
    blackoutRepo.findDates(),
    bookingRepo.findAvailabilitySlots(),
  ]);
  return { settings: settings || DEFAULT_SETTINGS, weeklyRules, blackouts, bookings };
}

export function getConfig() {
  return settingRepo.get().then((s) => ({
    slotMinutes: s?.slotMinutes || 45,
    windowDays: s?.windowDays || 28,
    timezone: s?.timezone || config.timezone,
  }));
}

export function getToday() {
  return { today: todayInTZ(config.timezone) };
}

export async function getSlots(dateStr) {
  const ctx = await loadAvailabilityContext();
  return { date: dateStr, slots: computeAvailableSlots({ dateStr, ...ctx }) };
}

export async function getRange(from, to) {
  const ctx = await loadAvailabilityContext();
  const tz = ctx.settings.timezone || config.timezone;
  const days = [];
  let cursor = from;
  let guard = 0;
  while (cursor <= to && guard < 120) {
    const slots = computeAvailableSlots({ dateStr: cursor, ...ctx });
    days.push({ date: cursor, slotsCount: slots.length, available: slots.length > 0 });
    cursor = addDaysISO(cursor, 1, tz);
    guard += 1;
  }
  return { days };
}
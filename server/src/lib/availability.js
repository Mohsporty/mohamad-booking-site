import { DateTime } from 'luxon';

// Convert "HH:mm" -> minutes from midnight
export function toMinutes(timeStr) {
  if (!timeStr) return 0;
  const [h, m] = timeStr.split(':').map(Number);
  return h * 60 + m;
}

// Convert minutes from midnight -> "HH:mm"
export function fromMinutes(totalMinutes) {
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

// JS-style day of week (0=Sunday..6=Saturday) for a "YYYY-MM-DD" string in a TZ
export function dayOfWeek(dateStr, tz) {
  return DateTime.fromISO(dateStr, { zone: tz }).weekday % 7;
}

// Today's "YYYY-MM-DD" in the given timezone
export function todayInTZ(tz, now = new Date()) {
  return DateTime.fromJSDate(now, { zone: tz }).toISODate();
}

// "YYYY-MM-DD" -> minutes-from-midnight of "now" in the given timezone
export function nowMinutesInTZ(tz, now = new Date()) {
  const dt = DateTime.fromJSDate(now, { zone: tz });
  return dt.hour * 60 + dt.minute;
}

export function addDaysISO(dateStr, days, tz) {
  return DateTime.fromISO(dateStr, { zone: tz }).plus({ days }).toISODate();
}

/**
 * Server-authoritative available-slot computation.
 * Pure function: all data is passed in, so it is fully unit-testable.
 *
 * @param {object} p
 * @param {string} p.dateStr        "YYYY-MM-DD"
 * @param {Array}  p.weeklyRules    [{ dayOfWeek, startTime, endTime }]
 * @param {string[]} p.blackouts    ["YYYY-MM-DD"]
 * @param {Array}  p.bookings       [{ date, startTime, status }]
 * @param {object} p.settings        { slotMinutes, minNoticeMin, timezone }
 * @param {Date}   [p.now]
 * @returns {string[]} sorted "HH:mm" slots
 */
export function computeAvailableSlots({ dateStr, weeklyRules, blackouts, bookings, settings, now = new Date() }) {
  if (!dateStr) return [];
  const tz = settings.timezone || 'Asia/Kuwait';
  const slotMinutes = settings.slotMinutes || 45;

  if ((blackouts || []).includes(dateStr)) return [];

  const dow = dayOfWeek(dateStr, tz);
  const ranges = (weeklyRules || [])
    .filter((r) => r.dayOfWeek === dow)
    .map((r) => [r.startTime, r.endTime]);
  if (ranges.length === 0) return [];

  const bookedRanges = (bookings || [])
    .filter((b) => b.date === dateStr && b.status !== 'cancelled')
    .map((b) => [toMinutes(b.startTime), toMinutes(b.startTime) + slotMinutes]);

  const isToday = dateStr === todayInTZ(tz, now);
  const minEarliestMinutes = isToday
    ? nowMinutesInTZ(tz, now) + (settings.minNoticeMin || 0)
    : -1;

  const validSlots = new Set();

  for (const range of ranges) {
    const rangeStart = toMinutes(range[0]);
    const rangeEnd = toMinutes(range[1]);

    for (let t = rangeStart; t + slotMinutes <= rangeEnd; t += slotMinutes) {
      if (t < minEarliestMinutes) continue;

      const slotStart = t;
      const slotEnd = t + slotMinutes;
      const hasOverlap = bookedRanges.some(([bStart, bEnd]) => slotStart < bEnd && bStart < slotEnd);

      if (!hasOverlap) validSlots.add(fromMinutes(t));
    }
  }

  return Array.from(validSlots).sort();
}
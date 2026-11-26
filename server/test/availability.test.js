import { describe, it, expect } from 'vitest';
import { computeAvailableSlots, toMinutes, fromMinutes, dayOfWeek } from '../src/lib/availability.js';

const TZ = 'Asia/Kuwait';

function baseCtx(overrides = {}) {
  return {
    weeklyRules: [
      { dayOfWeek: 0, startTime: '09:00', endTime: '13:00' }, // Sunday
    ],
    blackouts: [],
    bookings: [],
    settings: { slotMinutes: 60, minNoticeMin: 0, timezone: TZ },
    now: new Date('2026-11-26T12:00:00Z'), // fixed "now"
    ...overrides,
  };
}

describe('toMinutes / fromMinutes', () => {
  it('converts round-trip', () => {
    expect(toMinutes('09:30')).toBe(570);
    expect(fromMinutes(570)).toBe('09:30');
    expect(fromMinutes(0)).toBe('00:00');
  });
});

describe('computeAvailableSlots', () => {
  it('returns empty for a blackout date', () => {
    // 2026-11-29 is a Sunday
    const slots = computeAvailableSlots({ dateStr: '2026-11-29', ...baseCtx({ blackouts: ['2026-11-29'] }) });
    expect(slots).toEqual([]);
  });

  it('returns empty when weekday has no rules', () => {
    // 2026-11-30 is a Monday (no rules)
    const slots = computeAvailableSlots({ dateStr: '2026-11-30', ...baseCtx() });
    expect(slots).toEqual([]);
  });

  it('generates sequential slots for an open day', () => {
    // 2026-11-29 Sunday, 09:00-13:00, 60-min slots
    const slots = computeAvailableSlots({ dateStr: '2026-11-29', ...baseCtx() });
    expect(slots).toEqual(['09:00', '10:00', '11:00', '12:00']);
  });

  it('excludes slots overlapping an existing booking', () => {
    const slots = computeAvailableSlots({
      dateStr: '2026-11-29',
      ...baseCtx({ bookings: [{ date: '2026-11-29', startTime: '10:00', status: 'confirmed' }] }),
    });
    expect(slots).toEqual(['09:00', '11:00', '12:00']);
  });

  it('ignores cancelled bookings for overlap', () => {
    const slots = computeAvailableSlots({
      dateStr: '2026-11-29',
      ...baseCtx({ bookings: [{ date: '2026-11-29', startTime: '10:00', status: 'cancelled' }] }),
    });
    expect(slots).toEqual(['09:00', '10:00', '11:00', '12:00']);
  });

  it('applies min-notice for today only', () => {
    // now = 12:00Z = 15:00 Kuwait; minNotice 120 -> earliest 17:00 Kuwait
    // Use a date that is "today" in Kuwait: 2026-11-26
    const slots = computeAvailableSlots({
      dateStr: '2026-11-26',
      ...baseCtx({
        weeklyRules: [{ dayOfWeek: 4, startTime: '09:00', endTime: '18:00' }], // Thursday
        settings: { slotMinutes: 60, minNoticeMin: 120, timezone: TZ },
      }),
    });
    // Kuwait now is 15:00, +120m = 17:00 -> only 17:00 slot remains within 09-18
    expect(slots).toEqual(['17:00']);
  });

  it('respects slot duration boundaries (no partial overflow)', () => {
    // 09:00-10:30 with 60-min slots -> only 09:00 (10:00 would end 11:00 > 10:30)
    const slots = computeAvailableSlots({
      dateStr: '2026-11-29',
      ...baseCtx({
        weeklyRules: [{ dayOfWeek: 0, startTime: '09:00', endTime: '10:30' }],
        settings: { slotMinutes: 60, minNoticeMin: 0, timezone: TZ },
      }),
    });
    expect(slots).toEqual(['09:00']);
  });
});

describe('dayOfWeek', () => {
  it('maps Sunday to 0', () => {
    expect(dayOfWeek('2026-11-29', TZ)).toBe(0);
  });
  it('maps Thursday to 4', () => {
    expect(dayOfWeek('2026-11-26', TZ)).toBe(4);
  });
});
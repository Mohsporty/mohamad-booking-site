import { bookingRepo } from '../repositories/booking.repo.js';
import { settingRepo } from '../repositories/setting.repo.js';
import { scheduleRepo } from '../repositories/schedule.repo.js';
import { blackoutRepo } from '../repositories/blackout.repo.js';
import { prisma } from '../lib/prisma.js';
import { config } from '../config.js';
import { notifyBooking } from './notification.service.js';
import { notFound } from '../utils/errors.js';

const todayISO = () => new Date().toISOString().slice(0, 10);

export function defaultSettings() {
  return {
    slotMinutes: 45,
    windowDays: 28,
    minNoticeMin: 120,
    autoConfirm: true,
    timezone: config.timezone,
    adminEmail: null,
    adminPhone: null,
    clientNotifications: true,
  };
}

/* ------------------------------ Bookings ------------------------------ */

function matchesFilters(b, { search, status, time }) {
  const matchSearch =
    !search ||
    b.name.toLowerCase().includes(search) ||
    b.topic.toLowerCase().includes(search) ||
    b.contact.toLowerCase().includes(search);
  const matchStatus = status === 'all' || b.status === status;
  const today = todayISO();
  const matchTime =
    time === 'all'
      ? true
      : time === 'upcoming'
      ? b.date >= today && b.status !== 'cancelled'
      : b.date < today || b.status === 'cancelled';
  return matchSearch && matchStatus && matchTime;
}

export async function listBookings(filters) {
  const all = await bookingRepo.findAll();
  return { bookings: all.filter((b) => matchesFilters(b, filters)) };
}

export async function updateBookingStatus(id, status) {
  const existing = await bookingRepo.findById(id);
  if (!existing) throw notFound('الحجز غير موجود');

  const booking = await bookingRepo.updateStatus(id, status);

  if (existing.status !== status) {
    const settings = (await settingRepo.get()) || {};
    const type = status === 'cancelled' ? 'cancelled' : 'confirmed';
    notifyBooking({ booking, settings, type }).catch((e) => console.error('notifyBooking failed:', e));
  }
  return { booking };
}

export async function deleteBooking(id) {
  const existing = await bookingRepo.findById(id);
  if (!existing) throw notFound('الحجز غير موجود');
  await bookingRepo.remove(id);
  return { ok: true };
}

/* ------------------------------ Settings ------------------------------ */

export async function getSettings() {
  return { settings: (await settingRepo.get()) || defaultSettings() };
}

export function updateSettings(data) {
  return settingRepo.upsert(data).then((settings) => ({ settings }));
}

/* ------------------------------ Schedule ------------------------------ */

export async function getSchedule() {
  return { rules: await scheduleRepo.findAll() };
}

export async function updateSchedule(rules) {
  await scheduleRepo.replaceAll(rules);
  return { ok: true, count: rules.length };
}

/* ------------------------------ Blackouts ------------------------------ */

export async function getBlackouts() {
  return { dates: await blackoutRepo.findDates() };
}

export async function updateBlackouts(dates) {
  const unique = Array.from(new Set(dates)).sort();
  await blackoutRepo.replaceAll(unique);
  return { ok: true, dates: unique };
}

/* ------------------------------ Import / Export ------------------------------ */

function rulesToAvailability(rules) {
  const availability = {};
  for (const r of rules) {
    if (!availability[r.dayOfWeek]) availability[r.dayOfWeek] = { on: true, ranges: [] };
    availability[r.dayOfWeek].ranges.push([r.startTime, r.endTime]);
  }
  return availability;
}

export async function exportData() {
  const [settings, rules, blackouts, bookings] = await Promise.all([
    settingRepo.get(),
    scheduleRepo.findAll(),
    blackoutRepo.findDates(),
    bookingRepo.findAll(),
  ]);

  return {
    version: 2,
    exportedAt: new Date().toISOString(),
    settings: settings
      ? {
          slotMinutes: settings.slotMinutes,
          windowDays: settings.windowDays,
          minNoticeMin: settings.minNoticeMin,
          autoConfirm: settings.autoConfirm,
          timezone: settings.timezone,
          adminEmail: settings.adminEmail,
          adminPhone: settings.adminPhone,
          clientNotifications: settings.clientNotifications,
        }
      : defaultSettings(),
    availability: rulesToAvailability(rules),
    blackouts,
    bookings: bookings.map((b) => ({
      id: b.id,
      date: b.date,
      time: b.startTime,
      name: b.name,
      contact: b.contact,
      topic: b.topic,
      notes: b.notes,
      status: b.status,
      createdAt: b.createdAt,
    })),
  };
}

function normalizeImportedSettings(settings) {
  return {
    slotMinutes: Number(settings.slotMinutes) || 45,
    windowDays: Number(settings.windowDays) || 28,
    minNoticeMin: Number(settings.minNoticeMin) || 0,
    autoConfirm: settings.autoConfirm !== false,
    timezone: settings.timezone || config.timezone,
    adminEmail: settings.adminEmail || null,
    adminPhone: settings.adminPhone || null,
    clientNotifications: settings.clientNotifications !== false,
  };
}

function extractRules(availability) {
  const rules = [];
  for (const [day, cfg] of Object.entries(availability || {})) {
    if (cfg && cfg.on && Array.isArray(cfg.ranges)) {
      for (const [st, en] of cfg.ranges) rules.push({ dayOfWeek: Number(day), startTime: st, endTime: en });
    }
  }
  return rules;
}

function normalizeBookings(bookings) {
  return (bookings || [])
    .filter((b) => b && b.date && (b.time || b.startTime))
    .map((b) => ({
      date: b.date,
      startTime: b.time || b.startTime,
      name: String(b.name || ''),
      contact: String(b.contact || ''),
      topic: String(b.topic || ''),
      notes: b.notes || null,
      status: ['confirmed', 'pending', 'cancelled'].includes(b.status) ? b.status : 'confirmed',
    }))
    .filter((b) => b.name && b.contact && b.topic);
}

export async function importData({ settings, availability = {}, blackouts = [], bookings = [] }) {
  const rules = extractRules(availability);
  const cleanBookings = normalizeBookings(bookings);
  const cleanBlackouts = Array.from(new Set(blackouts));

  await prisma.$transaction(async (tx) => {
    if (settings) {
      const s = normalizeImportedSettings(settings);
      await tx.setting.upsert({
        where: { id: 'singleton' },
        update: s,
        create: { id: 'singleton', ...s },
      });
    }

    await tx.weeklyRule.deleteMany();
    if (rules.length) await tx.weeklyRule.createMany({ data: rules });

    await tx.blackout.deleteMany();
    if (cleanBlackouts.length) {
      await tx.blackout.createMany({ data: cleanBlackouts.map((date) => ({ date })) });
    }

    await tx.booking.deleteMany();
    if (cleanBookings.length) await tx.booking.createMany({ data: cleanBookings });
  });

  return { ok: true };
}
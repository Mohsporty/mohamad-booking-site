import { statusSchema, settingsSchema, scheduleSchema, blackoutsSchema, importSchema } from '../validators/schemas.js';
import { parse } from '../utils/validate.js';
import * as adminService from '../services/admin.service.js';

export async function listBookingsHandler(req, res) {
  const filters = {
    search: (req.query.search || '').toString().trim().toLowerCase(),
    status: (req.query.status || 'all').toString(),
    time: (req.query.time || 'upcoming').toString(),
  };
  res.json(await adminService.listBookings(filters));
}

export async function updateStatusHandler(req, res) {
  const { status } = parse(statusSchema, req.body, 'حالة غير صالحة');
  res.json(await adminService.updateBookingStatus(req.params.id, status));
}

export async function deleteBookingHandler(req, res) {
  res.json(await adminService.deleteBooking(req.params.id));
}

export async function getSettingsHandler(_req, res) {
  res.json(await adminService.getSettings());
}

export async function updateSettingsHandler(req, res) {
  const data = parse(settingsSchema, req.body, 'إعدادات غير صالحة');
  res.json(await adminService.updateSettings(data));
}

export async function getScheduleHandler(_req, res) {
  res.json(await adminService.getSchedule());
}

export async function updateScheduleHandler(req, res) {
  const { rules } = parse(scheduleSchema, req.body, 'جدول غير صالح');
  res.json(await adminService.updateSchedule(rules));
}

export async function getBlackoutsHandler(_req, res) {
  res.json(await adminService.getBlackouts());
}

export async function updateBlackoutsHandler(req, res) {
  const { dates } = parse(blackoutsSchema, req.body, 'تواريخ غير صالحة');
  res.json(await adminService.updateBlackouts(dates));
}

export async function exportHandler(_req, res) {
  res.json(await adminService.exportData());
}

export async function importHandler(req, res) {
  const data = parse(importSchema, req.body, 'ملف غير صالح');
  res.json(await adminService.importData(data));
}
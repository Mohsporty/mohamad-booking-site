import { dateQuerySchema, rangeQuerySchema } from '../validators/schemas.js';
import { parse } from '../utils/validate.js';
import * as availabilityService from '../services/availability.service.js';

export async function getConfigHandler(_req, res) {
  res.json(await availabilityService.getConfig());
}

export async function getTodayHandler(_req, res) {
  res.json(availabilityService.getToday());
}

export async function getSlotsHandler(req, res) {
  const { date } = parse(dateQuerySchema, req.query, 'تاريخ غير صالح');
  res.json(await availabilityService.getSlots(date));
}

export async function getRangeHandler(req, res) {
  const { from, to } = parse(rangeQuerySchema, req.query, 'مدى زمني غير صالح');
  res.json(await availabilityService.getRange(from, to));
}
import { createBookingSchema } from '../validators/schemas.js';
import { parse } from '../utils/validate.js';
import { createBooking } from '../services/booking.service.js';

export async function createBookingHandler(req, res) {
  const payload = parse(createBookingSchema, req.body, 'بيانات الحجز غير صالحة');
  const booking = await createBooking(payload);
  res.status(201).json({ booking });
}
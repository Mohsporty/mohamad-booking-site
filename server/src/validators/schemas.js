import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
export const timeSchema = z.string().regex(/^\d{2}:\d{2}$/);

export const dateQuerySchema = z.object({ date: dateSchema });

export const rangeQuerySchema = z.object({
  from: dateSchema,
  to: dateSchema,
});

export const createBookingSchema = z.object({
  date: dateSchema,
  startTime: timeSchema,
  name: z.string().trim().min(1).max(120),
  contact: z.string().trim().min(1).max(160),
  topic: z.string().trim().min(1).max(300),
  notes: z.string().trim().max(2000).optional().default(''),
});

export const statusSchema = z.object({ status: z.enum(['confirmed', 'pending', 'cancelled']) });

export const settingsSchema = z.object({
  slotMinutes: z.number().int().min(15).max(180),
  windowDays: z.number().int().min(1).max(120),
  minNoticeMin: z.number().int().min(0).max(4320),
  autoConfirm: z.boolean(),
  timezone: z.string().min(1),
  adminEmail: z.string().email().optional().or(z.literal('')),
  adminPhone: z.string().optional().or(z.literal('')),
  clientNotifications: z.boolean(),
});

export const scheduleSchema = z.object({
  rules: z.array(
    z.object({
      dayOfWeek: z.number().int().min(0).max(6),
      startTime: timeSchema,
      endTime: timeSchema,
    })
  ),
});

export const blackoutsSchema = z.object({ dates: z.array(dateSchema) });

export const importSchema = z.object({
  settings: z.any().optional(),
  availability: z.record(z.any()).optional(),
  blackouts: z.array(z.string()).optional(),
  bookings: z.array(z.any()).optional(),
});
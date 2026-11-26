import { badRequest } from './errors.js';

// Validates data against a zod schema, throwing a 400 ApiError on failure.
export function parse(schema, data, message = 'بيانات غير صالحة') {
  const result = schema.safeParse(data);
  if (!result.success) throw badRequest(message, result.error.flatten());
  return result.data;
}
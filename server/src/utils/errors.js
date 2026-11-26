// Central error type + helpers so every layer speaks the same language.

export class ApiError extends Error {
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export const badRequest = (message, details) => new ApiError(400, message, 'BAD_REQUEST', details);
export const unauthorized = (message = 'مطلوب تسجيل الدخول') => new ApiError(401, message, 'UNAUTHORIZED');
export const notFound = (message = 'غير موجود') => new ApiError(404, message, 'NOT_FOUND');
export const conflict = (message, code = 'CONFLICT') => new ApiError(409, message, code);

// Wraps an async route handler so thrown errors reach the error middleware.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
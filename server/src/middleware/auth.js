import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function signToken(admin) {
  return jwt.sign({ sub: admin.id, email: admin.email }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
}

export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'مطلوب تسجيل الدخول' });

  try {
    req.admin = jwt.verify(token, config.jwt.secret);
    return next();
  } catch {
    return res.status(401).json({ error: 'رمز دخول غير صالح أو منتهي الصلاحية' });
  }
}
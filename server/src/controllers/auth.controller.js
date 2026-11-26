import { loginSchema } from '../validators/schemas.js';
import { parse } from '../utils/validate.js';
import { login } from '../services/auth.service.js';

export async function loginHandler(req, res) {
  const { email, password } = parse(loginSchema, req.body, 'بيانات الدخول غير صالحة');
  const result = await login(email, password);
  res.json(result);
}
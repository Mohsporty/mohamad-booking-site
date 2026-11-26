import bcrypt from 'bcryptjs';
import { adminRepo } from '../repositories/admin.repo.js';
import { signToken } from '../middleware/auth.js';
import { unauthorized } from '../utils/errors.js';

export async function login(email, password) {
  const admin = await adminRepo.findByEmail(email.toLowerCase());
  const valid = admin && (await bcrypt.compare(password, admin.passwordHash));
  if (!valid) throw unauthorized('البريد الإلكتروني أو كلمة المرور غير صحيحة');

  return { token: signToken(admin), admin: { id: admin.id, email: admin.email } };
}
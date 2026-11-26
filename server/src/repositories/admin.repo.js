import { prisma } from '../lib/prisma.js';

export const adminRepo = {
  findByEmail: (email) => prisma.admin.findUnique({ where: { email } }),
};
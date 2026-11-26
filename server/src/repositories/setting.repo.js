import { prisma } from '../lib/prisma.js';

export const settingRepo = {
  get: () => prisma.setting.findUnique({ where: { id: 'singleton' } }),

  upsert: (data) =>
    prisma.setting.upsert({
      where: { id: 'singleton' },
      update: data,
      create: { id: 'singleton', ...data },
    }),
};
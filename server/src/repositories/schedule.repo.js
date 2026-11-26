import { prisma } from '../lib/prisma.js';

export const scheduleRepo = {
  findAll: () => prisma.weeklyRule.findMany({ orderBy: [{ dayOfWeek: 'asc' }] }),

  replaceAll: (rules) =>
    prisma.$transaction([
      prisma.weeklyRule.deleteMany(),
      prisma.weeklyRule.createMany({ data: rules }),
    ]),
};
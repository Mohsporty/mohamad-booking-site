import { prisma } from '../lib/prisma.js';

export const blackoutRepo = {
  findDates: async () => {
    const rows = await prisma.blackout.findMany({ orderBy: { date: 'asc' } });
    return rows.map((r) => r.date);
  },

  replaceAll: (dates) =>
    prisma.$transaction([
      prisma.blackout.deleteMany(),
      ...(dates.length
        ? [prisma.blackout.createMany({ data: dates.map((date) => ({ date })) })]
        : []),
    ]),
};
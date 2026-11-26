import { prisma } from '../lib/prisma.js';

export const bookingRepo = {
  findAll: () => prisma.booking.findMany({ orderBy: { createdAt: 'desc' } }),

  findById: (id) => prisma.booking.findUnique({ where: { id } }),

  create: (data) => prisma.booking.create({ data }),

  updateStatus: (id, status) =>
    prisma.booking.update({ where: { id }, data: { status } }),

  remove: (id) => prisma.booking.delete({ where: { id } }),

  // Minimal projection used by the availability engine
  findAvailabilitySlots: () =>
    prisma.booking.findMany({ select: { date: true, startTime: true, status: true } }),

  deleteAll: () => prisma.booking.deleteMany(),

  createMany: (data) => prisma.booking.createMany({ data }),
};
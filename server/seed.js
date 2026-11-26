import bcrypt from 'bcryptjs';
import { prisma } from './src/lib/prisma.js';

const DEFAULT_WEEKLY_RULES = [
  { dayOfWeek: 0, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 0, startTime: '14:30', endTime: '17:00' },
  { dayOfWeek: 1, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 1, startTime: '14:30', endTime: '17:00' },
  { dayOfWeek: 2, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 2, startTime: '14:30', endTime: '17:00' },
  { dayOfWeek: 3, startTime: '09:00', endTime: '13:00' },
  { dayOfWeek: 3, startTime: '14:30', endTime: '17:00' },
  { dayOfWeek: 4, startTime: '09:00', endTime: '14:00' },
];

async function main() {
  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'change-me-strong-password';

  const passwordHash = await bcrypt.hash(password, 12);
  await prisma.admin.upsert({
    where: { email },
    update: { passwordHash },
    create: { email, passwordHash },
  });

  await prisma.setting.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      slotMinutes: 45,
      windowDays: 28,
      minNoticeMin: 120,
      autoConfirm: true,
      timezone: process.env.TIMEZONE || 'Asia/Kuwait',
    },
  });

  const ruleCount = await prisma.weeklyRule.count();
  if (ruleCount === 0) {
    await prisma.weeklyRule.createMany({ data: DEFAULT_WEEKLY_RULES });
  }

  console.log(`Seeded admin: ${email}`);
  console.log('Default settings + weekly schedule ensured.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
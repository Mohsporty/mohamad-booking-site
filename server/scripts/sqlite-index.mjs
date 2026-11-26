// Adds the partial unique index (double-booking guard) to the local SQLite DB.
// Run: LOCAL_DB=sqlite node scripts/sqlite-index.mjs
import { prisma } from '../src/lib/prisma.js';

await prisma.$executeRawUnsafe(
  "CREATE UNIQUE INDEX IF NOT EXISTS Booking_active_slot_unique ON Booking(date, startTime) WHERE status <> 'cancelled'"
);
console.log('SQLite partial unique index ensured.');
await prisma.$disconnect();
import { PrismaClient as PgClient } from '@prisma/client';

// Choose the client implementation based on LOCAL_DB:
// - default / postgres: generated @prisma/client (PostgreSQL)
// - sqlite: locally generated client for testing without a Postgres server
let PrismaClientImpl = PgClient;

if (process.env.LOCAL_DB === 'sqlite') {
  const mod = await import('../generated/local-client/index.js');
  PrismaClientImpl = mod.PrismaClient || (mod.default && mod.default.PrismaClient) || mod.default;
}

export const prisma = new PrismaClientImpl();
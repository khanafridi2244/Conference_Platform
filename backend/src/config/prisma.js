import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis;

export const prisma = globalForPrisma.prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error']
});

// Cache PrismaClient across warm serverless invocations (Vercel) and dev reloads
globalForPrisma.prisma = prisma;

export default prisma;

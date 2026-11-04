import { PrismaClient } from '@prisma/client';
import path from 'path';
import fs from 'fs';

// Setup database URL with Vercel serverless /tmp fallback if using SQLite, or Supabase PostgreSQL
function getDatabaseUrl(): string {
  const env = process.env;
  // Accept Vercel/Supabase integration variables with any custom prefix (e.g. STORAGE_POSTGRES_PRISMA_URL)
  const find = (suffix: string) =>
    env[suffix] || Object.entries(env).find(([k, v]) => k.endsWith(suffix) && v)?.[1];
  const postgresUrl =
    find('POSTGRES_PRISMA_URL') ||
    find('POSTGRES_URL') ||
    env.SUPABASE_DATABASE_URL ||
    env.DATABASE_URL ||
    Object.entries(env).find(([k, v]) => k.endsWith('_URL') && /^postgres(ql)?:\/\//.test(v || ''))?.[1];

  if (postgresUrl && (postgresUrl.startsWith('postgresql://') || postgresUrl.startsWith('postgres://'))) {
    return postgresUrl;
  }

  if (env.DATABASE_URL) {
    return env.DATABASE_URL;
  }

  // If in Vercel environment and using SQLite, copy template DB to /tmp
  if (process.env.VERCEL) {
    const tmpDbPath = path.join('/tmp', 'cadence.db');
    if (!fs.existsSync(tmpDbPath)) {
      const candidates = [
        path.join(process.cwd(), 'prisma', 'cadence.db'),
        path.join(process.cwd(), 'cadence.db'),
      ];
      for (const p of candidates) {
        if (fs.existsSync(p)) {
          try {
            fs.copyFileSync(p, tmpDbPath);
            break;
          } catch (e) {}
        }
      }
    }
    return `file:${tmpDbPath}`;
  }

  return 'file:./cadence.db';
}

const activeDbUrl = getDatabaseUrl();
if (!process.env.DATABASE_URL) {
  process.env.DATABASE_URL = activeDbUrl;
}

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    datasources: {
      db: {
        url: activeDbUrl,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['warn', 'error'] : ['error'],
  });

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma;

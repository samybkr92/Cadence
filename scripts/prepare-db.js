// scripts/prepare-db.js
// Automatically adapts Prisma schema and environment between SQLite (local) and PostgreSQL / Supabase
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

function resolveDatabaseConfig() {
  const env = process.env;

  // Supabase on Vercel typically populates POSTGRES_PRISMA_URL or POSTGRES_URL
  const postgresUrl =
    env.POSTGRES_PRISMA_URL ||
    env.POSTGRES_URL ||
    env.SUPABASE_DATABASE_URL ||
    env.DATABASE_URL;

  const isPostgres =
    typeof postgresUrl === 'string' &&
    (postgresUrl.startsWith('postgresql://') || postgresUrl.startsWith('postgres://'));

  const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
  if (!fs.existsSync(schemaPath)) {
    console.warn('[cadence-db] prisma/schema.prisma not found at', schemaPath);
    return;
  }

  let schemaContent = fs.readFileSync(schemaPath, 'utf8');

  if (isPostgres) {
    // Ensure DATABASE_URL is set for Prisma CLI and runtime
    if (!process.env.DATABASE_URL) {
      process.env.DATABASE_URL = postgresUrl;
    }

    // Switch provider to postgresql if currently sqlite
    if (schemaContent.includes('provider = "sqlite"')) {
      schemaContent = schemaContent.replace('provider = "sqlite"', 'provider = "postgresql"');
      fs.writeFileSync(schemaPath, schemaContent, 'utf8');
      console.log('[cadence-db] Switched Prisma provider to PostgreSQL (Supabase mode)');
    }

    // Automatically synchronize schema tables with Supabase PostgreSQL on build
    const directUrl = env.POSTGRES_URL_NON_POOLING || postgresUrl;
    try {
      console.log('[cadence-db] Synchronizing schema tables with Supabase PostgreSQL...');
      execSync('npx prisma db push --skip-generate', {
        env: { ...process.env, DATABASE_URL: directUrl },
        stdio: 'inherit',
      });
      console.log('[cadence-db] Supabase database tables synchronized successfully.');
    } catch (err) {
      console.warn('[cadence-db] Note on schema sync:', err.message);
    }
  } else {
    // Local development or SQLite mode
    if (schemaContent.includes('provider = "postgresql"')) {
      schemaContent = schemaContent.replace('provider = "postgresql"', 'provider = "sqlite"');
      fs.writeFileSync(schemaPath, schemaContent, 'utf8');
      console.log('[cadence-db] Switched Prisma provider to SQLite (local mode)');
    }

    // Ensure fallback SQLite URL
    if (!process.env.DATABASE_URL) {
      if (process.env.VERCEL) {
        process.env.DATABASE_URL = 'file:/tmp/cadence.db';
      } else {
        process.env.DATABASE_URL = 'file:./cadence.db';
      }
    }

    // Create the local SQLite database (and apply schema changes) if needed
    try {
      execSync('npx prisma db push --skip-generate', { env: process.env, stdio: 'inherit' });
    } catch (err) {
      console.warn('[cadence-db] Could not prepare SQLite database:', err.message);
    }
  }
}

resolveDatabaseConfig();


import { config as loadEnv } from 'dotenv';
import { defineConfig, env } from 'prisma/config';

loadEnv({ path: '.env' });

// During Prisma client generation, DATABASE_URL is not required
// It's only needed for migrations and runtime queries
// Use a dummy URL during generation if not available
let databaseUrl: string;
// Check process.env first (may be set by Vercel or other platforms)
if (process.env.DATABASE_URL) {
  databaseUrl = process.env.DATABASE_URL;
} else {
  try {
    databaseUrl = env('DATABASE_URL');
  } catch (error) {
    // If DATABASE_URL is not available (e.g., during build on Vercel),
    // use a dummy URL since it's only needed for client generation
    databaseUrl = 'postgresql://dummy:dummy@localhost:5432/dummy';
  }
}

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations'
  },
  engine: 'classic',
  datasource: {
    url: databaseUrl,
  },
});
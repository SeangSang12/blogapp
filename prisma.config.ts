import { config as loadEnv } from 'dotenv';
import { defineConfig } from 'prisma/config';

// Load .env file if it exists (won't fail if it doesn't exist)
try {
  loadEnv({ path: '.env' });
} catch (error) {
  // Ignore if .env file doesn't exist
}

// During Prisma client generation, DATABASE_URL is not required
// It's only needed for migrations and runtime queries
// Use a dummy URL during generation if not available
// Always check process.env directly to avoid issues with prisma/config env() helper
const databaseUrl: string = 
  process.env.DATABASE_URL || 
  'postgresql://dummy:dummy@localhost:5432/dummy';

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
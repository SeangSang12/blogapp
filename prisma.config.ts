import { defineConfig } from 'prisma/config';

// Load .env file if it exists (won't fail if it doesn't exist)
// Only load dotenv if available (may not be in standalone builds)
// Use dynamic require to handle missing module gracefully
let loadEnv: ((options: { path: string }) => void) | null = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  const dotenv = require('dotenv');
  loadEnv = dotenv.config;
} catch {
  // dotenv not available, skip loading .env file
}
if (loadEnv) {
  try {
    loadEnv({ path: '.env' });
  } catch {
    // Ignore if .env file doesn't exist
  }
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
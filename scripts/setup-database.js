/**
 * Database Setup Script
 * Creates database schema directly using Prisma introspection
 * This bypasses the prisma.config.ts issue in Docker containers
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('❌ DATABASE_URL environment variable is required');
  process.exit(1);
}

console.log('🔨 Setting up database schema...\n');

try {
  // Use prisma db push which doesn't require migrations
  // and works directly with the schema file
  const schemaPath = path.join(__dirname, '..', 'prisma', 'schema.prisma');
  
  console.log('📋 Pushing schema to database...');
  
  execSync(
    `npx prisma db push --schema="${schemaPath}" --skip-generate --accept-data-loss`,
    {
      stdio: 'inherit',
      env: {
        ...process.env,
        DATABASE_URL: databaseUrl,
        // Skip config file loading
        PRISMA_SKIP_CONFIG: '1'
      }
    }
  );
  
  console.log('\n✅ Database schema created successfully!');
} catch (error) {
  console.error('\n❌ Failed to setup database:', error.message);
  process.exit(1);
}


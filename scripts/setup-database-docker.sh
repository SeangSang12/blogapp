#!/bin/sh
# Database Setup Script for Docker
# This script sets up the database schema when running in Docker containers

set -e

echo "🔨 Setting up database schema..."

# Check if DATABASE_URL is set
if [ -z "$DATABASE_URL" ]; then
    echo "❌ DATABASE_URL environment variable is required"
    exit 1
fi

# Extract database connection details
DB_HOST=$(echo $DATABASE_URL | sed -n 's/.*@\([^:]*\):.*/\1/p')
DB_USER=$(echo $DATABASE_URL | sed -n 's/.*:\/\/\([^:]*\):.*/\1/p')
DB_PASS=$(echo $DATABASE_URL | sed -n 's/.*:\/\/[^:]*:\([^@]*\)@.*/\1/p')
DB_NAME=$(echo $DATABASE_URL | sed -n 's/.*\/\([^?]*\).*/\1/p')

# Check if tables already exist
TABLE_COUNT=$(PGPASSWORD=$DB_PASS psql -h $DB_HOST -U $DB_USER -d $DB_NAME -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';" 2>/dev/null || echo "0")

if [ "$TABLE_COUNT" -gt "0" ]; then
    echo "✅ Database tables already exist ($TABLE_COUNT tables)"
    echo "Skipping schema creation..."
    exit 0
fi

echo "📋 Creating database schema from SQL file..."

# Run the SQL setup script
if [ -f "/app/setup-database.sql" ]; then
    PGPASSWORD=$DB_PASS psql -h $DB_HOST -U $DB_USER -d $DB_NAME -f /app/setup-database.sql
    echo "✅ Database schema created successfully!"
else
    echo "⚠️  setup-database.sql not found, trying Prisma db push..."
    # Fallback to Prisma db push (may not work if prisma/config is missing)
    npx prisma db push --schema=./prisma/schema.prisma --skip-generate --accept-data-loss || {
        echo "❌ Failed to setup database. Please run setup-database.sql manually."
        exit 1
    }
fi


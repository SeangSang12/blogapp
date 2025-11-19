# Database Setup Fix

## Problem

The application was showing this error:
```
Application error: a server-side exception has occurred
Error: The table `public.categories` does not exist in the current database.
```

**Root Cause:** The database tables were not created. The database was empty because:
1. No migrations existed in `prisma/migrations/`
2. Prisma migrations couldn't run in Docker due to missing `prisma/config` module in standalone build
3. The database schema was never initialized

## Solution Applied

1. **Created SQL setup script** (`setup-database.sql`)
   - Contains all table definitions from Prisma schema
   - Can be run directly without Prisma CLI

2. **Executed SQL script** to create all tables:
   ```bash
   Get-Content setup-database.sql | docker-compose exec -T postgres psql -U bloge_user -d bloge_db
   ```

3. **Result:** 19 tables created successfully ✅

## For Future Deployments

### Option 1: Manual Setup (Current)
Run the SQL script after starting containers:
```bash
docker-compose up -d
Get-Content setup-database.sql | docker-compose exec -T postgres psql -U bloge_user -d bloge_db
```

### Option 2: Auto-Setup (Recommended)
Uncomment the command in `docker-compose.yml`:
```yaml
command: sh -c "chmod +x /app/scripts/setup-database-docker.sh && /app/scripts/setup-database-docker.sh && node server.js"
```

This will automatically check and create tables on first run.

### Option 3: Create Migrations Locally
1. Create migrations locally:
   ```bash
   npx prisma migrate dev --name init
   ```

2. Copy migrations to container:
   ```bash
   docker cp prisma/migrations bloge-app:/app/prisma/
   ```

3. Run migrations:
   ```bash
   docker-compose exec app npx prisma migrate deploy
   ```

## Verification

Check if tables exist:
```bash
docker-compose exec postgres psql -U bloge_user -d bloge_db -c "\dt"
```

Should show 19 tables:
- roles
- users
- categories
- blogs
- tags
- blog_tag
- comments
- likes
- notifications
- media
- followers
- settings
- drafts
- permissions
- role_permission
- admin_sessions
- user_sessions
- admin_audit_logs
- admin_widgets

## Files Created

- `setup-database.sql` - SQL script to create all tables
- `scripts/setup-database-docker.sh` - Shell script for automatic setup
- Updated `Dockerfile` to include setup scripts
- Updated `docker-compose.yml` with optional auto-setup

## Status

✅ **Fixed** - Application is now working!
- Database tables created
- Application running on http://localhost:3000
- No more "table does not exist" errors


# Database Setup Guide

## Option 1: Using Docker (Recommended)

### Step 1: Start Docker Desktop
1. Open Docker Desktop application on your Windows machine
2. Wait until Docker Desktop is fully started (you'll see a green icon in the system tray)

### Step 2: Start PostgreSQL Container
Once Docker Desktop is running, execute:
```bash
docker-compose up -d
```

This will:
- Download PostgreSQL 16 image (if not already downloaded)
- Create a container named `blog-app-postgres`
- Start PostgreSQL on port 5432
- Create database `bloge_app` with user `postgres`

### Step 3: Run Prisma Migrations
```bash
npx prisma migrate dev
```

### Step 4: Generate Prisma Client
```bash
npx prisma generate
```

### Useful Commands:
- **Stop database**: `docker-compose down`
- **View logs**: `docker-compose logs postgres`
- **Restart database**: `docker-compose restart`

---

## Option 2: Using Cloud Database (No Docker Required)

### Using Supabase (Free Tier Available)
1. Go to https://supabase.com and sign up
2. Create a new project
3. Go to Settings → Database
4. Copy the connection string
5. Update `.env` file with the connection string:
   ```
   DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"
   ```
6. Run migrations: `npx prisma migrate dev`

### Using Neon (Free Tier Available)
1. Go to https://neon.tech and sign up
2. Create a new project
3. Copy the connection string from the dashboard
4. Update `.env` file with the connection string
5. Run migrations: `npx prisma migrate dev`

---

## Option 3: Install PostgreSQL Locally

1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Install with default settings
3. Remember the password you set for the `postgres` user
4. Update `.env` with your actual password
5. Run migrations: `npx prisma migrate dev`

---

## Current Database Configuration

Your `.env` file is configured for:
- **Host**: localhost:5432
- **Database**: bloge_app
- **User**: postgres
- **Password**: chhannacode

Make sure these match your actual database setup!



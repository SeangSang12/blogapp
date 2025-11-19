

## Demo 🖥 📱 
<img width="1884" height="948" alt="image" src="https://github.com/user-attachments/assets/b812d20b-5fe8-4d1f-bd04-883c853387d4" />
<img width="1889" height="952" alt="image" src="https://github.com/user-attachments/assets/0d3a9773-650c-4a80-88b5-b76226e38136" />
<img width="469" height="933" alt="image" src="https://github.com/user-attachments/assets/1f41de82-0d76-4063-8a62-7e4873cc5ca5" />
<img width="460" height="931" alt="image" src="https://github.com/user-attachments/assets/d428c3d2-36a4-4a2e-a8d1-eef151f3f995" />


## Getting Started

### Prerequisites

- Node.js 20+ (or 22+ recommended)
- PostgreSQL database
- npm, yarn, pnpm, or bun

### Environment Setup

1. **Create a `.env` file** in the root directory:

```bash
# Database Configuration (Required)
DATABASE_URL=postgresql://user:password@localhost:5432/bloge_db

# Application Configuration
NODE_ENV=development
NEXT_TELEMETRY_DISABLED=1

# Optional: Public URL for social sharing
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

2. **Set up your PostgreSQL database**:
   - Create a database named `bloge_db` (or your preferred name)
   - Update `DATABASE_URL` in `.env` with your database credentials

3. **Install dependencies**:

```bash
npm install
```

4. **Generate Prisma Client**:

```bash
npm run prisma:generate
```

5. **Run database migrations** (if you have migrations):

```bash
npx prisma migrate deploy
```

### Development

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

The page auto-updates as you edit files.

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint
- `npm run prisma:generate` - Generate Prisma client
- `npm run docker:up` - Start Docker containers
- `npm run docker:down` - Stop Docker containers
- `npm run docker:build` - Build and start Docker containers
- `npm run docker:logs` - View Docker logs
- `npm run docker:migrate` - Run database migrations in Docker
- `npm run docker:studio` - Open Prisma Studio in Docker

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deployment

### Option 1: Docker Deployment (Recommended)

The project includes a complete Docker setup for easy deployment.

#### Quick Start with Docker

1. **Build and start containers**:

```bash
docker-compose up -d --build
```

2. **Run database migrations** (first time only):

```bash
docker-compose exec app npx prisma migrate deploy
```

3. **Access the application**:
   - Application: http://localhost:3000
   - Database: localhost:5432

#### Docker Commands

```bash
# Start services
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild after code changes
docker-compose up -d --build

# Run migrations
docker-compose exec app npx prisma migrate deploy

# Open Prisma Studio
docker-compose exec app npx prisma studio
```

#### Environment Variables for Docker

The `docker-compose.yml` file includes default environment variables. To customize:

1. Create a `.env` file or modify `docker-compose.yml`
2. Update the `DATABASE_URL` and other variables as needed

**Default Docker Environment:**
- `DATABASE_URL=postgresql://bloge_user:bloge_password@postgres:5432/bloge_db`
- `NODE_ENV=production`
- `NEXT_TELEMETRY_DISABLED=1`

**⚠️ Important:** Change default passwords before production deployment!

For detailed Docker documentation, see [README.docker.md](./README.docker.md) and [DEPLOYMENT.md](./DEPLOYMENT.md).

### Option 2: Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

### Step-by-Step Deployment Guide

#### Prerequisites
1. A GitHub, GitLab, or Bitbucket account (or deploy via CLI)
2. A PostgreSQL database (you can use [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres), [Supabase](https://supabase.com), [Neon](https://neon.tech), or any PostgreSQL provider)

#### Method 1: Deploy via Vercel Dashboard (Recommended)

1. **Push your code to a Git repository**
   ```bash
   git add .
   git commit -m "Prepare for deployment"
   git push origin main
   ```

2. **Import your project to Vercel**
   - Go to [vercel.com](https://vercel.com) and sign in
   - Click "Add New" → "Project"
   - Import your Git repository
   - Vercel will auto-detect Next.js settings

3. **Configure Environment Variables**
   In the Vercel project settings, add these environment variables:
   
   **Required:**
   - `DATABASE_URL` - Your PostgreSQL connection string
     ```
     postgresql://user:password@host:port/database?sslmode=require
     ```
   
   **Optional:**
   - `NEXT_PUBLIC_APP_URL` - Your app's public URL (defaults to `https://bloge.app`)
     ```
     https://your-app.vercel.app
     ```

4. **Configure Build Settings**
   Vercel should auto-detect these, but verify:
   - **Framework Preset:** Next.js
   - **Build Command:** `npm run build` (runs `prisma:generate && next build` automatically)
   - **Output Directory:** `.next` (default)
   - **Install Command:** `npm install` (default)
   
   **Note:** The `postinstall` script automatically runs `prisma:generate`, so Prisma client will be generated during build.

5. **Set up Prisma Migrations**
   Before your first deployment, run migrations locally or add a build script:
   
   Option A: Run migrations manually before deploying:
   ```bash
   npx prisma migrate deploy
   ```
   
   Option B: Add a postinstall script to run migrations (not recommended for production):
   ```bash
   # Only if you want automatic migrations (use with caution)
   ```

6. **Deploy**
   - Click "Deploy"
   - Wait for the build to complete
   - Your app will be live at `https://your-app.vercel.app`

#### Method 2: Deploy via Vercel CLI

1. **Install Vercel CLI**
   ```bash
   npm i -g vercel
   ```

2. **Login to Vercel**
   ```bash
   vercel login
   ```

3. **Deploy**
   ```bash
   vercel
   ```
   
   For production deployment:
   ```bash
   vercel --prod
   ```

4. **Set Environment Variables via CLI**
   ```bash
   vercel env add DATABASE_URL
   vercel env add NEXT_PUBLIC_APP_URL
   ```

5. **Run Database Migrations**
   After deployment, connect to your production database and run:
   ```bash
   DATABASE_URL="your-production-database-url" npx prisma migrate deploy
   ```

#### Setting up PostgreSQL Database

**Option 1: Vercel Postgres (Recommended for Vercel deployments)**
1. In your Vercel project dashboard, go to "Storage"
2. Click "Create Database" → Select "Postgres"
3. Copy the connection string
4. Add it as `DATABASE_URL` environment variable

**Option 2: External PostgreSQL Providers**
- [Supabase](https://supabase.com) - Free tier available
- [Neon](https://neon.tech) - Serverless PostgreSQL
- [Railway](https://railway.app) - Easy PostgreSQL hosting
- [Render](https://render.com) - PostgreSQL hosting

#### Environment Variables for Vercel

**Required:**
- `DATABASE_URL` - Your PostgreSQL connection string
  ```
  postgresql://user:password@host:port/database?sslmode=require
  ```

**Optional:**
- `NEXT_PUBLIC_APP_URL` - Your app's public URL (defaults to `https://bloge.app`)
  ```
  https://your-app.vercel.app
  ```
- `NODE_ENV` - Set to `production` (usually set automatically)
- `NEXT_TELEMETRY_DISABLED` - Set to `1` to disable telemetry

#### Important Notes

1. **Prisma Client Generation**: The `postinstall` script in `package.json` automatically runs `prisma:generate` during `npm install`, ensuring Prisma client is generated during build.

2. **Database Migrations**: Run migrations manually after deployment:
   ```bash
   DATABASE_URL="your-production-url" npx prisma migrate deploy
   ```

3. **Environment Variables**: All environment variables should be set in Vercel dashboard:
   - Project Settings → Environment Variables
   - Set for Production, Preview, and Development environments
   - **Important:** `DATABASE_URL` must be set before the first deployment

4. **Build Process**: 
   - Vercel runs `npm install` which triggers `postinstall` → `prisma:generate`
   - Then runs `npm run build` which runs `prisma:generate && next build`
   - This ensures Prisma client is always up-to-date

5. **Custom Domain**: After deployment, you can add a custom domain:
   - Project Settings → Domains
   - Add your domain and configure DNS
   - Update `NEXT_PUBLIC_APP_URL` to match your custom domain

6. **Build Logs**: If deployment fails, check:
   - Vercel Dashboard → Deployments → Click on failed deployment
   - Review build logs for errors
   - Common issues: Missing `DATABASE_URL` or database connection problems

#### Troubleshooting

**Build fails with Prisma errors:**
- Ensure `DATABASE_URL` is set correctly in Vercel environment variables
- Check that Prisma schema is valid: `npx prisma validate`
- Verify Prisma client generates: `npx prisma generate`
- Note: During build, Prisma uses a dummy `DATABASE_URL` - this is normal

**Environment variable errors:**
- Verify `DATABASE_URL` is set in Vercel dashboard (Project Settings → Environment Variables)
- Check that variables are set for the correct environment (Production/Preview/Development)
- Ensure `DATABASE_URL` format is correct: `postgresql://user:password@host:port/database`

**Database connection errors:**
- Verify `DATABASE_URL` format is correct
- Check if your database allows connections from Vercel's IPs
- Ensure SSL is enabled (use `?sslmode=require` in connection string)
- Test connection locally: `psql "your-database-url"`

**Runtime errors:**
- Check Vercel function logs in the dashboard
- Verify all environment variables are set correctly
- Ensure database migrations have been run: `npx prisma migrate deploy`
- Check that Prisma client was generated during build

**Docker deployment issues:**
- See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed troubleshooting
- Check container logs: `docker-compose logs -f`
- Verify database is healthy: `docker-compose ps`

## Project Structure

```
bloge-app/
├── src/
│   ├── app/              # Next.js app router pages
│   │   ├── (dashboard)/  # Admin dashboard pages
│   │   ├── (marketing)/  # Public marketing pages
│   │   └── api/          # API routes
│   ├── components/       # React components
│   ├── lib/              # Utility functions and helpers
│   └── generated/        # Generated Prisma client
├── prisma/
│   ├── schema.prisma     # Prisma schema
│   └── migrations/       # Database migrations
├── public/               # Static assets
├── scripts/              # Build and utility scripts
├── Dockerfile            # Docker image configuration
├── docker-compose.yml    # Docker Compose configuration
└── .env                  # Environment variables (create this)
```

## Technology Stack

- **Framework:** Next.js 16.0.1
- **Language:** TypeScript
- **Database:** PostgreSQL with Prisma ORM
- **UI:** React 19, Tailwind CSS, Radix UI
- **Authentication:** Custom session-based auth
- **Deployment:** Docker, Vercel-ready

## Environment Variables Reference

### Required Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@host:5432/database` |

### Optional Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `NEXT_PUBLIC_APP_URL` | Public URL for social sharing | `https://bloge.app` |
| `NEXT_TELEMETRY_DISABLED` | Disable Next.js telemetry | `1` |

## Additional Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Docker Documentation](./README.docker.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Vercel Documentation](https://vercel.com/docs)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)



## Demo 🖥 📱 
<img width="1884" height="948" alt="image" src="https://github.com/user-attachments/assets/b812d20b-5fe8-4d1f-bd04-883c853387d4" />
<img width="1889" height="952" alt="image" src="https://github.com/user-attachments/assets/0d3a9773-650c-4a80-88b5-b76226e38136" />
<img width="469" height="933" alt="image" src="https://github.com/user-attachments/assets/1f41de82-0d76-4063-8a62-7e4873cc5ca5" />
<img width="460" height="931" alt="image" src="https://github.com/user-attachments/assets/d428c3d2-36a4-4a2e-a8d1-eef151f3f995" />


## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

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
   - **Build Command:** `prisma generate && next build` (already configured in package.json)
   - **Output Directory:** `.next` (default)
   - **Install Command:** `npm install` (default)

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

#### Important Notes

1. **Prisma Client Generation**: The `postinstall` script in `package.json` ensures Prisma client is generated during build.

2. **Database Migrations**: Run migrations manually after deployment:
   ```bash
   DATABASE_URL="your-production-url" npx prisma migrate deploy
   ```

3. **Environment Variables**: All environment variables should be set in Vercel dashboard:
   - Project Settings → Environment Variables
   - Set for Production, Preview, and Development environments

4. **Custom Domain**: After deployment, you can add a custom domain:
   - Project Settings → Domains
   - Add your domain and configure DNS

5. **Build Logs**: If deployment fails, check:
   - Vercel Dashboard → Deployments → Click on failed deployment
   - Review build logs for errors

#### Troubleshooting

**Build fails with Prisma errors:**
- Ensure `DATABASE_URL` is set correctly
- Check that Prisma schema is valid: `npx prisma validate`
- Verify Prisma client generates: `npx prisma generate`

**Database connection errors:**
- Verify `DATABASE_URL` format is correct
- Check if your database allows connections from Vercel's IPs
- Ensure SSL is enabled (use `?sslmode=require` in connection string)

**Runtime errors:**
- Check Vercel function logs in the dashboard
- Verify all environment variables are set
- Ensure database migrations have been run

#### Additional Resources

- [Next.js Deployment Documentation](https://nextjs.org/docs/app/building-your-application/deploying)
- [Vercel Documentation](https://vercel.com/docs)
- [Prisma with Vercel](https://www.prisma.io/docs/guides/deployment/deployment-guides/deploying-to-vercel)

# Docker Build Environment Variable Fix

## Issue
During Docker build, Prisma was throwing errors:
```
error: Environment variable not found: DATABASE_URL
→ schema.prisma:14
```

## Root Cause
Prisma validates the schema file and requires `DATABASE_URL` to be available even during the build phase, even though it's not actually used for client generation.

## Solution
Set `DATABASE_URL` in the **base stage** of the Dockerfile so it's inherited by all subsequent stages:

```dockerfile
FROM node:22-alpine AS base

# Set dummy DATABASE_URL early for Prisma schema validation
# Prisma validates the schema and requires DATABASE_URL even during build
ENV DATABASE_URL=postgresql://dummy:dummy@localhost:5432/dummy
ENV NEXT_TELEMETRY_DISABLED=1
```

This ensures:
1. ✅ `DATABASE_URL` is available when Prisma validates the schema
2. ✅ `DATABASE_URL` is available during `npm ci` (which runs postinstall)
3. ✅ `DATABASE_URL` is available during Prisma client generation
4. ✅ `DATABASE_URL` is available during Next.js build

## Expected Warnings (Safe to Ignore)

During the build, you may see Prisma errors like:
```
prisma:error Invalid `prisma.blog.findMany()` invocation:
Can't reach database server at `localhost:5432`
```

These are **expected and safe to ignore** because:
- The build uses a dummy DATABASE_URL
- Some pages try to query the database during static generation
- These pages are set to dynamic rendering, so they'll work at runtime
- The build still completes successfully

## Verification

After the fix, the build should:
1. ✅ Complete without fatal errors
2. ✅ Generate Prisma client successfully
3. ✅ Build Next.js application successfully
4. ✅ Create the Docker image

## Runtime Configuration

At runtime, the actual `DATABASE_URL` is provided via `docker-compose.yml`:

```yaml
environment:
  - DATABASE_URL=postgresql://bloge_user:bloge_password@postgres:5432/bloge_db
```

This overrides the dummy URL set during build.


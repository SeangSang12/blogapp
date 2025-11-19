# Use Node.js 22 LTS as base image
FROM node:22-alpine AS base

# Set dummy DATABASE_URL early for Prisma schema validation
# Prisma validates the schema and requires DATABASE_URL even during build
ENV DATABASE_URL=postgresql://dummy:dummy@localhost:5432/dummy
ENV NEXT_TELEMETRY_DISABLED=1

# Install dependencies only when needed
FROM base AS deps
# Check https://github.com/nodejs/docker-node/tree/b4117f9333da4138b03a546ec926ef50a31506c3#nodealpine to understand why libc6-compat might be needed.
RUN apk add --no-cache libc6-compat
WORKDIR /app

# Copy package files
COPY package.json package-lock.json* ./
# Copy files needed for postinstall script (prisma generation)
COPY scripts ./scripts
COPY prisma.config.ts ./
COPY prisma ./prisma

# Install dependencies (postinstall will run prisma:generate)
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
# DATABASE_URL is already set in base stage
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Generate Prisma Client
RUN npm run prisma:generate

# Build Next.js application
RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
# DATABASE_URL will be provided at runtime via docker-compose environment

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

# Copy Next.js standalone build output
# This includes server.js, package.json, node_modules, and .next folder
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Copy public folder (standalone build may not include it)
COPY --from=builder --chown=nextjs:nodejs /app/public ./public

# Copy Prisma files and generated client (needed at runtime)
COPY --from=builder --chown=nextjs:nodejs /app/prisma ./prisma
COPY --from=builder --chown=nextjs:nodejs /app/prisma.config.ts ./prisma.config.ts
COPY --from=builder --chown=nextjs:nodejs /app/src/generated/prisma ./src/generated/prisma

# Copy database setup script (for initial setup)
COPY --from=builder --chown=nextjs:nodejs /app/setup-database.sql ./setup-database.sql
COPY --from=builder --chown=nextjs:nodejs /app/scripts/setup-database-docker.sh ./scripts/setup-database-docker.sh

USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# The standalone build creates a server.js in the root
CMD ["node", "server.js"]


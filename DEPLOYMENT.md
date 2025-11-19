# Deployment Guide

This guide covers deploying the Bloge app using Docker.

## Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose)
- Git

## Quick Start

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd bloge-app
   ```

2. **Build and start the containers**:
   ```bash
   docker-compose up -d --build
   ```

3. **Run database migrations** (if needed):
   ```bash
   docker-compose exec app npx prisma migrate deploy
   ```

4. **Access the application**:
   - Application: http://localhost:3000
   - Database: localhost:5432

## Environment Variables

### Required Variables

- `DATABASE_URL`: PostgreSQL connection string
  - Format: `postgresql://user:password@host:port/database`
  - Default (Docker): `postgresql://bloge_user:bloge_password@postgres:5432/bloge_db`

- `NODE_ENV`: Environment mode
  - Values: `development` or `production`
  - Default: `production` (in Docker)

### Optional Variables

- `NEXT_PUBLIC_APP_URL`: Public URL of the application
  - Used for social sharing links
  - Default: `https://bloge.app`

- `NEXT_TELEMETRY_DISABLED`: Disable Next.js telemetry
  - Default: `1` (disabled)

## Production Deployment

### Docker Compose (Recommended)

1. **Update environment variables** in `docker-compose.yml`:
   ```yaml
   environment:
     - DATABASE_URL=postgresql://user:password@postgres:5432/bloge_db
     - NODE_ENV=production
   ```

2. **Change default passwords**:
   - Update `POSTGRES_USER`, `POSTGRES_PASSWORD` in `docker-compose.yml`
   - Update `DATABASE_URL` in the app service

3. **Build and deploy**:
   ```bash
   docker-compose up -d --build
   ```

### Standalone Docker

1. **Build the image**:
   ```bash
   docker build -t bloge-app .
   ```

2. **Run the container**:
   ```bash
   docker run -d \
     --name bloge-app \
     -p 3000:3000 \
     -e DATABASE_URL=postgresql://user:password@host:5432/database \
     -e NODE_ENV=production \
     bloge-app
   ```

### Cloud Platforms

#### Vercel

1. Connect your repository to Vercel
2. Set environment variables in Vercel dashboard:
   - `DATABASE_URL`
   - `NEXT_PUBLIC_APP_URL`
3. Deploy

#### Railway / Render

1. Connect your repository
2. Set environment variables
3. Add PostgreSQL database
4. Deploy

## Database Setup

### Initial Migration

If this is a fresh deployment, you may need to create the database schema:

```bash
# Using Docker
docker-compose exec app npx prisma migrate deploy

# Or manually
npx prisma migrate deploy
```

### Prisma Studio (Development)

Access Prisma Studio to manage your database:

```bash
docker-compose exec app npx prisma studio
```

## Health Checks

### Check Application Status

```bash
# Check container status
docker-compose ps

# Check application logs
docker-compose logs app

# Check database logs
docker-compose logs postgres
```

### Verify Application

```bash
# Test HTTP endpoint
curl http://localhost:3000

# Check database connection
docker-compose exec postgres psql -U bloge_user -d bloge_db -c "SELECT 1;"
```

## Troubleshooting

### Port Already in Use

If port 3000 or 5432 is already in use:

1. Change ports in `docker-compose.yml`:
   ```yaml
   ports:
     - "3001:3000"  # Use 3001 instead of 3000
   ```

### Database Connection Issues

1. **Check database is healthy**:
   ```bash
   docker-compose ps
   ```

2. **Check database logs**:
   ```bash
   docker-compose logs postgres
   ```

3. **Verify DATABASE_URL**:
   ```bash
   docker-compose exec app env | grep DATABASE_URL
   ```

### Build Failures

1. **Clear Docker cache**:
   ```bash
   docker-compose build --no-cache
   ```

2. **Check build logs**:
   ```bash
   docker-compose build 2>&1 | tee build.log
   ```

### Application Errors

1. **Check application logs**:
   ```bash
   docker-compose logs -f app
   ```

2. **Restart the application**:
   ```bash
   docker-compose restart app
   ```

## Maintenance

### Backup Database

```bash
docker-compose exec postgres pg_dump -U bloge_user bloge_db > backup.sql
```

### Restore Database

```bash
docker-compose exec -T postgres psql -U bloge_user bloge_db < backup.sql
```

### Update Application

1. **Pull latest changes**:
   ```bash
   git pull
   ```

2. **Rebuild and restart**:
   ```bash
   docker-compose up -d --build
   ```

### Clean Up

```bash
# Stop and remove containers
docker-compose down

# Remove volumes (⚠️ deletes database data)
docker-compose down -v

# Remove images
docker-compose down --rmi all
```

## Security Considerations

1. **Change default passwords** before production deployment
2. **Use environment variables** for sensitive data
3. **Enable SSL/TLS** for production (use reverse proxy)
4. **Set up proper backups** for the database
5. **Configure firewall rules** to restrict database access
6. **Use secrets management** for production credentials

## Performance Optimization

1. **Set resource limits** in `docker-compose.yml`:
   ```yaml
   deploy:
     resources:
       limits:
         cpus: '1'
         memory: 1G
   ```

2. **Use a reverse proxy** (nginx, Traefik) for SSL termination
3. **Enable database connection pooling**
4. **Configure caching** for static assets

## Support

For issues or questions:
- Check the logs: `docker-compose logs -f`
- Review the README.docker.md for detailed Docker documentation
- Check application logs in the container


# Docker Setup Guide

This guide explains how to run the Bloge app using Docker and Docker Compose.

## Prerequisites

- Docker Desktop (or Docker Engine + Docker Compose)
- Git

## Quick Start

1. **Clone the repository** (if you haven't already):
   ```bash
   git clone <your-repo-url>
   cd bloge-app
   ```

2. **Build and start the containers**:
   ```bash
   docker-compose up -d --build
   ```

3. **Run database migrations** (first time only):
   ```bash
   docker-compose exec app npx prisma migrate deploy
   ```

4. **Access the application**:
   - Open your browser and navigate to `http://localhost:3000`

## Docker Compose Commands

### Start services
```bash
docker-compose up -d
```

### Stop services
```bash
docker-compose down
```

### Stop services and remove volumes (⚠️ deletes database data)
```bash
docker-compose down -v
```

### View logs
```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f app
docker-compose logs -f postgres
```

### Rebuild after code changes
```bash
docker-compose up -d --build
```

### Execute commands in the app container
```bash
# Run Prisma migrations
docker-compose exec app npx prisma migrate deploy

# Run Prisma Studio
docker-compose exec app npx prisma studio

# Access shell
docker-compose exec app sh
```

## Environment Variables

The `docker-compose.yml` file includes default environment variables. To customize:

1. Create a `.env` file in the project root
2. Add your environment variables:
   ```env
   DATABASE_URL=postgresql://bloge_user:bloge_password@postgres:5432/bloge_db
   NODE_ENV=production
   ```

3. Update `docker-compose.yml` to use the `.env` file:
   ```yaml
   services:
     app:
       env_file:
         - .env
   ```

## Database Management

### Access PostgreSQL directly
```bash
docker-compose exec postgres psql -U bloge_user -d bloge_db
```

### Backup database
```bash
docker-compose exec postgres pg_dump -U bloge_user bloge_db > backup.sql
```

### Restore database
```bash
docker-compose exec -T postgres psql -U bloge_user bloge_db < backup.sql
```

## Troubleshooting

### Port already in use
If port 3000 or 5432 is already in use, modify the ports in `docker-compose.yml`:
```yaml
ports:
  - "3001:3000"  # Use 3001 instead of 3000
```

### Database connection issues
1. Check if PostgreSQL is healthy:
   ```bash
   docker-compose ps
   ```

2. Check PostgreSQL logs:
   ```bash
   docker-compose logs postgres
   ```

3. Verify DATABASE_URL in the app container:
   ```bash
   docker-compose exec app env | grep DATABASE_URL
   ```

### Prisma client generation issues
If you encounter Prisma client errors:
```bash
docker-compose exec app npm run prisma:generate
```

### Rebuild from scratch
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

## Production Considerations

For production deployment:

1. **Change default passwords** in `docker-compose.yml`
2. **Use environment variables** for sensitive data
3. **Set up proper backups** for the database
4. **Configure reverse proxy** (nginx, Traefik, etc.)
5. **Enable SSL/TLS** certificates
6. **Set resource limits** in docker-compose.yml:
   ```yaml
   services:
     app:
       deploy:
         resources:
           limits:
             cpus: '1'
             memory: 1G
   ```

## Services

- **app**: Next.js application (port 3000)
- **postgres**: PostgreSQL database (port 5432)

## Volumes

- `postgres_data`: Persistent storage for PostgreSQL data
- `./public/uploads`: Local directory for file uploads (if needed)


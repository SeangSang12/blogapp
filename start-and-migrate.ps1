# PowerShell script to start PostgreSQL database and run migrations

Write-Host "Checking Docker Desktop status..." -ForegroundColor Cyan

# Check if Docker is running
try {
    $dockerCheck = docker ps 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "`n❌ Docker Desktop is not running!" -ForegroundColor Red
        Write-Host "`nPlease:" -ForegroundColor Yellow
        Write-Host "1. Open Docker Desktop application" -ForegroundColor Yellow
        Write-Host "2. Wait for it to fully start" -ForegroundColor Yellow
        Write-Host "3. Run this script again" -ForegroundColor Yellow
        exit 1
    }
} catch {
    Write-Host "`n❌ Docker Desktop is not running!" -ForegroundColor Red
    Write-Host "Please start Docker Desktop and try again." -ForegroundColor Yellow
    exit 1
}

Write-Host "✅ Docker Desktop is running!" -ForegroundColor Green
Write-Host "`nStarting PostgreSQL container..." -ForegroundColor Cyan

# Start the container
docker-compose up -d postgres

if ($LASTEXITCODE -eq 0) {
    Write-Host "`n✅ PostgreSQL container started successfully!" -ForegroundColor Green
    Write-Host "`nWaiting for database to be ready..." -ForegroundColor Cyan
    Start-Sleep -Seconds 5
    
    Write-Host "`nRunning Prisma migrations..." -ForegroundColor Cyan
    npx prisma migrate deploy
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "`n✅ Migrations completed successfully!" -ForegroundColor Green
        Write-Host "`n📝 Next steps:" -ForegroundColor Yellow
        Write-Host "1. Generate Prisma client: npx prisma generate" -ForegroundColor White
        Write-Host "2. Start dev server: npm run dev" -ForegroundColor White
    } else {
        Write-Host "`n❌ Migration failed. Check the error above." -ForegroundColor Red
    }
} else {
    Write-Host "`n❌ Failed to start container. Check the error above." -ForegroundColor Red
}


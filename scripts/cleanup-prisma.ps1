# PowerShell script to forcefully clean Prisma generated directory on Windows
$prismaPath = Join-Path $PSScriptRoot "..\src\generated\prisma"

if (Test-Path $prismaPath) {
    Write-Host "Cleaning up Prisma generated directory..."
    
    # Try multiple times with delays
    $maxAttempts = 5
    $attempt = 0
    $success = $false
    
    while ($attempt -lt $maxAttempts -and -not $success) {
        $attempt++
        try {
            # First, try to remove temp files
            Get-ChildItem -Path $prismaPath -Force -ErrorAction SilentlyContinue | 
                Where-Object { $_.Name -like "*.tmp*" -or $_.Name -like "*.deleteme*" } | 
                Remove-Item -Force -ErrorAction SilentlyContinue
            
            Start-Sleep -Milliseconds 500
            
            # Then remove the entire directory
            Remove-Item -Path $prismaPath -Recurse -Force -ErrorAction Stop
            $success = $true
            Write-Host "Successfully removed Prisma directory (attempt $attempt)"
        } catch {
            if ($attempt -lt $maxAttempts) {
                $waitTime = [Math]::Min(2000 * $attempt, 5000)
                Write-Host "Attempt $attempt failed, waiting ${waitTime}ms..."
                Start-Sleep -Milliseconds $waitTime
            } else {
                Write-Host "Failed to remove directory after $maxAttempts attempts"
                Write-Host "Error: $_"
                exit 1
            }
        }
    }
    
    if (-not $success) {
        exit 1
    }
} else {
    Write-Host "Prisma directory does not exist, nothing to clean."
}


Write-Host "Deploying XYZ AI School Assistant..." -ForegroundColor Cyan

Write-Host "Step 1: Building Docker images..." -ForegroundColor Yellow
docker-compose build

Write-Host "Step 2: Starting services in detached mode..." -ForegroundColor Yellow
docker-compose up -d

Write-Host "Step 3: Checking service health..." -ForegroundColor Yellow
Start-Sleep -Seconds 5
$response = Invoke-WebRequest -Uri "http://localhost:5000/api/health" -UseBasicParsing -ErrorAction SilentlyContinue

if ($response.StatusCode -eq 200) {
    Write-Host "Deployment complete! Application is running at http://localhost:3000" -ForegroundColor Green
} else {
    Write-Host "Deployment may have encountered an issue. Backend health check failed." -ForegroundColor Red
}

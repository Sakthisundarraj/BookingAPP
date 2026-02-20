# Baan Nimbus - Startup Script
# This script starts the backend, frontend, and admin panel

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Baan Nimbus - Project Startup" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "ERROR: Node.js is not installed!" -ForegroundColor Red
    Write-Host "Please install Node.js from https://nodejs.org/" -ForegroundColor Yellow
    exit 1
}

Write-Host "Node.js version: $(node -v)" -ForegroundColor Green
Write-Host ""

# Check if .env files exist
if (-not (Test-Path "backend\.env")) {
    Write-Host "WARNING: backend\.env not found!" -ForegroundColor Yellow
    Write-Host "Backend may not work. Please create backend\.env with:" -ForegroundColor Yellow
    Write-Host "  MONGO_URI=your_mongodb_connection_string" -ForegroundColor Gray
    Write-Host "  PORT=5000" -ForegroundColor Gray
    Write-Host "  JWT_SECRET=your_secret_key" -ForegroundColor Gray
    Write-Host ""
}

if (-not (Test-Path "frontend\.env")) {
    Write-Host "Creating frontend\.env..." -ForegroundColor Yellow
    "VITE_API_URL=http://localhost:5000" | Out-File -FilePath "frontend\.env" -Encoding utf8
}

if (-not (Test-Path "admin\.env")) {
    Write-Host "Creating admin\.env..." -ForegroundColor Yellow
    "VITE_API_URL=http://localhost:5000" | Out-File -FilePath "admin\.env" -Encoding utf8
}

Write-Host ""
Write-Host "Starting services in separate windows..." -ForegroundColor Cyan
Write-Host ""

# Start Backend
Write-Host "[1/3] Starting Backend (Port 5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\backend'; Write-Host 'Backend Server - Port 5000' -ForegroundColor Green; node index.js"
Start-Sleep -Seconds 2

# Start Frontend
Write-Host "[2/3] Starting Frontend (Port 5173)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\frontend'; Write-Host 'Frontend - Port 5173' -ForegroundColor Green; npm run dev"
Start-Sleep -Seconds 2

# Start Admin
Write-Host "[3/3] Starting Admin Panel (Port 5174)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PSScriptRoot\admin'; Write-Host 'Admin Panel - Port 5174' -ForegroundColor Green; npm run dev"
Start-Sleep -Seconds 2

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  All services started!" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Services available at:" -ForegroundColor White
Write-Host "  - Backend API:    http://localhost:5000" -ForegroundColor Cyan
Write-Host "  - Frontend:       http://localhost:5173" -ForegroundColor Cyan
Write-Host "  - Admin Panel:    http://localhost:5174" -ForegroundColor Cyan
Write-Host ""
Write-Host "Each service is running in a separate window." -ForegroundColor Yellow
Write-Host "Close the windows to stop the services." -ForegroundColor Yellow
Write-Host ""

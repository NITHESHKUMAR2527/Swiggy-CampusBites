# Swiggy CampusBites - One-Click Local Launcher (Windows PowerShell)
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path
$JavaHome = "C:\Program Files\Java\jdk-21.0.11"
$MvnCmd = Join-Path $Root "backend\.tools\apache-maven-3.9.9\bin\mvn.cmd"

Write-Host "Starting Swiggy CampusBites services..." -ForegroundColor DarkYellow

# 1. Start Python FastAPI SmartBite AI Service (port 8000)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\ai-service'; python -m uvicorn main:app --host 0.0.0.0 --port 8000"

# 2. Start Java Spring Boot Backend (port 8080, demo H2 profile)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "`$env:JAVA_HOME='$JavaHome'; cd '$Root\backend'; & '$MvnCmd' spring-boot:run"

# 3. Start React + Vite Frontend (port 5173)
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$Root\frontend'; npm.cmd run dev"

Write-Host "Services launching in separate windows:" -ForegroundColor Green
Write-Host "  Frontend:     http://localhost:5173"
Write-Host "  Backend API:  http://localhost:8080/api/health"
Write-Host "  SmartBite AI: http://localhost:8000/health"

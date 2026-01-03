Write-Host "Starting AutoPrepAI..." -ForegroundColor Cyan

# ----------------------------
# Start Backend
# ----------------------------
Write-Host "Starting AutoPrepAI Backend..." -ForegroundColor Green
Start-Process powershell -ArgumentList `
"-NoExit",
"-Command",
"cd backend; .\venv\Scripts\Activate.ps1; uvicorn app.main:app --reload"

# ----------------------------
# Start Frontend
# ----------------------------
Write-Host "Starting AutoPrepAI Frontend..." -ForegroundColor Green
Start-Process powershell -ArgumentList `
"-NoExit",
"-Command",
"cd frontend; npm run dev"

# ----------------------------
# Wait longer for frontend
# ----------------------------
Write-Host "Waiting for frontend to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 12

# ----------------------------
# Open Browser (UPDATE PORT IF NEEDED)
# ----------------------------
$frontendUrl = "http://localhost:8080"

Write-Host "Opening AutoPrepAI in browser..." -ForegroundColor Cyan
Start-Process $frontendUrl


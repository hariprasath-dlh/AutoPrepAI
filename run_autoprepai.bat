@echo off
:: AutoPrepAI Startup Script for Batch/CMD

echo -------------------------------------------
echo    AutoPrepAI: Autonomous Data Agent
echo -------------------------------------------

:: 1. Start Backend in a new window
echo Starting AutoPrepAI Backend (FastAPI)...
start powershell -NoExit -Command "cd backend; Write-Host '--- Backend Logs ---' -ForegroundColor Green; .\venv\Scripts\activate; uvicorn app.main:app --reload"

:: 2. Start Frontend in a new window
echo Starting AutoPrepAI Frontend (React/Vite)...
start powershell -NoExit -Command "cd frontend; Write-Host '--- Frontend Logs ---' -ForegroundColor Cyan; npm run dev"

echo.
echo AutoPrepAI is running!
echo Backend:  http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo.
echo [Note] Backend and Frontend are running in separate terminal windows.
pause

@echo off
setlocal
cd /d "%~dp0"

echo Starting NeuroFit Adaptive UI Analytics...
echo.

if not exist "backend\.env" (
    if exist ".env.example" (
        copy /Y ".env.example" "backend\.env" >nul
        echo [WARN] Created backend\.env from .env.example. Update SECRET and ENCRYPTION_SECRET before production use.
        echo.
    ) else (
        echo [ERROR] Missing backend\.env and .env.example.
        pause
        exit /b 1
    )
)

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    pause
    exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [ERROR] npm is not installed or not in PATH.
    pause
    exit /b 1
)

if not exist "node_modules" (
    if not exist "backend\node_modules" (
        echo [WARN] Dependencies are not installed. Running npm install...
        call npm install
        if errorlevel 1 (
            echo [ERROR] npm install failed.
            pause
            exit /b 1
        )
    )
)

start "NeuroFit Backend (3001)" /D "%~dp0." cmd /k npm run dev:backend
timeout /t 2 /nobreak >nul
start "NeuroFit Client (5173)" /D "%~dp0." cmd /k npm run dev:client
start "NeuroFit Admin (5174)" /D "%~dp0." cmd /k npm run dev:admin

echo All services launched in separate windows:
echo   Backend API:     http://localhost:3001
echo   Client App:      http://localhost:5173
echo   Admin Dashboard: http://localhost:5174
echo.
pause

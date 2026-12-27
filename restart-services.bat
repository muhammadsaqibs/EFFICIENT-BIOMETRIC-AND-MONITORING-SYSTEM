@echo off
REM Quick Service Restart Script for Windows
REM Run this to kill all processes and restart services

cls
echo.
echo ============================================
echo   FaceShield Service Restart Tool
echo ============================================
echo.

REM Kill Node processes
echo 1. Stopping Node.js processes...
taskkill /F /IM node.exe 2>nul
if %errorlevel% equ 0 (
    echo   ✅ Node.js stopped
) else (
    echo   ℹ️  No Node.js processes running
)
echo.

REM Kill Python processes
echo 2. Stopping Python processes...
taskkill /F /IM python.exe 2>nul
if %errorlevel% equ 0 (
    echo   ✅ Python stopped
) else (
    echo   ℹ️  No Python processes running
)
echo.

REM Wait 3 seconds
echo 3. Waiting 3 seconds for cleanup...
timeout /t 3 /nobreak
echo.

REM Check ports
echo 4. Checking ports...
for /f "tokens=5" %%a in ('netstat -ano ^| find ":5000"') do (
    echo   Port 5000 in use (PID: %%a) - killing...
    taskkill /PID %%a /F 2>nul
)

for /f "tokens=5" %%a in ('netstat -ano ^| find ":5001"') do (
    echo   Port 5001 in use (PID: %%a) - killing...
    taskkill /PID %%a /F 2>nul
)

for /f "tokens=5" %%a in ('netstat -ano ^| find ":5176"') do (
    echo   Port 5176 in use (PID: %%a) - killing...
    taskkill /PID %%a /F 2>nul
)

echo.
echo ============================================
echo   ✅ Cleanup Complete!
echo ============================================
echo.
echo Next steps:
echo 1. Open 3 terminals
echo 2. Terminal 1: cd python ^&^& python app.py
echo 3. Terminal 2: cd backend ^&^& npm start
echo 4. Terminal 3: cd frontend ^&^& npm run dev
echo 5. Wait for each to show "RUNNING ✅"
echo 6. Open http://localhost:5176
echo.
pause

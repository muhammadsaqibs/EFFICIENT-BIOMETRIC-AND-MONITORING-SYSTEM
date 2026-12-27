@echo off
REM Quick Test Script for Windows - Copy & Run in CMD

cls
echo FaceShield Quick Test
echo ==================================================
echo.

REM Check Python backend
echo 1. Testing Python Backend...
timeout /t 1 /nobreak > nul
curl -s http://localhost:5001/api/face/health > nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Python engine running on http://localhost:5001
) else (
    echo ❌ Python engine NOT running
    echo    Start it: cd python ^&^& python app.py
)
echo.

REM Check Node backend
echo 2. Testing Node Backend...
timeout /t 1 /nobreak > nul
curl -s http://localhost:5000/api/health > nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Backend running on http://localhost:5000
) else (
    echo ❌ Backend NOT running
    echo    Start it: cd backend ^&^& npm start
)
echo.

REM Check React frontend
echo 3. Testing React Frontend...
timeout /t 1 /nobreak > nul
curl -s http://localhost:5176 > nul 2>&1
if %errorlevel% equ 0 (
    echo ✅ Frontend running on http://localhost:5176
) else (
    echo ❌ Frontend NOT running
    echo    Start it: cd frontend ^&^& npm run dev
)
echo.

echo ==================================================
echo NEXT: Open http://localhost:5176 in browser
echo       Press F12 to open Developer Tools
echo ==================================================
echo.
echo Expected Console Messages:
echo   - 'REQUEST LOG:' for each API call
echo   - '📊 Real-time confidence update:' (every 10 seconds)
echo   - '🚨 Socket event emitted for user:' (on invalid face)
echo   - NO red errors
echo.
echo ==================================================
pause

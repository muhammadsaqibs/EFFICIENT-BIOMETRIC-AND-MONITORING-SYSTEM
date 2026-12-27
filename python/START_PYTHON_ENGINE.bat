@echo off
REM FaceShield Python Engine - Quick Start Batch File

echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║     🤖 FaceShield Python AI Engine - Quick Start          ║
echo ╚════════════════════════════════════════════════════════════╝
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Python not found! Please install Python 3.8+
    pause
    exit /b 1
)

echo ✅ Python detected

REM Check if pip is available
pip --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ pip not found!
    pause
    exit /b 1
)

echo ✅ pip detected

REM Install requirements
echo.
echo 📦 Installing dependencies from requirements_updated.txt...
pip install -q -r requirements_updated.txt

if %errorlevel% neq 0 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed

REM Start the Flask app
echo.
echo 🚀 Starting Python AI Engine on port 5001...
echo.
echo ╔════════════════════════════════════════════════════════════╗
echo ║  Access API at: http://localhost:5001                    ║
echo ║  Health Check: http://localhost:5001/api/face/health     ║
echo ║  Test Script:  python test_engine.py                     ║
echo ║  Postman:      Import FaceShield_Python_Engine.postman...║
echo ╚════════════════════════════════════════════════════════════╝
echo.

python app.py

pause

@echo off
REM FaceShield Python AI Engine Startup Script for Windows

echo.
echo ╔════════════════════════════════════════════════════════════════╗
echo ║           🤖 FaceShield Python AI Engine Startup               ║
echo ╚════════════════════════════════════════════════════════════════╝
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Python is not installed or not in PATH
    echo Please install Python 3.8+ and add it to PATH
    pause
    exit /b 1
)

echo ✅ Python is installed
python --version
echo.

REM Check if virtual environment exists
if not exist "venv" (
    echo 📦 Creating virtual environment...
    python -m venv venv
    if errorlevel 1 (
        echo ❌ Failed to create virtual environment
        pause
        exit /b 1
    )
    echo ✅ Virtual environment created
)

echo.
echo 🚀 Activating virtual environment...
call venv\Scripts\activate.bat

echo.
echo 📥 Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ❌ Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ═════════════════════════════════════════════════════════════════
echo ✅ All dependencies installed successfully
echo ═════════════════════════════════════════════════════════════════
echo.

echo 🚀 Starting Python AI Engine...
echo.

python app.py

pause

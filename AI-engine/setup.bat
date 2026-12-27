@echo off
REM ═══════════════════════════════════════════════════════════════
REM FaceShield AI Engine - Setup Script
REM ═══════════════════════════════════════════════════════════════

echo.
echo  ╔═══════════════════════════════════════════════════════════╗
echo  ║       FaceShield Face Utils - Windows Setup               ║
echo  ╚═══════════════════════════════════════════════════════════╝
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ❌ ERROR: Python is not installed or not in PATH
    echo    Please install Python 3.8+ from https://www.python.org/
    pause
    exit /b 1
)

echo ✅ Python found:
python --version

REM Create virtual environment (optional but recommended)
echo.
echo 📦 Setting up Python environment...

REM Check if venv exists
if not exist "venv" (
    echo    Creating virtual environment...
    python -m venv venv
    echo    ✅ Virtual environment created
) else (
    echo    ℹ️  Virtual environment already exists
)

REM Activate virtual environment
echo.
echo 🔧 Activating virtual environment...
call venv\Scripts\activate.bat

REM Install dependencies
echo.
echo 📥 Installing dependencies from requirements.txt...
pip install -r requirements.txt

if errorlevel 1 (
    echo ❌ ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo ✅ Dependencies installed successfully

REM Verify installations
echo.
echo 🔍 Verifying installations...

python -c "import face_recognition; print('   ✅ face_recognition installed')" || (
    echo    ❌ face_recognition check failed
    pause
    exit /b 1
)

python -c "import cv2; print('   ✅ opencv-python installed')" || (
    echo    ❌ opencv-python check failed
    pause
    exit /b 1
)

python -c "import numpy; print('   ✅ numpy installed')" || (
    echo    ❌ numpy check failed
    pause
    exit /b 1
)

REM Create encodings directory if it doesn't exist
echo.
echo 📁 Creating necessary directories...

if not exist "encodings" (
    mkdir encodings
    echo    ✅ encodings directory created
) else (
    echo    ℹ️  encodings directory already exists
)

REM Success message
echo.
echo  ╔═══════════════════════════════════════════════════════════╗
echo  ║          ✅ Setup Completed Successfully!                 ║
echo  ╚═══════════════════════════════════════════════════════════╝
echo.
echo 📝 NEXT STEPS:
echo.
echo    1. Try the quick start examples:
echo       python -c "import face_utils; print(face_utils.get_registered_users())"
echo.
echo    2. Run interactive tests:
echo       python test_face_utils.py
echo.
echo    3. Start Flask app:
echo       python app_with_face_utils.py
echo.
echo    4. Read documentation:
echo       QUICK_START.md - Quick examples
echo       FACE_UTILS_GUIDE.md - Full documentation
echo.
echo 📚 Documentation:
echo    • QUICK_START.md - Basic usage (start here!)
echo    • FACE_UTILS_GUIDE.md - Complete reference
echo    • test_face_utils.py - Example code
echo    • app_with_face_utils.py - Flask integration
echo.
echo 💡 TIPS:
echo    • Use high-quality images for better accuracy
echo    • Good lighting and centered face work best
echo    • Test with test_face_utils.py first
echo.

pause

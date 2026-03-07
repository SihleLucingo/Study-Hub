@echo off
echo ========================================
echo   Study Hub - Quick Start
echo ========================================
echo.

REM Check if backend is needed
echo [1/2] Starting Flask Backend...
echo.
cd backend

REM Check if virtual environment exists
if not exist "venv\" (
    echo Creating virtual environment...
    python -m venv venv
)

REM Activate and install dependencies
call venv\Scripts\activate
pip install -r requirements.txt -q

REM Start backend in a new window
start "Study Hub Backend" cmd /k "venv\Scripts\activate && python app.py"

cd ..

echo.
echo [2/2] Starting Next.js Frontend...
echo.

REM Install frontend dependencies if needed
if not exist "node_modules\" (
    echo Installing dependencies...
    call pnpm install
)

REM Start frontend
echo.
echo ========================================
echo   Both servers starting...
echo   - Backend: http://localhost:5000
echo   - Frontend: http://localhost:3000
echo ========================================
echo.

call pnpm dev

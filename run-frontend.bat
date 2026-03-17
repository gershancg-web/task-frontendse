@echo off
color 0A
title Task Manager - Frontend Setup & Run
cls

echo.
echo =========================================
echo    Task Manager - Frontend Setup
echo =========================================
echo.

cd /d C:\Users\Gershan\task-frontend

echo [1/2] Installing dependencies...
if not exist node_modules (
    call npm install
) else (
    echo npm dependencies already installed
)

echo.
echo =========================================
echo    Frontend Setup Complete!
echo =========================================
echo.
echo Starting React development server...
echo Browser will open at: http://localhost:3000
echo.
echo Make sure the backend is running on http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.

call npm start

pause

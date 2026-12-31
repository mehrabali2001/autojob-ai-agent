@echo off
title AutoJob AI Agent - Mehrab Ali
echo ========================================================
echo   Launching AutoJob AI Agent (Backend + Frontend)
echo ========================================================
echo.
echo 1. Starting Backend API Server (Port 5000)...
start "AutoJob Backend" /B node server/server.js
echo.
echo 2. Starting Frontend Dashboard (Port 5173)...
cd client
start "AutoJob Frontend" /B npm run dev
cd ..
timeout /t 3 >nul
echo.
echo 3. Opening Dashboard in your browser...
start http://localhost:5173
echo.
echo ========================================================
echo   Dashboard is Live at: http://localhost:5173
echo   Backend API is at:    http://localhost:5000
echo ========================================================
pause

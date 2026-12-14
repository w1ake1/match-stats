@echo off
chcp 65001 >nul
cd /d "%~dp0"
title CS Major 2026 - Vue Dev Server

echo ============================================
echo   IEM Cologne Major 2026 - Vue 3 + Vite
echo   Dev server: http://192.168.68.17:5173/
echo   Press Ctrl+C to stop, then close window.
echo ============================================
echo.

if not exist "node_modules" (
  echo [1/2] node_modules not found, installing dependencies...
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] npm install failed. Check that Node.js is installed: node -v
    pause
    exit /b 1
  )
)

echo [2/2] Starting dev server...
echo.
call npm run dev

echo.
echo Dev server stopped.
pause

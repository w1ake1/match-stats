@echo off
rem ============================================================
rem  一键停止：后端(Spring Boot) + 前端(Vite)
rem ============================================================
chcp 936 >nul
title wakes-major 停止器

echo 正在停止后端 (wakes-major-server.jar)...
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*wakes-major-server.jar*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" >nul 2>nul

echo 正在停止前端 (Vite / node)...
taskkill /FI "WINDOWTITLE eq wakes-frontend*" /T /F >nul 2>nul
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*vite*' -and $_.Name -match 'node' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" >nul 2>nul

echo.
echo 已停止后端与前端服务。
pause

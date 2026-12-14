@echo off
rem ============================================================
rem  一键启动：后端(Spring Boot) + 前端(Vite 开发服务器)
rem  说明：node_modules 和 target 每次开机都会被清空，
rem        本脚本会自动检测并重新安装依赖、重新打包。
rem ============================================================
chcp 936 >nul
cd /d "%~dp0"
title wakes-major 启动器

echo ============================================
echo  [1/2] 启动后端服务 (Spring Boot, 端口 8080)
echo ============================================

if not exist "target\wakes-major-server.jar" (
    echo [提示] 未发现已构建的 jar，开始 Maven 打包（首次较慢）...
    call mvnw.cmd clean package -DskipTests -q
    if errorlevel 1 (
        echo [错误] Maven 打包失败，请检查网络或 JDK17 环境。
        pause
        exit /b 1
    )
) else (
    echo [提示] target 中已有构建产物，直接启动。
)

rem Force 8080: an injected SERVER__PORT env var can override application.properties
start "wakes-backend" cmd /c "java -jar target\wakes-major-server.jar --server.port=8080 > backend-run.log 2>&1"
echo [完成] 后端已在新窗口启动，日志: backend-run.log

echo.
echo ============================================
echo  [2/2] 启动前端服务 (Vite, 端口 5173)
echo ============================================

cd /d "%~dp0..\cs-major-2026-vue"

where npm >nul 2>nul
if errorlevel 1 (
    echo [错误] 未找到 npm，请确认 Node.js 已安装并加入 PATH。
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [提示] node_modules 不存在，开始安装依赖（首次较慢）...
    call npm install
    if errorlevel 1 (
        echo [错误] npm install 失败，请检查网络。
        pause
        exit /b 1
    )
)

start "wakes-frontend" cmd /c "npm run dev"
echo [完成] 前端已在新窗口启动。

echo.
echo ============================================
echo  全部启动完成！
echo    前端页面: http://192.168.68.17:5173/
echo    后端接口: http://192.168.68.17:8080/api
echo    停止服务请运行: 停止.bat
echo ============================================
pause

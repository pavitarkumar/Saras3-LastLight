@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Install Node.js 24 from https://nodejs.org/ first. & pause & exit /b 1)
node -e "process.exit(Number(process.versions.node.split('.')[0])>=24?0:1)" || (echo Please upgrade to Node.js 24. & pause & exit /b 1)
set "PORT=3104"
set "HOST=127.0.0.1"
node start-windows.mjs
pause

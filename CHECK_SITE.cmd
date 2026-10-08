@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 20.9 or newer first.
  pause
  exit /b 1
)
if not exist "node_modules/next/package.json" (
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
call npm run build
pause

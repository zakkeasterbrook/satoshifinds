@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
  echo Install Node.js 20.9 or newer, then run this file again.
  pause
  exit /b 1
)
if not exist "package.json" (
  echo Extract the entire ZIP first. Run this from the satoshifinds-complete folder.
  pause
  exit /b 1
)
if not exist "node_modules/next/package.json" (
  echo Installing website packages. This requires an internet connection.
  call npm install
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
if not exist ".env.local" copy ".env.local.example" ".env.local" >nul
echo.
echo Preparing your research folders and starting Satoshi Finds.
echo Open the Local URL printed below. Keep this window open.
echo.
call npm run dev
pause

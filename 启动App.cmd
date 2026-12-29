@echo off
cd /d "%~dp0"
where node.exe >nul 2>nul
if errorlevel 1 (
  echo Please install Node.js 22.12 or newer from https://nodejs.org
  pause
  exit /b 1
)
if not exist dist\index.html (
  if not exist node_modules call npm.cmd ci
  call npm.cmd run build
  if errorlevel 1 (
    pause
    exit /b 1
  )
)
node scripts\serve.mjs --open
pause

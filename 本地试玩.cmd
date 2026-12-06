@echo off
setlocal
cd /d "%~dp0"
if not exist "node_modules\.bin\vite.cmd" (
  call npm.cmd ci
  if errorlevel 1 goto failed
)
call npm.cmd run dev -- --host 127.0.0.1 --open
if not errorlevel 1 exit /b 0
:failed
echo Game launch failed. Check that Node.js and npm are installed.
pause
exit /b 1

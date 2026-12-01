@echo off
cd /d "%~dp0"
start "" /min powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 8765
timeout /t 2 >nul
start "" http://localhost:8765/
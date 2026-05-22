@echo off
setlocal
cd /d "%~dp0"
start "KENTANK Server" cmd /k "node server.js"
timeout /t 2 /nobreak >nul
start "" "http://localhost:8080/"

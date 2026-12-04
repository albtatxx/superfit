@echo off
title Super Fit - Static HTML/CSS/JS
cd /d "%~dp0"
for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":8080 " ^| findstr "LISTENING"') do (
  taskkill /F /PID %%a >nul 2>&1
)
set "PATH=%PATH%;C:\Program Files\nodejs"
start "" /b node server.js
timeout /t 2 /nobreak >nul
start "" http://localhost:8080/
echo Static site running at http://localhost:8080/
echo Keep this window open while browsing.
:loop
timeout /t 60 /nobreak >nul
goto loop

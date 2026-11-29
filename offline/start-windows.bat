@echo off
rem Start SecTools offline on this computer only (http://localhost).
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0serve.ps1"
pause

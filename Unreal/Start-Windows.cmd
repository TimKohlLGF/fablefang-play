@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
  python Tools\start.py
) else (
  py -3 Tools\start.py
)
pause

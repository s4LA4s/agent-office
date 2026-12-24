@echo off
rem Opens the office without a session of Claude Code, for example for the Codex app alone.
title agent-office
echo Opening the office...
powershell -NoProfile -ExecutionPolicy RemoteSigned -File "%~dp0window\frame.ps1" -Open
if not errorlevel 1 exit /b
echo.
echo The office could not open.
echo If you downloaded a ZIP file: right-click it, select Properties, select Unblock and press OK. Then extract it again.
echo If this does not help, write an issue with the text above: https://github.com/s4LA4s/agent-office/issues
pause
exit /b 1

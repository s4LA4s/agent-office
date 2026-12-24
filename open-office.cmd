@echo off
rem Opens the office without a session of Claude Code, for example for the Codex app alone.
powershell -NoProfile -ExecutionPolicy RemoteSigned -WindowStyle Hidden -File "%~dp0window\frame.ps1" -Open

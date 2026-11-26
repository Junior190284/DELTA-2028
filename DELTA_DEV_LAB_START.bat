@echo off
chcp 65001 >nul
title DELTA DEV LAB — ONE-CLICK LAUNCHER
cls
echo ==============================================================================
echo                      DELTA 2028 — LOCAL DEV LAB LAUNCHER
echo ==============================================================================
echo.

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\dev-lab-launcher.ps1" -Action start

pause

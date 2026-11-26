@echo off
chcp 65001 >nul
title DELTA DEV LAB — SAFE RESET
cls
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\dev-lab-launcher.ps1" -Action reset
pause

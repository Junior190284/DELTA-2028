@echo off
chcp 65001 >nul
title DELTA DEV LAB — STOP
cls
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\dev-lab-launcher.ps1" -Action stop
pause

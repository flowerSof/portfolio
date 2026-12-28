@echo off
title Editor de Sofia Flores
cd /d "%~dp0"
node "_editor\servidor.mjs" --abrir
if errorlevel 1 pause

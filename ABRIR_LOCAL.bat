@echo off
setlocal EnableExtensions EnableDelayedExpansion
cd /d "%~dp0"
title FotoMatch Pro - Servidor Local
where node >nul 2>&1
if errorlevel 1 (
  echo [ERRO] Node.js nao encontrado. Execute INSTALAR.bat primeiro.
  pause
  exit /b 1
)
if not exist .env copy /y .env.example .env >nul

set "LAN_IP="
for /f "tokens=2 delims=:" %%A in ('ipconfig ^| findstr /R /C:"IPv4.*:"') do (
  set "CANDIDATE=%%A"
  set "CANDIDATE=!CANDIDATE: =!"
  if not "!CANDIDATE:~0,4!"=="169." if not "!CANDIDATE!"=="127.0.0.1" if not defined LAN_IP set "LAN_IP=!CANDIDATE!"
)
if not defined LAN_IP set "LAN_IP=127.0.0.1"

set "APP_URL=http://%LAN_IP%:5173"
set "RECOVERY_BASE_URL=%APP_URL%/#/reset"

echo.
echo ============================================================
echo  FotoMatch Pro - link para abrir em celulares e computadores
echo  %APP_URL%
echo ============================================================
echo.
echo O link foi copiado. Envie pelo WhatsApp para quem estiver
echo conectado na mesma rede Wi-Fi deste computador.
echo Se o Windows perguntar, permita o Node.js em Redes privadas.
echo %APP_URL%| clip
echo.

start "" "%APP_URL%"
node server.mjs
set ERR=%ERRORLEVEL%
echo.
if not "%ERR%"=="0" echo [ERRO] O servidor encerrou com codigo %ERR%.
echo O console ficara aberto para voce ler qualquer erro.
pause
exit /b %ERR%

@echo off
setlocal
cd /d "%~dp0"
title FotoMatch Pro - Producao
if not exist .env (
  echo [ERRO] Arquivo .env nao encontrado.
  echo Copie .env.production.example para .env e preencha as credenciais.
  pause
  exit /b 1
)
node scripts\production-check.mjs
if errorlevel 1 (
  echo.
  echo [ERRO] Corrija a configuracao antes de iniciar.
  pause
  exit /b 1
)
echo.
echo Iniciando FotoMatch Pro em modo de producao...
node server.mjs
set ERR=%ERRORLEVEL%
echo.
if not "%ERR%"=="0" echo [ERRO] Servidor encerrou com codigo %ERR%.
pause
exit /b %ERR%

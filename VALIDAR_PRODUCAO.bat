@echo off
setlocal
cd /d "%~dp0"
title FotoMatch Pro - Validar Producao
if not exist .env (
  echo [ERRO] Crie .env usando .env.production.example e preencha as credenciais.
  pause
  exit /b 1
)
node scripts\production-check.mjs
if errorlevel 1 (
  echo.
  echo [ERRO] A configuracao ainda nao esta pronta para producao.
  pause
  exit /b 1
)
echo.
echo CONFIGURACAO DE PRODUCAO APROVADA.
pause

@echo off
setlocal
cd /d "%~dp0"
title FotoMatch Pro - Instalacao

echo =============================================
echo        FOTOMATCH PRO - INSTALACAO
echo =============================================
echo.
where node >nul 2>&1
if errorlevel 1 (
  echo [ERRO] Node.js nao foi encontrado.
  echo Instale Node.js 22.5 ou superior e execute este arquivo novamente.
  echo.
  pause
  exit /b 1
)
for /f "tokens=*" %%v in ('node -p "process.versions.node"') do set NODEVER=%%v
echo Node.js encontrado: %NODEVER%
node -e "const v=process.versions.node.split('.').map(Number); if(v[0]<22||(v[0]===22&&v[1]<5)) process.exit(1)"
if errorlevel 1 (
  echo [ERRO] E necessario Node.js 22.5 ou superior.
  pause
  exit /b 1
)
if not exist .env (
  copy /y .env.example .env >nul
  echo Arquivo .env criado a partir do exemplo.
) else (
  echo Arquivo .env ja existe. Nenhuma configuracao foi sobrescrita.
)
if not exist data mkdir data
if not exist uploads mkdir uploads

echo.
echo Verificando codigo...
node scripts\check.mjs
if errorlevel 1 goto :erro

echo.
echo Instalacao concluida. Nenhum npm install e necessario.
echo Agora execute ABRIR_LOCAL.bat.
echo.
pause
exit /b 0
:erro
echo.
echo [ERRO] A verificacao falhou. Leia a mensagem acima.
pause
exit /b 1

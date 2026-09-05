@echo off
setlocal
cd /d "%~dp0"
title FotoMatch Pro - Gerar Release
where node >nul 2>&1 || goto :nonode

echo [1/4] Sintaxe...
node scripts\check.mjs || goto :erro
echo [2/4] Teste ponta a ponta...
node tests\e2e.mjs || goto :erro
echo [3/4] Contrato de interface...
node tests\ui-contract.mjs || goto :erro
echo [4/4] Build...
node scripts\build.mjs || goto :erro

if exist release rmdir /s /q release
mkdir release
xcopy /e /i /y public release\public >nul
xcopy /e /i /y src release\src >nul
xcopy /e /i /y migrations release\migrations >nul
xcopy /e /i /y scripts release\scripts >nul
xcopy /e /i /y docs release\docs >nul
copy /y server.mjs release\server.mjs >nul
copy /y package.json release\package.json >nul
copy /y .env.example release\.env.example >nul
copy /y .env.production.example release\.env.production.example >nul
copy /y README.md release\README.md >nul
copy /y Dockerfile release\Dockerfile >nul
copy /y compose.yaml release\compose.yaml >nul
copy /y .dockerignore release\.dockerignore >nul
copy /y VALIDAR_PRODUCAO.bat release\VALIDAR_PRODUCAO.bat >nul
copy /y INICIAR_PRODUCAO.bat release\INICIAR_PRODUCAO.bat >nul
copy /y ABRIR_LOCAL.bat release\ABRIR_LOCAL.bat >nul
copy /y SUBIR_GITHUB.bat release\SUBIR_GITHUB.bat >nul
copy /y .gitignore release\.gitignore >nul

echo.
echo =============================================
echo RELEASE GERADA: %CD%\release
echo =============================================
echo Antes de colocar no ar, crie o .env de producao e execute VALIDAR_PRODUCAO.bat dentro da release.
pause
exit /b 0
:nonode
echo [ERRO] Node.js nao encontrado.
pause
exit /b 1
:erro
echo [ERRO] A release nao foi gerada porque uma verificacao falhou.
pause
exit /b 1

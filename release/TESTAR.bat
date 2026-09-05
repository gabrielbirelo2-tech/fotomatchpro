@echo off
setlocal
cd /d "%~dp0"
title FotoMatch Pro - Testes
where node >nul 2>&1 || goto :nonode
echo [1/4] Verificando sintaxe...
node scripts\check.mjs || goto :erro
echo.
echo [2/4] Teste ponta a ponta...
node tests\e2e.mjs || goto :erro
echo.
echo [3/4] Contrato da interface...
node tests\ui-contract.mjs || goto :erro
echo.
echo [4/4] Build...
node scripts\build.mjs || goto :erro
echo.
echo TODOS OS TESTES PRINCIPAIS PASSARAM.
pause
exit /b 0
:nonode
echo [ERRO] Node.js nao encontrado.
pause
exit /b 1
:erro
echo.
echo [ERRO] Um teste falhou. Veja a mensagem acima.
pause
exit /b 1

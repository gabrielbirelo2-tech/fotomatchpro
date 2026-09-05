@echo off
setlocal EnableExtensions
cd /d "%~dp0"
title FotoMatch Pro - Enviar ao GitHub

where git >nul 2>&1
if errorlevel 1 (
  echo [ERRO] Git nao encontrado neste computador.
  echo Instale o Git para Windows e execute este arquivo novamente.
  start "" "https://git-scm.com/download/win"
  pause
  exit /b 1
)

echo.
echo ============================================================
echo  FotoMatch Pro - enviar versao ao GitHub
echo  Repositorio: gabrielbirelo2-tech/fotomatchpro
echo ============================================================
echo.
echo Senhas, banco de dados e fotos de clientes nao serao enviados.
echo.

if not exist .git (
  git init || goto :erro
)
git branch -M main || goto :erro

git config user.name "Gabriel Birelo"
git config user.email "Gabrielbirelo6@gmail.com"

git remote get-url origin >nul 2>&1
if errorlevel 1 git remote add origin https://github.com/gabrielbirelo2-tech/fotomatchpro.git
git remote set-url origin https://github.com/gabrielbirelo2-tech/fotomatchpro.git

echo [1/4] Baixando historico atual...
git ls-remote --exit-code --heads origin main >nul 2>&1
if not errorlevel 1 (
  git fetch origin main || goto :erro
  git reset --mixed origin/main || goto :erro
) else (
  echo Repositorio novo detectado. Primeiro envio sera criado agora.
)

echo [2/4] Preparando atualizacao...
git add . || goto :erro

git diff --cached --quiet
if not errorlevel 1 (
  echo Nenhuma alteracao nova encontrada.
  pause
  exit /b 0
)

echo [3/4] Criando versao...
git commit -m "FotoMatch Pro v2.3 - novo visual e pagamento em dinheiro" || goto :erro

echo [4/4] Enviando ao GitHub...
git push -u origin main || goto :erro

echo.
echo ============================================================
echo  PRONTO! FotoMatch Pro enviado ao GitHub.
echo ============================================================
start "" "https://github.com/gabrielbirelo2-tech/fotomatchpro"
pause
exit /b 0

:erro
echo.
echo [ERRO] Nao foi possivel concluir o envio.
echo Leia a mensagem acima. Se o GitHub abrir no navegador,
echo entre na conta gabrielbirelo2-tech e autorize o acesso.
pause
exit /b 1

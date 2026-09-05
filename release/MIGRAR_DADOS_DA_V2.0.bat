@echo off
setlocal EnableExtensions
chcp 65001 >nul
cd /d "%~dp0"

echo ===============================================
echo  FotoMatch Pro v2.1 - Migrar dados da v2.0
echo ===============================================
echo.

set "OLD=..\FotoMatch-Pro-Final-v2.0"
if exist "%OLD%\data" goto found

set /p "OLD=Cole o caminho COMPLETO da pasta antiga FotoMatch-Pro-Final-v2.0: "
if not exist "%OLD%\data" (
  echo.
  echo ERRO: Nao encontrei a pasta data em:
  echo %OLD%
  echo.
  pause
  exit /b 1
)

:found
echo.
echo Copiando banco, fotos e configuracao...
if exist "%OLD%\.env" copy /Y "%OLD%\.env" ".env" >nul
if exist "%OLD%\data" xcopy "%OLD%\data" "data\" /E /I /Y >nul
if exist "%OLD%\uploads" xcopy "%OLD%\uploads" "uploads\" /E /I /Y >nul

echo.
echo Migracao concluida.
echo Seu pedido antigo e suas fotos foram preservados.
echo Agora execute ABRIR_LOCAL.bat nesta pasta v2.1.
echo.
pause

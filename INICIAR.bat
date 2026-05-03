@echo off
chcp 65001 >nul
cls

echo.
echo ════════════════════════════════════════════
echo           DIARIO - Iniciando...
echo ════════════════════════════════════════════
echo.

echo Verificando Python...
python --version

echo.
echo Instalando dependencias...
python -m pip install flask flask-cors --quiet 2>nul

echo.
echo ════════════════════════════════════════════
echo SERVIDOR INICIANDO...
echo.
echo Abra seu navegador em:
echo http://localhost:5000
echo.
echo Para parar, aperte CTRL + C
echo ════════════════════════════════════════════
echo.

timeout /t 2

python app.py

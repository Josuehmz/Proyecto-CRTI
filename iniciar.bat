@echo off
echo Iniciando Del Campo a Tu Mesa...
echo.

echo [1/2] Iniciando backend Go en puerto 8080...
start "Backend - Del Campo" cmd /k "cd /d %~dp0backend && go run main.go"

timeout /t 3 /nobreak >nul

echo [2/2] Iniciando frontend React en puerto 5173...
start "Frontend - Del Campo" cmd /k "cd /d %~dp0frontend && npm run dev"

timeout /t 3 /nobreak >nul

echo.
echo Aplicacion iniciada:
echo   Frontend: http://localhost:5173
echo   API:      http://localhost:8080/api
echo.
start http://localhost:5173

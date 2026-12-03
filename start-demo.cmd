@echo off
rem Double-click to start the API (http://localhost:5080/swagger) and the React app (http://localhost:5173).
cd /d "%~dp0"
start "CampusHub API" cmd /k "cd /d "%~dp0src\CampusHub.Api" && dotnet run"
start "CampusHub Client" cmd /k "cd /d "%~dp0client" && (if not exist node_modules npm install) && npm run dev -- --open"

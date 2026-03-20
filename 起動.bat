@echo off
echo Photo Prompt Generator を起動しています...
start "" wsl -e bash -c "cd /home/tomo/photo-prompt-app && npm run dev"
timeout /t 4 /nobreak > nul
start "" "http://localhost:3000"

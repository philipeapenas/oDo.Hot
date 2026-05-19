@echo off
echo [oDo.Hot] Backup iniciando...
cd /d "%~dp0.."
git add -A
git commit -m "backup: %date% %time%"
git push
echo [oDo.Hot] Backup concluido!
pause

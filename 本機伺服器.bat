@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo 啟動本機伺服器：http://localhost:4173
echo 若要用手機測試，請確認手機與電腦在同一個 Wi-Fi，並改用電腦的區網 IP。
start "" http://localhost:4173
python -m http.server 4173
pause

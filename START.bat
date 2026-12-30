@echo off
title Minje Kim website
cd /d "%~dp0"
start "" http://127.0.0.1:5800
python -m http.server 5800 --bind 127.0.0.1
pause

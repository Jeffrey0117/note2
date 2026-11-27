@echo off
rem note2: start from source (dev mode, reloads on file change). Log: data\note2.log
cd /d "%~dp0"
if not exist data mkdir data
start "" /min cmd /c "npx --yes yarn@1.22.22 watch > data\note2.log 2>&1"

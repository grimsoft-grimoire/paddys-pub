@echo off
cd /d "%~dp0"
echo Open http://127.0.0.1:8766/ in your browser.
echo Keep this window open while comparing with FX.
node serve.mjs
if errorlevel 1 pause

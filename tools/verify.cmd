@echo off
rem Double-click to build, test and smoke-test the whole app. Results go to verify.log.
echo Verifying CampusHub... this takes 2-4 minutes. Results: verify.log
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0verify.ps1"
echo Done. See verify.log in the solution folder.

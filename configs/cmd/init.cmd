@echo off
rem Command Prompt startup, not active until registered as AutoRun. See README.md.
chcp 65001 >nul
doskey ll=dir /a $*
doskey gs=git status -sb

@echo off
echo ==============================================
echo       ShopEZ Stocks GitHub Push Script
echo ==============================================
echo.

:: Initialize Git
echo [*] Initializing Git repository...
git init

:: Add files
echo [*] Staging project files...
git add .

:: Commit
echo [*] Committing files...
git commit -m "Initial commit of ShopEZ Stocks MERN System"

:: Set branch
echo [*] Setting branch to main...
git branch -M main

echo.
echo ----------------------------------------------
echo Please enter your GitHub Repository URL.
echo Example: https://github.com/username/repository.git
echo ----------------------------------------------
set /p repoUrl="URL: "

:: Add remote and push
echo.
echo [*] Linking to remote origin...
git remote remove origin >nul 2>&1
git remote add origin %repoUrl%

echo [*] Pushing project to GitHub...
git push -u origin main

echo.
echo ==============================================
echo Done! Check your GitHub page to see the files.
echo ==============================================
pause

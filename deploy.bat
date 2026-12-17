@echo off
echo ========================================
echo  CCTV Abnormal Behaviour Detection
echo  Deployment Preparation Script
echo ========================================
echo.

echo [1/4] Checking git status...
git -C "%~dp0" status --short

echo.
echo [2/4] Checking if frontend builds...
cd "%~dp0\frontend"
npm run build 2>&1 | tail -5

echo.
echo [3/4] Checking if backend imports...
cd "%~dp0\backend"
python -c "from app.main import app; print('Backend imports OK')"

echo.
echo [4/4] All checks complete!
echo.
echo Next steps:
echo  1. Go to render.com and create a Web Service
echo  2. Connect your GitHub repo
echo  3. Set root directory to "backend"
echo  4. Go to vercel.com and deploy frontend
echo  5. Update API URLs and redeploy
echo.
pause

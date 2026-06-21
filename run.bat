@echo off
echo ===================================================
echo   Menjalankan TradeWise AI (Backend + Frontend)
echo ===================================================

:: Pastikan file .env ada di backend
if not exist "backend\.env" (
    echo [INFO] Membuat file backend\.env dari template .env.example...
    copy backend\.env.example backend\.env >nul
)

:: Jalankan Backend FastAPI di jendela baru
echo [1/2] Menjalankan Backend FastAPI di port 8000...
start "TradeWise AI - Backend FastAPI" cmd /k "cd backend && venv\Scripts\activate && uvicorn main:app --host 127.0.0.1 --port 8000"

:: Jalankan Frontend Next.js di jendela baru
echo [2/2] Menjalankan Frontend Next.js di port 3000...
start "TradeWise AI - Frontend Next.js" cmd /k "cd frontend && npm run dev"

echo ===================================================
echo   Selesai! Silakan buka browser Anda di:
echo   👉 http://localhost:3000
echo ===================================================
pause

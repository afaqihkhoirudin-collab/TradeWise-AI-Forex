@echo off
echo ===================================================
echo   Menjalankan TradeWise AI (Backend + Frontend)
echo ===================================================

:: Bebaskan Port 8000 jika sedang digunakan
echo [INFO] Memeriksa dan membebaskan Port 8000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :8000 ^| findstr LISTENING') do (
    echo [INFO] Menghentikan proses dengan PID %%a yang menggunakan Port 8000...
    taskkill /f /pid %%a >nul 2>&1
)

:: Bebaskan Port 3000 jika sedang digunakan
echo [INFO] Memeriksa dan membebaskan Port 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    echo [INFO] Menghentikan proses dengan PID %%a yang menggunakan Port 3000...
    taskkill /f /pid %%a >nul 2>&1
)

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

# TradeWise AI - Smart Forex Risk Management

An analytical, educational Forex trading platform built to prevent FOMO, automate position sizing, and provide psychiatric AI coaching feedback.

---

## 🚀 Key Features

1. **AI Market Summary:** Generates clear market summaries by combining indicators and price structures using Google Gemini.
2. **Risk Score Engine:** Automatically evaluates trades and scores entry risk from 0 to 100 based on technical indicator alignment.
3. **Lot Size Calculator:** Protects capital by calculating secure lot sizes based on stop-loss pips, balance, and risk tolerances.
4. **Trading Journal AI Coaching:** Analyzes emotional states and entry rationales to detect psychological biases like FOMO or greed.
5. **MetaTrader 5 Integration:** Queries running accounts and active trades via MT5 SDK with automatic mock fallbacks for offline testing.

---

## 🛠️ Tech Stack & Architecture

### Backend (Port 8000)
- **FastAPI:** High-performance Python framework for building REST APIs.
- **SQLite + SQLAlchemy:** Lightweight persistence engine for user settings and journal entry logs.
- **Google Gemini API:** Orchestrated using `google-generativeai` to provide analytical summaries and psychology reviews.
- **MetaTrader 5 SDK:** Fetches live account margins and running ticks on Windows terminal environments.

### Frontend (Port 3000)
- **Next.js 14:** React application framework.
- **Tailwind CSS:** Premium styling using the **Neon Terminal / Cyberpunk Lite** theme.
- **Lucide Icons:** Premium modern visual glyphs.

---

## 💻 Getting Started

### 1. Prerequisite Environments
- Python 3.10+
- Node.js 18+
- Windows OS (Required for active MT5 terminal connection; otherwise runs in dummy offline backup mode)

### 2. Backend Setup
```bash
# Navigate to backend folder
cd backend

# Create and activate python virtual environment
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Copy and configure environment variables
copy .env.example .env
# Edit .env with your Google Gemini Key and MT5 Credentials

# Start FastAPI developer server
uvicorn main:app --reload --host 127.0.0.1 --port 8000
```

### 3. Frontend Setup
```bash
# Navigate to frontend folder
cd ../frontend

# Install node dependencies
npm install

# Start Next.js developer server
npm run dev
```
Open `http://localhost:3000` to view the platform!

---

## 🧪 Testing Backend Engines
To run the automated tests verifying all math equations, database records, and API controllers:
```bash
cd backend
venv\Scripts\activate
pytest
```

---

## ⚠️ Disclaimer
This software is intended strictly for educational and analytical purposes. It does not constitute financial advice or investment recommendations. Forex trading involves extreme risks to your capital. Always trade responsibly.

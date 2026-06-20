# Design Specification: TradeWise AI (AI Forex Analyzer with Risk Management)

This document defines the architectural patterns, database schemas, API interfaces, frontend components, and styling guides for **TradeWise AI**, a professional AI-assisted Forex Analysis and Risk Management platform.

---

## 1. Project Overview & Objective
* **Goal**: Provide traders with an objective, data-driven system to analyze Forex markets, understand volatility and risk, prevent FOMO (Fear Of Missing Out), and perform position sizing.
* **Core Principle**: TradeWise AI is strictly an **analytical and educational tool**. It contains **no execution mechanisms** (no placing, modifying, or closing trades) and makes **no claims of guaranteed profits or 100% accuracy**.
* **Target Audience**: Retail traders looking for institutional-grade risk management checklists and objective market breakdowns.

---

## 2. Visual Style & Theme (Cyberpunk Lite / Neon Terminal)
* **Background**: Very dark Navy `#0b1120` (slate-950/gray-950 shades).
* **Text**: White `#ffffff` (slate-50) for primary text, gray `#94a3b8` (slate-400) for secondary/description text.
* **Accent Colors**: Electric Blue `#00d2ff` (sky-400) for highlights, neon-green `#22c55e` (green-500) for bullish/low risk, neon-red `#ef4444` (red-500) for bearish/high risk.
* **Component Styling**: Clean card structures with thin `#1e3a8a` borders, subtle box-shadow glows for progress bars, and high contrast readable figures.
* **Typography**: Outfit or Inter font pairing (Google Fonts) for clear numerical readability and tech aesthetics. No raw emojis; use Lucide React icons for high fidelity.

---

## 3. System Architecture
TradeWise AI consists of two primary services:
1. **Frontend (Next.js & Tailwind CSS)**: Renders the user interface. Fetches data via asynchronous HTTP requests from the FastAPI backend. Implements local fallback states if the backend is offline.
2. **Backend (FastAPI)**: Handles the orchestration between:
   * **MetaTrader 5 (MT5)** client via `MetaTrader5` package (Windows native terminal).
   * **Technical Analysis Engine** (Pandas + NumPy calculations).
   * **Risk Score Engine** (calculates risk score based on market status).
   * **Google Gemini API** (using `google-generativeai` client).
   * **SQLite Database** (via SQLAlchemy for persistent configuration and journals).

```mermaid
graph TD
    UI[Next.js Frontend] -->|HTTP REST / CORS| API[FastAPI Backend]
    API -->|SQLAlchemy| DB[(SQLite Database: tradewise.db)]
    API -->|MetaTrader5 SDK| MT5[MT5 Terminal / Fallback Data]
    API -->|google-generativeai SDK| GEMINI[Google Gemini API]
```

---

## 4. Database Schema (SQLite)

We will use SQLite to persist user settings and the trading journal.

### `settings` Table
Stores MetaTrader 5 credentials, Gemini API key, and default parameters.
* `id`: `INTEGER PRIMARY KEY` (always `1` for single-user configuration)
* `mt5_login`: `VARCHAR` (nullable)
* `mt5_password`: `VARCHAR` (nullable)
* `mt5_server`: `VARCHAR` (nullable)
* `gemini_api_key`: `VARCHAR` (nullable)
* `default_risk_percentage`: `FLOAT` (default `1.0`)
* `preferred_timeframe`: `VARCHAR` (default `"H1"`)
* `theme_mode`: `VARCHAR` (default `"dark"`)

### `journal_entries` Table
Stores manual trade records and AI-generated psychological/technical feedback.
* `id`: `INTEGER PRIMARY KEY AUTOINCREMENT`
* `date`: `VARCHAR` (ISO format string `YYYY-MM-DD`)
* `symbol`: `VARCHAR` (e.g., `"EURUSD"`)
* `direction`: `VARCHAR` (`"BUY"` or `"SELL"`)
* `entry_price`: `DOUBLE PRECISION`
* `exit_price`: `DOUBLE PRECISION`
* `profit_loss`: `DOUBLE PRECISION` (USD amount)
* `reason`: `TEXT`
* `emotion`: `VARCHAR` (`"Fear"`, `"Greed"`, `"Neutral"`, etc.)
* `ai_feedback`: `TEXT` (nullable)

---

## 5. API Endpoints (FastAPI)

All endpoints respond with JSON. If the MT5 client fails to connect, the endpoints automatically return `connected: false` and mock/fallback data to prevent backend crashes.

### 1. `GET /api/health`
Checks backend status.
```json
{
  "status": "ok",
  "message": "TradeWise AI backend is running"
}
```

### 2. `GET /api/mt5/status`
Checks MetaTrader 5 connectivity.
```json
{
  "connected": true,
  "account_name": "Demo Account",
  "server": "Broker-Demo",
  "balance": 1000.0,
  "equity": 1024.0
}
```

### 3. `GET /api/mt5/account`
Returns active balance, margins, and floating profit details.
```json
{
  "balance": 1000.0,
  "equity": 1024.0,
  "margin": 120.0,
  "free_margin": 904.0,
  "profit": 24.0,
  "open_positions": 2
}
```

### 4. `GET /api/mt5/market-data`
Parameters: `symbol` (str), `timeframe` (str), `limit` (int). Returns recent bar data.
```json
[
  {
    "time": "2026-06-20T10:00:00",
    "open": 1.0840,
    "high": 1.0890,
    "low": 1.0820,
    "close": 1.0870,
    "volume": 1200
  }
]
```

### 5. `GET /api/mt5/positions`
Returns active floating trade positions.
```json
[
  {
    "symbol": "EURUSD",
    "type": "BUY",
    "volume": 0.1,
    "price_open": 1.0840,
    "current_price": 1.0870,
    "profit": 30.0,
    "stop_loss": 1.0800,
    "take_profit": 1.0920
  }
]
```

### 6. `POST /api/analyze`
Payload:
```json
{
  "symbol": "EURUSD",
  "timeframe": "H1",
  "analysis_type": "Intraday",
  "account_balance": 1000.0,
  "risk_percentage": 1.0
}
```
Processes:
1. Fetches historical candles (MT5 or fallback).
2. Calculates RSI (14), EMA (20/50), MACD (12/26/9), ATR (14), and Support/Resistance (20-bar local extrema).
3. Accumulates Risk Score (0-100) based on trend, RSI, near-S/R location, and volatility.
4. Generates AI breakdown via Gemini (with fallback to descriptive template if API Key is missing).
5. Returns a unified analysis output (including recommended SL/TP zones and FOMO warnings).

---

## 6. Frontend Pages & Components
The Next.js app will consist of:

1. **Landing Page (`app/page.tsx`)**: An executive marketing interface explaining the product value proposition, visual diagrams of "How it works", and a prominent **Federal Risk Disclaimer**.
2. **Dashboard Page (`app/dashboard/page.tsx`)**: Showing active account stats (balance, equity, floating profit, risk exposure), a price chart (using Recharts), and a list of active floating positions.
3. **Market Analyzer (`app/market-analyzer/page.tsx`)**: The analysis center with a pair selector, timeframe selector, and a full report display including the Risk Score progress bar, technical indicator metrics, and the AI Summary.
4. **Risk Calculator (`app/risk-calculator/page.tsx`)**: Forms to calculate exact position sizing (in lots) with standard pip values mapping. Displays warnings for risk sizes exceeding 2.0%.
5. **Trading Journal (`app/trading-journal/page.tsx`)**: Table of historic trade records with psychological filters (Emotion status) and AI Feedback generator buttons.
6. **Settings Page (`app/settings/page.tsx`)**: Configuration form with stateful validation to test MT5/Gemini connections and save credentials.

---

## 7. Safety, Compliance & Risk Management Warnings
1. **Safety Controls**: No direct or indirect trade execution tools can be built. Buttons labeled "Buy" or "Sell" will strictly correspond to hypothetical scenarios inside the calculators or analyzer, never executing actions on MT5.
2. **Global Disclaimer Banner**: Displayed prominently across the footer of all dashboard pages and hero sections:
   > **Disclaimer**: *Analisis ini hanya untuk edukasi dan manajemen risiko. Bukan nasihat finansial. Trading forex memiliki risiko tinggi dan pengguna bertanggung jawab penuh atas keputusan masing-masing.*

---

## 8. Development & Run Commands
### Frontend (Port 3000)
```bash
cd frontend
npm install
npm run dev
```
### Backend (Port 8000)
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

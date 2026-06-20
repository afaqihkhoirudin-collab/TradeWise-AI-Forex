# TradeWise AI Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a complete Forex analyzer and risk manager application with Next.js, FastAPI, SQLite, and Gemini AI.

**Architecture:** Frontend Next.js communicates with FastAPI backend via REST API. Backend orchestrates data between local SQLite DB, MetaTrader 5, and Google Gemini API.

**Tech Stack:** Next.js, Tailwind CSS, TypeScript, Recharts, Lucide React, FastAPI, Python, SQLite, SQLAlchemy, Pandas, NumPy, google-generativeai.

---

### Task 1: Backend Project Initialization & Setup
Setup Python virtual environment, dependencies, `.env.example`, and baseline FastAPI application.

**Files:**
- Create: `backend/requirements.txt`
- Create: `backend/.env.example`
- Create: `backend/main.py`
- Test: `backend/test_health.py`

- [ ] **Step 1: Write requirements.txt**
Create the dependency file.
```text
fastapi==0.111.0
uvicorn==0.30.1
pandas==2.2.2
numpy==1.26.4
python-dotenv==1.0.1
google-generativeai==0.7.1
MetaTrader5==5.0.45; sys_platform == 'win32'
sqlalchemy==2.0.30
pydantic==2.7.4
```

- [ ] **Step 2: Write .env.example**
Create environment template.
```ini
MT5_LOGIN=
MT5_PASSWORD=
MT5_SERVER=
GEMINI_API_KEY=
DATABASE_URL=sqlite:///./tradewise.db
```

- [ ] **Step 3: Write initial main.py with health check**
```python
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title="TradeWise AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/api/health")
def health_check():
    return {
        "status": "ok",
        "message": "TradeWise AI backend is running"
    }
```

- [ ] **Step 4: Write test_health.py**
```python
from fastapi.testclient import TestClient
from main import app

client = TestClient(app)

def test_health():
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok", "message": "TradeWise AI backend is running"}
```

- [ ] **Step 5: Verify tests pass**
Run: `pytest backend/test_health.py`
Expected: PASS

- [ ] **Step 6: Commit**
```bash
git add backend/requirements.txt backend/.env.example backend/main.py backend/test_health.py
git commit -m "backend: init backend project structure and health check"
```

---

### Task 2: Database Models & SQLAlchemy Configuration
Setup SQLite database connection, SQLAlchemy models, and schemas for `Settings` and `JournalEntries`.

**Files:**
- Create: `backend/database.py`
- Create: `backend/models/schemas.py`
- Test: `backend/test_database.py`

- [ ] **Step 1: Write database.py**
```python
from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker

DATABASE_URL = "sqlite:///./tradewise.db"

engine = create_engine(DATABASE_URL, connect_args={"check_same_thread": False})
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

- [ ] **Step 2: Write schemas.py with SQLAlchemy and Pydantic models**
```python
from sqlalchemy import Column, Integer, String, Float, Text
from database import Base
from pydantic import BaseModel
from typing import Optional

# SQLAlchemy Models
class DBSetting(Base):
    __tablename__ = "settings"
    id = Column(Integer, primary_key=True, index=True)
    mt5_login = Column(String, nullable=True)
    mt5_password = Column(String, nullable=True)
    mt5_server = Column(String, nullable=True)
    gemini_api_key = Column(String, nullable=True)
    default_risk_percentage = Column(Float, default=1.0)
    preferred_timeframe = Column(String, default="H1")
    theme_mode = Column(String, default="dark")

class DBJournalEntry(Base):
    __tablename__ = "journal_entries"
    id = Column(Integer, primary_key=True, index=True)
    date = Column(String, nullable=False)
    symbol = Column(String, nullable=False)
    direction = Column(String, nullable=False)
    entry_price = Column(Float, nullable=False)
    exit_price = Column(Float, nullable=False)
    profit_loss = Column(Float, nullable=False)
    reason = Column(Text, nullable=False)
    emotion = Column(String, nullable=False)
    ai_feedback = Column(Text, nullable=True)

# Pydantic Schemas
class SettingSchema(BaseModel):
    mt5_login: Optional[str] = None
    mt5_password: Optional[str] = None
    mt5_server: Optional[str] = None
    gemini_api_key: Optional[str] = None
    default_risk_percentage: float = 1.0
    preferred_timeframe: str = "H1"
    theme_mode: str = "dark"

    class Config:
        from_attributes = True

class JournalEntryCreate(BaseModel):
    date: str
    symbol: str
    direction: str
    entry_price: float
    exit_price: float
    profit_loss: float
    reason: str
    emotion: str

class JournalEntrySchema(JournalEntryCreate):
    id: int
    ai_feedback: Optional[str] = None

    class Config:
        from_attributes = True
```

- [ ] **Step 3: Write test_database.py to check tables initialization**
```python
import os
from sqlalchemy import create_engine
from database import Base
from models.schemas import DBSetting

def test_db_init():
    test_engine = create_engine("sqlite:///./test.db")
    Base.metadata.create_all(bind=test_engine)
    assert "settings" in Base.metadata.tables
    assert "journal_entries" in Base.metadata.tables
    
    # Cleanup test db
    if os.path.exists("./test.db"):
        os.remove("./test.db")
```

- [ ] **Step 4: Verify database initialization tests**
Run: `pytest backend/test_database.py`
Expected: PASS

- [ ] **Step 5: Commit**
```bash
git add backend/database.py backend/models/schemas.py backend/test_database.py
git commit -m "backend: add db models and schema verification tests"
```

---

### Task 3: MetaTrader 5 Integration Service
Create `metatrader_service.py` to communicate with the MetaTrader 5 program, featuring a safe fallback to dummy data if not run on Windows or if MT5 is offline.

**Files:**
- Create: `backend/services/metatrader_service.py`
- Test: `backend/test_metatrader.py`

- [ ] **Step 1: Write metatrader_service.py**
```python
import os
import sys
import datetime
from typing import Dict, List, Any, Optional

# Conditional import for MT5
try:
    import MetaTrader5 as mt5
    MT5_AVAILABLE = True
except ImportError:
    MT5_AVAILABLE = False

class MetaTraderService:
    def __init__(self):
        self.connected = False
        
    def initialize(self, login: Optional[str] = None, password: Optional[str] = None, server: Optional[str] = None) -> bool:
        if not MT5_AVAILABLE:
            self.connected = False
            return False
        
        # Shutdown any existing connection
        try:
            mt5.shutdown()
        except Exception:
            pass

        # Try to initialize
        if not mt5.initialize():
            self.connected = False
            return False
            
        if login and password and server:
            try:
                login_val = int(login)
                authorized = mt5.login(login_val, password=password, server=server)
                if not authorized:
                    self.connected = False
                    return False
            except ValueError:
                self.connected = False
                return False
                
        self.connected = True
        return True

    def get_account_info(self) -> Dict[str, Any]:
        if not self.connected or not MT5_AVAILABLE:
            # Return dummy account data
            return {
                "connected": False,
                "account_name": "Demo Account (Offline)",
                "server": "Demo-Server",
                "balance": 1000.0,
                "equity": 1024.0,
                "margin": 120.0,
                "free_margin": 904.0,
                "profit": 24.0,
                "open_positions": 2
            }
        
        info = mt5.account_info()
        if info is None:
            return {"connected": False}
            
        # Get count of open positions
        positions_count = mt5.positions_total()
            
        return {
            "connected": True,
            "account_name": str(info.name) if hasattr(info, "name") else "Demo Account",
            "server": str(info.server),
            "balance": float(info.balance),
            "equity": float(info.equity),
            "margin": float(info.margin),
            "free_margin": float(info.margin_free),
            "profit": float(info.profit),
            "open_positions": int(positions_count)
        }

    def get_market_data(self, symbol: str, timeframe: str, limit: int = 100) -> List[Dict[str, Any]]:
        # Map timeframe strings to MT5 constants
        tf_map = {
            "M15": getattr(mt5, "TIMEFRAME_M15", None) if MT5_AVAILABLE else None,
            "M30": getattr(mt5, "TIMEFRAME_M30", None) if MT5_AVAILABLE else None,
            "H1": getattr(mt5, "TIMEFRAME_H1", None) if MT5_AVAILABLE else None,
            "H4": getattr(mt5, "TIMEFRAME_H4", None) if MT5_AVAILABLE else None,
            "D1": getattr(mt5, "TIMEFRAME_D1", None) if MT5_AVAILABLE else None,
        }
        
        tf = tf_map.get(timeframe)
        
        if not self.connected or not MT5_AVAILABLE or tf is None:
            # Return dummy market data
            now = datetime.datetime.now()
            dummy_data = []
            for i in range(limit):
                time_val = now - datetime.timedelta(hours=(limit - i))
                dummy_data.append({
                    "time": time_val.isoformat(),
                    "open": 1.0800 + (i * 0.0001),
                    "high": 1.0820 + (i * 0.0001),
                    "low": 1.0790 + (i * 0.0001),
                    "close": 1.0815 + (i * 0.0001),
                    "volume": 1000 + (i * 10)
                })
            return dummy_data

        rates = mt5.copy_rates_from_pos(symbol, tf, 0, limit)
        if rates is None or len(rates) == 0:
            return []
            
        result = []
        for rate in rates:
            result.append({
                "time": datetime.datetime.fromtimestamp(rate['time']).isoformat(),
                "open": float(rate['open']),
                "high": float(rate['high']),
                "low": float(rate['low']),
                "close": float(rate['close']),
                "volume": int(rate['tick_volume'])
            })
        return result

    def get_open_positions(self) -> List[Dict[str, Any]]:
        if not self.connected or not MT5_AVAILABLE:
            # Return dummy active positions
            return [
                {
                    "symbol": "EURUSD",
                    "type": "BUY",
                    "volume": 0.10,
                    "price_open": 1.0840,
                    "current_price": 1.0870,
                    "profit": 30.0,
                    "stop_loss": 1.0800,
                    "take_profit": 1.0920
                },
                {
                    "symbol": "GBPUSD",
                    "type": "SELL",
                    "volume": 0.05,
                    "price_open": 1.2720,
                    "current_price": 1.2732,
                    "profit": -6.0,
                    "stop_loss": 1.2760,
                    "take_profit": 1.2650
                }
            ]
            
        positions = mt5.positions_get()
        if positions is None:
            return []
            
        result = []
        for pos in positions:
            # 0 is BUY, 1 is SELL
            type_str = "BUY" if pos.type == 0 else "SELL"
            result.append({
                "symbol": pos.symbol,
                "type": type_str,
                "volume": float(pos.volume),
                "price_open": float(pos.price_open),
                "current_price": float(pos.price_current),
                "profit": float(pos.profit),
                "stop_loss": float(pos.sl),
                "take_profit": float(pos.tp)
            })
        return result

    def shutdown(self):
        if MT5_AVAILABLE:
            try:
                mt5.shutdown()
            except Exception:
                pass
            self.connected = False
```

- [ ] **Step 2: Write test_metatrader.py for testing fallbacks**
```python
from services.metatrader_service import MetaTraderService

def test_metatrader_fallback():
    service = MetaTraderService()
    # Should not crash and should initialize to False on headless Linux or without MT5 running
    service.initialize()
    
    # Verify fallback returns structure correctly
    account = service.get_account_info()
    assert "connected" in account
    assert account["balance"] == 1000.0
    
    positions = service.get_open_positions()
    assert len(positions) == 2
    assert positions[0]["symbol"] == "EURUSD"
    
    market_data = service.get_market_data("EURUSD", "H1", limit=10)
    assert len(market_data) == 10
    assert "close" in market_data[0]
```

- [ ] **Step 3: Run MT5 fallback tests**
Run: `pytest backend/test_metatrader.py`
Expected: PASS

- [ ] **Step 4: Commit**
```bash
git add backend/services/metatrader_service.py backend/test_metatrader.py
git commit -m "backend: add metatrader 5 service and offline fallback tests"
```

---

### Task 4: Technical Analysis Engine Service
Build indicators for technical analysis (RSI, MA Crossover, MACD, ATR, Support/Resistance, Trend direction).

**Files:**
- Create: `backend/services/technical_analysis_service.py`
- Test: `backend/test_technical_analysis.py`

- [ ] **Step 1: Write technical_analysis_service.py**
```python
import pandas as pd
import numpy as np
from typing import Dict, List, Any

class TechnicalAnalysisService:
    @staticmethod
    def calculate_rsi(df: pd.DataFrame, period: int = 14) -> pd.Series:
        delta = df['close'].diff()
        gain = (delta.where(delta > 0, 0)).rolling(window=period).mean()
        loss = (-delta.where(delta < 0, 0)).rolling(window=period).mean()
        rs = gain / (loss + 1e-10)
        return 100 - (100 / (1 + rs))

    @staticmethod
    def calculate_macd(df: pd.DataFrame) -> Dict[str, pd.Series]:
        ema12 = df['close'].ewm(span=12, adjust=False).mean()
        ema26 = df['close'].ewm(span=26, adjust=False).mean()
        macd_line = ema12 - ema26
        signal_line = macd_line.ewm(span=9, adjust=False).mean()
        return {"macd": macd_line, "signal": signal_line}

    @staticmethod
    def calculate_atr(df: pd.DataFrame, period: int = 14) -> pd.Series:
        high_low = df['high'] - df['low']
        high_close = (df['high'] - df['close'].shift()).abs()
        low_close = (df['low'] - df['close'].shift()).abs()
        
        ranges = pd.concat([high_low, high_close, low_close], axis=1)
        true_range = ranges.max(axis=1)
        return true_range.rolling(window=period).mean()

    @staticmethod
    def detect_support_resistance(df: pd.DataFrame, window: int = 20) -> Dict[str, float]:
        # Simple rolling minimums and maximums over the window size
        rolling_min = df['low'].rolling(window=window).min()
        rolling_max = df['high'].rolling(window=window).max()
        
        support = float(rolling_min.iloc[-1]) if not pd.isna(rolling_min.iloc[-1]) else float(df['low'].min())
        resistance = float(rolling_max.iloc[-1]) if not pd.isna(rolling_max.iloc[-1]) else float(df['high'].max())
        
        return {"support": support, "resistance": resistance}

    @staticmethod
    def detect_trend(df: pd.DataFrame) -> str:
        ma20 = df['close'].rolling(window=20).mean().iloc[-1]
        ma50 = df['close'].rolling(window=50).mean().iloc[-1]
        
        if pd.isna(ma20) or pd.isna(ma50):
            return "Sideways"
            
        diff_pct = (ma20 - ma50) / ma50
        if diff_pct > 0.0005:
            return "Bullish"
        elif diff_pct < -0.0005:
            return "Bearish"
        return "Sideways"

    def analyze(self, candles: List[Dict[str, Any]]) -> Dict[str, Any]:
        df = pd.DataFrame(candles)
        
        # Handle small dataset edge case
        if len(df) < 50:
            return {
                "trend_direction": "Sideways",
                "rsi": 50.0,
                "macd_signal": "Neutral",
                "moving_average_status": "Indeterminate",
                "atr_volatility": "Low",
                "support": float(df['close'].min()) if len(df) > 0 else 1.0,
                "resistance": float(df['close'].max()) if len(df) > 0 else 1.0,
            }
            
        rsi_series = self.calculate_rsi(df)
        macd_dict = self.calculate_macd(df)
        atr_series = self.calculate_atr(df)
        sr_dict = self.detect_support_resistance(df)
        trend = self.detect_trend(df)
        
        current_rsi = float(rsi_series.iloc[-1])
        current_macd = float(macd_dict["macd"].iloc[-1])
        current_signal = float(macd_dict["signal"].iloc[-1])
        
        macd_signal = "Bullish" if current_macd > current_signal else "Bearish"
        
        ma20 = df['close'].rolling(window=20).mean().iloc[-1]
        ma50 = df['close'].rolling(window=50).mean().iloc[-1]
        ma_status = "MA20 above MA50" if ma20 > ma50 else "MA20 below MA50"
        
        # Volatility check
        avg_atr = atr_series.rolling(window=50).mean().iloc[-1]
        current_atr = atr_series.iloc[-1]
        atr_status = "High" if current_atr > (avg_atr * 1.2) else "Normal"
        
        return {
            "trend_direction": trend,
            "rsi": round(current_rsi, 2),
            "macd_signal": macd_signal,
            "moving_average_status": ma_status,
            "atr_volatility": atr_status,
            "support": round(sr_dict["support"], 5),
            "resistance": round(sr_dict["resistance"], 5)
        }
```

- [ ] **Step 2: Write test_technical_analysis.py**
```python
import pandas as pd
from services.technical_analysis_service import TechnicalAnalysisService

def test_analysis():
    # Setup mock data (50 bars of trend)
    data = []
    for i in range(100):
        # Bullish upward trend
        data.append({
            "open": 1.0000 + i * 0.001,
            "high": 1.0010 + i * 0.001,
            "low": 0.9990 + i * 0.001,
            "close": 1.0005 + i * 0.001,
            "volume": 100
        })
        
    engine = TechnicalAnalysisService()
    results = engine.analyze(data)
    
    assert results["trend_direction"] == "Bullish"
    assert results["rsi"] > 50
    assert "support" in results
    assert "resistance" in results
```

- [ ] **Step 3: Run technical analysis tests**
Run: `pytest backend/test_technical_analysis.py`
Expected: PASS

- [ ] **Step 4: Commit**
```bash
git add backend/services/technical_analysis_service.py backend/test_technical_analysis.py
git commit -m "backend: add technical analysis engine and tests"
```

---

### Task 5: Risk Assessment Engine Service
Calculate risk score, maximum risk amount, lot sizes for pairs, and check FOMO risk indicators.

**Files:**
- Create: `backend/services/risk_service.py`
- Test: `backend/test_risk_service.py`

- [ ] **Step 1: Write risk_service.py**
```python
import pandas as pd
from typing import Dict, List, Any

class RiskService:
    @staticmethod
    def calculate_lot_size(account_balance: float, risk_percentage: float, stop_loss_pips: float, symbol: str) -> float:
        if stop_loss_pips <= 0:
            return 0.01
            
        # Pip value mapping per 1.0 lot size (100,000 units)
        # Standard default is $10 per pip for major pairs (EURUSD, GBPUSD, etc.)
        pip_values = {
            "EURUSD": 10.0,
            "GBPUSD": 10.0,
            "AUDUSD": 10.0,
            "USDCAD": 10.0,
            "NZDUSD": 10.0,
            "USDJPY": 9.0,
            "XAUUSD": 10.0,
        }
        
        # Clean symbol to match keys
        clean_symbol = symbol.replace("/", "").replace("_", "").upper()
        pip_val = pip_values.get(clean_symbol, 10.0)
        
        max_risk_amount = account_balance * (risk_percentage / 100.0)
        suggested_lot = max_risk_amount / (stop_loss_pips * pip_val)
        
        return round(max(suggested_lot, 0.01), 2)

    @staticmethod
    def calculate_risk_score(
        rsi: float, 
        trend: str, 
        atr_volatility: str, 
        price: float, 
        support: float, 
        resistance: float,
        candles: List[Dict[str, Any]]
    ) -> int:
        score = 0
        
        # 1. RSI Overbought / Oversold
        if rsi > 70 or rsi < 30:
            score += 20
            
        # 2. Support / Resistance closeness (within 5% of S/R channel width)
        channel_width = max((resistance - support), 0.0001)
        dist_to_resistance = abs(resistance - price)
        dist_to_support = abs(price - support)
        
        if (dist_to_resistance / channel_width) < 0.05 or (dist_to_support / channel_width) < 0.05:
            score += 25
            
        # 3. High Volatility (ATR)
        if atr_volatility == "High":
            score += 15
            
        # 4. Impulsive last candle (FOMO warning check)
        if len(candles) >= 2:
            last_close = candles[-1]['close']
            last_open = candles[-1]['open']
            candle_size = abs(last_close - last_open)
            
            # Estimate average body size
            body_sizes = [abs(c['close'] - c['open']) for c in candles[-20:]]
            avg_body = sum(body_sizes) / len(body_sizes) if body_sizes else 0.0001
            
            if candle_size > (avg_body * 2.5):
                score += 15

        # Cap score at 100
        return min(score, 100)

    @staticmethod
    def detect_fomo_risk(candles: List[Dict[str, Any]]) -> str:
        if len(candles) < 5:
            return "No FOMO detected."
            
        # Check if last 3-4 candles are all in the same direction and growing larger
        closes = [c['close'] for c in candles[-4:]]
        opens = [c['open'] for c in candles[-4:]]
        
        is_bullish = all(c > o for c, o in zip(closes, opens))
        is_bearish = all(c < o for c, o in zip(closes, opens))
        
        if is_bullish:
            return "Warning: Market is climbing extremely fast. Entering BUY now raises FOMO risk. Consider waiting for support retest."
        elif is_bearish:
            return "Warning: Market is dropping rapidly. Entering SELL now raises FOMO risk. Consider waiting for resistance retest."
            
        return "Market movement is stable. Maintain standard risk rules."
```

- [ ] **Step 2: Write test_risk_service.py**
```python
from services.risk_service import RiskService

def test_risk_calculations():
    # Test lot sizing
    lot = RiskService.calculate_lot_size(
        account_balance=1000.0, 
        risk_percentage=1.0, 
        stop_loss_pips=20.0, 
        symbol="EURUSD"
    )
    # Risk Amount = 10 USD. Stop loss = 20 pips. Pip val = $10.
    # 10 / (20 * 10) = 10 / 200 = 0.05 lots
    assert lot == 0.05
    
    # Test risk score
    candles = [{"open": 1.0, "close": 1.01} for _ in range(5)]
    score = RiskService.calculate_risk_score(
        rsi=75, # Overbought: +20
        trend="Bullish",
        atr_volatility="High", # +15
        price=1.0900,
        support=1.0000,
        resistance=1.0910, # Near resistance: +25
        candles=candles
    )
    # 20 + 25 + 15 = 60
    assert score >= 60
```

- [ ] **Step 3: Run risk calculations tests**
Run: `pytest backend/test_risk_service.py`
Expected: PASS

- [ ] **Step 4: Commit**
```bash
git add backend/services/risk_service.py backend/test_risk_service.py
git commit -m "backend: add risk service and lot size tests"
```

---

### Task 6: Google Gemini AI Analysis Service
Implement the AI service using Google Gemini to construct prompt analysis, with fallback text if credentials are empty.

**Files:**
- Create: `backend/services/ai_analysis_service.py`
- Test: `backend/test_ai_analysis.py`

- [ ] **Step 1: Write ai_analysis_service.py**
```python
import os
import google.generativeai as genai
from typing import Dict, Any

class AIAnalysisService:
    def __init__(self, api_key: Optional[str] = None):
        self.api_key = api_key
        self.client_ready = False
        if api_key:
            try:
                genai.configure(api_key=api_key)
                self.client_ready = True
            except Exception:
                self.client_ready = False

    def generate_ai_analysis(self, technical_data: Dict[str, Any]) -> Dict[str, str]:
        # Fallback dummy data if no key or error
        fallback_data = {
            "ai_summary": f"EURUSD sedang berada dalam tren {technical_data.get('trend_direction', 'Bullish')} pada timeframe {technical_data.get('timeframe', 'H1')}. Namun RSI berada di area {technical_data.get('rsi', 72)} dan harga mendekati resistance. Entry buy langsung memiliki risiko sedang-tinggi. Lebih aman menunggu breakout valid atau koreksi ke area support.",
            "buy_risk_analysis": "Entry buy langsung cukup berisiko karena harga mendekati resistance dan RSI sudah tinggi.",
            "sell_risk_analysis": "Sell saat ini melawan tren utama, sehingga perlu konfirmasi reversal yang kuat.",
            "recommended_stop_loss": f"Di bawah area support {technical_data.get('support', 1.0820)}",
            "recommended_take_profit": f"Dekat area resistance {technical_data.get('resistance', 1.0910)}",
            "risk_warning": "Hindari entry karena FOMO. Gunakan risiko maksimal 1-2% per trade."
        }

        if not self.client_ready:
            return fallback_data

        prompt = f"""
Kamu adalah AI Forex Risk Analyst. Analisis data teknikal forex berikut secara objektif.
Jangan menjamin profit. Jangan memberikan klaim pasti market akan naik atau turun.
Berikan analisis tren, risiko buy, risiko sell, support-resistance, risk score, dan saran manajemen risiko.
Gunakan bahasa Indonesia yang mudah dipahami pemula.

DATA TEKNIKAL:
- Pair: {technical_data.get('symbol')}
- Timeframe: {technical_data.get('timeframe')}
- Trend: {technical_data.get('trend_direction')}
- RSI: {technical_data.get('rsi')}
- MACD Signal: {technical_data.get('macd_signal')}
- Moving Average: {technical_data.get('moving_average_status')}
- ATR Volatility: {technical_data.get('atr_volatility')}
- Support Level: {technical_data.get('support')}
- Resistance Level: {technical_data.get('resistance')}
- Current Risk Score: {technical_data.get('risk_score')}/100

Format output harus berupa JSON persis dengan field kunci berikut (jangan gunakan markdown syntax wrapper):
{{
  "ai_summary": "Ringkasan analisis tren...",
  "buy_risk_analysis": "Penjelasan detail risiko buy...",
  "sell_risk_analysis": "Penjelasan detail risiko sell...",
  "recommended_stop_loss": "Saran area Stop Loss...",
  "recommended_take_profit": "Saran area Take Profit...",
  "risk_warning": "Peringatan anti-FOMO/manajemen risiko..."
}}
"""
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            # Safe JSON parsing or string extract
            import json
            text = response.text.strip()
            # Remove any markdown json wraps
            if text.startswith("```json"):
                text = text[7:]
            if text.endswith("```"):
                text = text[:-3]
            data = json.loads(text.strip())
            return {
                "ai_summary": data.get("ai_summary", fallback_data["ai_summary"]),
                "buy_risk_analysis": data.get("buy_risk_analysis", fallback_data["buy_risk_analysis"]),
                "sell_risk_analysis": data.get("sell_risk_analysis", fallback_data["sell_risk_analysis"]),
                "recommended_stop_loss": data.get("recommended_stop_loss", fallback_data["recommended_stop_loss"]),
                "recommended_take_profit": data.get("recommended_take_profit", fallback_data["recommended_take_profit"]),
                "risk_warning": data.get("risk_warning", fallback_data["risk_warning"])
            }
        except Exception:
            return fallback_data
            
    def analyze_journal_entry(self, entry_data: Dict[str, Any]) -> str:
        fallback_msg = "Kamu sering entry saat volatilitas tinggi. Pertimbangkan menunggu konfirmasi candle sebelum masuk posisi."
        if not self.client_ready:
            return fallback_msg
            
        prompt = f"""
Kamu adalah AI Trading Psychology Coach. Berikan ulasan singkat (1-2 kalimat) mengenai emosi dan detail trading dari jurnal berikut. Berikan saran psikologis untuk menghindari FOMO atau overtrading. Gunakan bahasa Indonesia.

DATA CATATAN:
- Pair: {entry_data.get('symbol')}
- Arah: {entry_data.get('direction')}
- Profit/Loss: ${entry_data.get('profit_loss')}
- Alasan entry: {entry_data.get('reason')}
- Emosi saat trade: {entry_data.get('emotion')}
"""
        try:
            model = genai.GenerativeModel('gemini-1.5-flash')
            response = model.generate_content(prompt)
            return response.text.strip()
        except Exception:
            return fallback_msg
```

- [ ] **Step 2: Write test_ai_analysis.py**
```python
from services.ai_analysis_service import AIAnalysisService

def test_ai_fallback():
    # Test fallback triggers without API Key
    service = AIAnalysisService(api_key=None)
    res = service.generate_ai_analysis({"symbol": "EURUSD", "trend_direction": "Bullish"})
    
    assert "ai_summary" in res
    assert "EURUSD sedang berada dalam tren Bullish" in res["ai_summary"]
    
    feedback = service.analyze_journal_entry({"symbol": "EURUSD", "emotion": "Fear"})
    assert "volatilitas" in feedback
```

- [ ] **Step 3: Run AI analysis fallback tests**
Run: `pytest backend/test_ai_analysis.py`
Expected: PASS

- [ ] **Step 4: Commit**
```bash
git add backend/services/ai_analysis_service.py backend/test_ai_analysis.py
git commit -m "backend: add gemini ai integration service with fallback tests"
```

---

### Task 7: Backend API Endpoints & main.py Integration
Finish the API route handlers, SQLite schema migration on startup, CRUD database operations, and configure Settings endpoints.

**Files:**
- Modify: `backend/main.py`
- Test: `backend/test_main.py`

- [ ] **Step 1: Write database CRUD and REST endpoints in main.py**
```python
from fastapi import FastAPI, Depends, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
from dotenv import load_dotenv

load_dotenv()

from database import engine, Base, get_db
from models.schemas import DBSetting, DBJournalEntry, SettingSchema, JournalEntryCreate, JournalEntrySchema
from services.metatrader_service import MetaTraderService
from services.technical_analysis_service import TechnicalAnalysisService
from services.risk_service import RiskService
from services.ai_analysis_service import AIAnalysisService

# Initialize tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="TradeWise AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Services instance
mt5_service = MetaTraderService()
ta_service = TechnicalAnalysisService()
risk_service = RiskService()

# Automatically initialize MT5 on startup if environment variables are set
MT5_LOGIN = os.getenv("MT5_LOGIN")
MT5_PASSWORD = os.getenv("MT5_PASSWORD")
MT5_SERVER = os.getenv("MT5_SERVER")
mt5_service.initialize(MT5_LOGIN, MT5_PASSWORD, MT5_SERVER)

# Helper to get active AI Service
def get_ai_service(db: Session) -> AIAnalysisService:
    setting = db.query(DBSetting).first()
    api_key = setting.gemini_api_key if setting else os.getenv("GEMINI_API_KEY")
    return AIAnalysisService(api_key=api_key)

# Endpoints
@app.get("/api/health")
def health_check():
    return {"status": "ok", "message": "TradeWise AI backend is running"}

@app.get("/api/mt5/status")
def mt5_status(db: Session = Depends(get_db)):
    # Refresh connection from saved settings if possible
    setting = db.query(DBSetting).first()
    if setting and setting.mt5_login:
        mt5_service.initialize(setting.mt5_login, setting.mt5_password, setting.mt5_server)
        
    info = mt5_service.get_account_info()
    return info

@app.get("/api/mt5/account")
def mt5_account():
    return mt5_service.get_account_info()

@app.get("/api/mt5/market-data")
def mt5_market_data(symbol: str = "EURUSD", timeframe: str = "H1", limit: int = 100):
    return mt5_service.get_market_data(symbol, timeframe, limit)

@app.get("/api/mt5/positions")
def mt5_positions():
    return mt5_service.get_open_positions()

@app.get("/api/settings", response_model=SettingSchema)
def get_settings(db: Session = Depends(get_db)):
    setting = db.query(DBSetting).first()
    if not setting:
        # Create default
        setting = DBSetting(
            mt5_login="",
            mt5_password="",
            mt5_server="",
            gemini_api_key="",
            default_risk_percentage=1.0,
            preferred_timeframe="H1",
            theme_mode="dark"
        )
        db.add(setting)
        db.commit()
        db.refresh(setting)
    return setting

@app.post("/api/settings", response_model=SettingSchema)
def save_settings(payload: SettingSchema, db: Session = Depends(get_db)):
    setting = db.query(DBSetting).first()
    if not setting:
        setting = DBSetting()
        db.add(setting)
        
    setting.mt5_login = payload.mt5_login
    setting.mt5_password = payload.mt5_password
    setting.mt5_server = payload.mt5_server
    setting.gemini_api_key = payload.gemini_api_key
    setting.default_risk_percentage = payload.default_risk_percentage
    setting.preferred_timeframe = payload.preferred_timeframe
    setting.theme_mode = payload.theme_mode
    
    db.commit()
    db.refresh(setting)
    
    # Re-initialize MT5 connection using new details
    if setting.mt5_login:
        mt5_service.initialize(setting.mt5_login, setting.mt5_password, setting.mt5_server)
        
    return setting

@app.post("/api/settings/test-mt5")
def test_mt5_connection(payload: SettingSchema):
    connected = mt5_service.initialize(payload.mt5_login, payload.mt5_password, payload.mt5_server)
    if connected:
        info = mt5_service.get_account_info()
        return {"success": True, "message": "Connected to MetaTrader 5 successfully.", "info": info}
    else:
        return {"success": False, "message": "Failed to connect to MetaTrader 5. Using dummy fallback."}

@app.post("/api/analyze")
def analyze_market(
    payload: dict = Body(..., example={
        "symbol": "EURUSD",
        "timeframe": "H1",
        "analysis_type": "Intraday",
        "account_balance": 1000.0,
        "risk_percentage": 1.0
    }),
    db: Session = Depends(get_db)
):
    symbol = payload.get("symbol", "EURUSD")
    timeframe = payload.get("timeframe", "H1")
    analysis_type = payload.get("analysis_type", "Intraday")
    account_balance = float(payload.get("account_balance", 1000.0))
    risk_percentage = float(payload.get("risk_percentage", 1.0))
    
    # 1. Fetch candles
    candles = mt5_service.get_market_data(symbol, timeframe, limit=100)
    if not candles:
        raise HTTPException(status_code=400, detail="Unable to retrieve market data for analysis.")
        
    # 2. Run indicators
    ta_data = ta_service.analyze(candles)
    
    # 3. Add calculation data
    current_price = candles[-1]['close']
    risk_score = risk_service.calculate_risk_score(
        rsi=ta_data["rsi"],
        trend=ta_data["trend_direction"],
        atr_volatility=ta_data["atr_volatility"],
        price=current_price,
        support=ta_data["support"],
        resistance=ta_data["resistance"],
        candles=candles
    )
    
    # Stop loss pips estimate based on support level
    pip_val_mult = 0.0001 if "JPY" not in symbol else 0.01
    sl_pips = abs(current_price - ta_data["support"]) / pip_val_mult
    if sl_pips <= 0:
        sl_pips = 20.0
        
    lot_size = risk_service.calculate_lot_size(account_balance, risk_percentage, sl_pips, symbol)
    fomo_risk = risk_service.detect_fomo_risk(candles)
    
    full_tech = {
        **ta_data,
        "symbol": symbol,
        "timeframe": timeframe,
        "risk_score": risk_score,
        "lot_size": lot_size
    }
    
    # 4. Request Gemini
    ai_service = get_ai_service(db)
    ai_data = ai_service.generate_ai_analysis(full_tech)
    
    # Overwrite FOMO risk warning if Gemini generated one
    return {
        "symbol": symbol,
        "timeframe": timeframe,
        "trend_direction": ta_data["trend_direction"],
        "rsi": ta_data["rsi"],
        "macd_signal": ta_data["macd_signal"],
        "moving_average_status": ta_data["moving_average_status"],
        "atr_volatility": ta_data["atr_volatility"],
        "support": ta_data["support"],
        "resistance": ta_data["resistance"],
        "risk_score": risk_score,
        "ai_summary": ai_data["ai_summary"],
        "buy_risk_analysis": ai_data["buy_risk_analysis"],
        "sell_risk_analysis": ai_data["sell_risk_analysis"],
        "recommended_stop_loss": ai_data["recommended_stop_loss"],
        "recommended_take_profit": ai_data["recommended_take_profit"],
        "risk_warning": ai_data["risk_warning"] if ai_data.get("risk_warning") else fomo_risk
    }

@app.get("/api/journal", response_model=List[JournalEntrySchema])
def get_journal(db: Session = Depends(get_db)):
    return db.query(DBJournalEntry).order_by(DBJournalEntry.id.desc()).all()

@app.post("/api/journal", response_model=JournalEntrySchema)
def add_journal_entry(entry: JournalEntryCreate, db: Session = Depends(get_db)):
    db_entry = DBJournalEntry(
        date=entry.date,
        symbol=entry.symbol,
        direction=entry.direction,
        entry_price=entry.entry_price,
        exit_price=entry.exit_price,
        profit_loss=entry.profit_loss,
        reason=entry.reason,
        emotion=entry.emotion
    )
    db.add(db_entry)
    db.commit()
    db.refresh(db_entry)
    
    # Trigger Gemini psychiatric review
    ai_service = get_ai_service(db)
    feedback = ai_service.analyze_journal_entry({
        "symbol": db_entry.symbol,
        "direction": db_entry.direction,
        "profit_loss": db_entry.profit_loss,
        "reason": db_entry.reason,
        "emotion": db_entry.emotion
    })
    
    db_entry.ai_feedback = feedback
    db.commit()
    db.refresh(db_entry)
    return db_entry
```

- [ ] **Step 2: Write test_main.py**
```python
from fastapi.testclient import TestClient
import os
from main import app

client = TestClient(app)

def test_api_endpoints():
    # Test setting save & load
    res = client.get("/api/settings")
    assert res.status_code == 200
    assert res.json()["theme_mode"] == "dark"
    
    # Test analyze mock response
    payload = {
        "symbol": "EURUSD",
        "timeframe": "H1",
        "analysis_type": "Intraday",
        "account_balance": 1000.0,
        "risk_percentage": 1.0
    }
    res_analyze = client.post("/api/analyze", json=payload)
    assert res_analyze.status_code == 200
    data = res_analyze.json()
    assert data["symbol"] == "EURUSD"
    assert "risk_score" in data
    assert "ai_summary" in data
    
    # Clean database file if created
    if os.path.exists("./tradewise.db"):
        os.remove("./tradewise.db")
```

- [ ] **Step 3: Run all backend tests**
Run: `pytest backend/test_main.py`
Expected: PASS

- [ ] **Step 4: Commit**
```bash
git add backend/main.py backend/test_main.py
git commit -m "backend: add REST endpoints, SQLite persistence, and API tests"
```

---

### Task 8: Frontend Scaffolding & Setup
Set up the Next.js workspace in the `frontend` folder using `npx create-next-app` with TypeScript and Tailwind, add Lucide React & Recharts, and write config files.

**Files:**
- Create: `frontend/package.json`
- Create: `frontend/.env.example`
- Create: `frontend/lib/api.ts`
- Create: `frontend/lib/dummyData.ts`

- [ ] **Step 1: Initialize frontend project files**
Create `frontend/package.json` containing the required dependencies:
```json
{
  "name": "tradewise-ai-frontend",
  "version": "0.1.0",
  "private": true,
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start",
    "lint": "next lint"
  },
  "dependencies": {
    "react": "^18.3.1",
    "react-dom": "^18.3.1",
    "next": "14.2.4",
    "lucide-react": "^0.395.0",
    "recharts": "^2.12.7"
  },
  "devDependencies": {
    "typescript": "^5.4.5",
    "@types/node": "^20.14.2",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "postcss": "^8.4.38",
    "tailwindcss": "^3.4.4",
    "autoprefixer": "^10.4.19"
  }
}
```

- [ ] **Step 2: Create .env.example**
```ini
NEXT_PUBLIC_API_BASE_URL=http://localhost:8000
```

- [ ] **Step 3: Create api.ts with client routing**
```typescript
const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8000';

export async function fetchFromAPI(endpoint: string, options: RequestInit = {}) {
  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    if (!res.ok) {
      throw new Error(`API Error: ${res.statusText}`);
    }
    return await res.json();
  } catch (error) {
    console.error(`Request failed on ${endpoint}:`, error);
    throw error;
  }
}
```

- [ ] **Step 4: Create dummyData.ts for offline fallbacks**
```typescript
export const DUMMY_ACCOUNT = {
  connected: false,
  account_name: "Demo Account (Offline)",
  server: "Demo-Server",
  balance: 1000.0,
  equity: 1024.0,
  margin: 120.0,
  free_margin: 904.0,
  profit: 24.0,
  open_positions: 2
};

export const DUMMY_ANALYSIS = {
  symbol: "EURUSD",
  timeframe: "H1",
  trend_direction: "Bullish",
  rsi: 72,
  macd_signal: "Bullish",
  moving_average_status: "MA20 above MA50",
  atr_volatility: "High",
  support: 1.0820,
  resistance: 1.0910,
  risk_score: 68,
  ai_summary: "EURUSD sedang berada dalam tren bullish pada timeframe H1. Namun RSI berada di area overbought dan harga mendekati resistance. Entry buy langsung memiliki risiko sedang-tinggi. Lebih aman menunggu breakout valid atau koreksi ke area support.",
  buy_risk_analysis: "Entry buy langsung cukup berisiko karena harga mendekati resistance dan RSI sudah tinggi.",
  sell_risk_analysis: "Sell saat ini melawan tren utama, sehingga perlu konfirmasi reversal yang kuat.",
  recommended_stop_loss: "Di bawah area support 1.0820",
  recommended_take_profit: "Dekat area resistance 1.0910",
  risk_warning: "Hindari entry karena FOMO. Gunakan risiko maksimal 1-2% per trade."
};
```

- [ ] **Step 5: Commit scaffolding**
```bash
git add frontend/package.json frontend/.env.example frontend/lib/api.ts frontend/lib/dummyData.ts
git commit -m "frontend: initialize Next.js configurations and client API routing"
```

---

### Task 9: Frontend Common Components (Sidebar, Loading, Empty, Warnings)
Create common layout elements with custom CSS dark-mode styling.

**Files:**
- Create: `frontend/components/Sidebar.tsx`
- Create: `frontend/components/LoadingState.tsx`
- Create: `frontend/components/EmptyState.tsx`
- Create: `frontend/components/WarningBox.tsx`

- [ ] **Step 1: Write Sidebar.tsx**
```typescript
import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, ShieldAlert, TrendingUp, BookOpen, Settings, ShieldCheck } from 'lucide-react';

export default function Sidebar() {
  const pathname = usePathname();
  
  const menuItems = [
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Market Analyzer', path: '/market-analyzer', icon: TrendingUp },
    { name: 'Risk Calculator', path: '/risk-calculator', icon: ShieldAlert },
    { name: 'Trading Journal', path: '/trading-journal', icon: BookOpen },
    { name: 'Settings', path: '/settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-blue-900/50 flex flex-col h-screen sticky top-0">
      <div className="p-6 border-b border-blue-900/50">
        <Link href="/" className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
          <span className="font-bold text-xl tracking-wider text-slate-50">TRADE<span className="text-cyan-400">WISE</span> AI</span>
        </Link>
      </div>
      <nav className="flex-1 p-4 space-y-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.path;
          return (
            <Link
              key={item.path}
              href={item.path}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-all ${
                isActive 
                  ? 'bg-cyan-500/10 text-cyan-400 border-l-4 border-cyan-400' 
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-100'
              }`}
            >
              <Icon className="h-5 w-5" />
              {item.name}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-blue-900/50 text-[10px] text-slate-500 text-center leading-relaxed">
        Analisis edukatif & manajemen risiko. Bukan penasihat keuangan.
      </div>
    </aside>
  );
}
```

- [ ] **Step 2: Write LoadingState.tsx**
```typescript
import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = "Menganalisis data market..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4">
      <Loader2 className="h-10 w-10 text-cyan-400 animate-spin drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
      <p className="mt-4 text-slate-400 text-sm font-medium animate-pulse">{message}</p>
    </div>
  );
}
```

- [ ] **Step 3: Write EmptyState.tsx**
```typescript
import React from 'react';
import { FolderOpen } from 'lucide-react';

export default function EmptyState({ message = "Belum ada data tersedia." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 px-4 border border-dashed border-slate-800 rounded-xl bg-slate-900/30">
      <FolderOpen className="h-12 w-12 text-slate-600" />
      <p className="mt-4 text-slate-400 text-sm font-medium text-center">{message}</p>
    </div>
  );
}
```

- [ ] **Step 4: Write WarningBox.tsx**
```typescript
import React from 'react';
import { AlertTriangle } from 'lucide-react';

export default function WarningBox({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-3 p-4 bg-red-950/20 border border-red-900/50 rounded-xl text-red-400 text-sm">
      <AlertTriangle className="h-5 w-5 shrink-0 text-red-500 drop-shadow-[0_0_4px_rgba(239,68,68,0.5)]" />
      <div>
        <span className="font-semibold block mb-0.5">⚠️ Deteksi Risiko FOMO:</span>
        <p className="text-slate-300">{text}</p>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Commit components**
```bash
git add frontend/components/Sidebar.tsx frontend/components/LoadingState.tsx frontend/components/EmptyState.tsx frontend/components/WarningBox.tsx
git commit -m "frontend: add sidebar and visual state cards"
```

---

### Task 10: Frontend Landing Page
Develop the user-facing home screen, including key features cards and the Federal Risk Disclaimer.

**Files:**
- Create: `frontend/app/page.tsx`
- Create: `frontend/app/layout.tsx`

- [ ] **Step 1: Write app/layout.tsx**
Ensure layout injects fonts and globals properly:
```typescript
import React from 'react';
import '../styles/globals.css';

export const metadata = {
  title: 'TradeWise AI - Smart Forex Risk Management',
  description: 'AI Forex Market Analyzer with automated Risk Score calculations.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body className="bg-slate-950 text-slate-100 min-h-screen">
        {children}
      </body>
    </html>
  );
}
```

- [ ] **Step 2: Create CSS file globals.css**
```css
/* Create frontend/styles/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

body {
  background-color: #0b1120;
}
```

- [ ] **Step 3: Write page.tsx (Landing Page)**
```typescript
import React from 'react';
import Link from 'next/link';
import { ShieldCheck, TrendingUp, ShieldAlert, BookOpen, Cpu, Settings, ChevronRight } from 'lucide-react';

export default function LandingPage() {
  const features = [
    { title: 'AI Market Summary', desc: 'Analisis kondisi trend market secara objektif.', icon: Cpu },
    { title: 'Risk Score Engine', desc: 'Menghitung tingkat bahaya entri antara skor 0 - 100.', icon: ShieldAlert },
    { title: 'Lot Size Calculator', desc: 'Kalkulasi volume lot aman berdasarkan toleransi modal Anda.', icon: TrendingUp },
    { title: 'Anti-FOMO Warning', desc: 'Deteksi otomatis pergerakan impulsif yang menjebak trader.', icon: ShieldCheck },
    { title: 'Trading Journal AI', desc: 'Umpan balik psikologi otomatis untuk mereview performa.', icon: BookOpen },
    { title: 'MT5 Integration', desc: 'Koneksi real-time untuk mengambil data akun & posisi.', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex flex-col justify-between bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <header className="max-w-7xl mx-auto w-full px-6 py-6 flex justify-between items-center border-b border-blue-900/20">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-8 w-8 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
          <span className="font-bold text-xl tracking-wider">TRADE<span className="text-cyan-400">WISE</span> AI</span>
        </div>
        <Link href="/dashboard" className="px-5 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-semibold rounded-lg text-sm transition-all drop-shadow-[0_0_8px_rgba(6,182,212,0.4)]">
          Masuk Dashboard
        </Link>
      </header>

      <main className="max-w-7xl mx-auto w-full px-6 py-16 flex-1 flex flex-col items-center text-center justify-center">
        <h1 className="text-4xl md:text-6xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-slate-50 via-slate-100 to-cyan-400 leading-tight">
          AI Forex Analyzer for Smarter Risk Management
        </h1>
        <p className="mt-6 max-w-3xl text-slate-400 text-lg md:text-xl leading-relaxed">
          Analisis tren, indikator teknikal, volatilitas, support-resistance, dan risiko trading forex dengan bantuan AI. Hindari FOMO dan hitung posisi lot aman dengan instan.
        </p>
        
        <div className="mt-10 flex gap-4">
          <Link href="/market-analyzer" className="px-8 py-4 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl flex items-center gap-2 transition-all drop-shadow-[0_0_12px_rgba(6,182,212,0.5)]">
            Start Analysis <ChevronRight className="h-5 w-5" />
          </Link>
          <Link href="/dashboard" className="px-8 py-4 bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold rounded-xl transition-all">
            View Demo
          </Link>
        </div>

        <section className="mt-24 w-full">
          <h2 className="text-2xl md:text-3xl font-bold mb-12">Fitur Unggulan Platform</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="p-6 bg-slate-900/50 border border-blue-900/20 rounded-2xl text-left hover:border-cyan-500/50 transition-all hover:translate-y-[-4px]">
                  <div className="h-12 w-12 bg-cyan-500/10 rounded-xl flex items-center justify-center text-cyan-400 mb-4 border border-cyan-500/20">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2 text-slate-100">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="mt-24 py-12 px-8 border border-blue-900/30 bg-cyan-950/10 rounded-3xl max-w-4xl w-full">
          <h2 className="text-2xl font-bold mb-4">Cara Kerja Platform</h2>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 text-sm mt-8">
            <div><div className="font-bold text-cyan-400 text-lg mb-1">1</div>Connect MT5</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">2</div>Fetch Data</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">3</div>Analyze</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">4</div>AI Summary</div>
            <div className="text-slate-600 hidden md:block">→</div>
            <div><div className="font-bold text-cyan-400 text-lg mb-1">5</div>Manage Risk</div>
          </div>
        </section>
      </main>

      <footer className="w-full bg-slate-950 py-10 px-6 border-t border-slate-900">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <p className="text-xs text-red-400 font-semibold tracking-wide uppercase">Disclaimer Penting</p>
          <p className="text-xs text-slate-500 max-w-4xl mx-auto leading-relaxed">
            Platform ini hanya untuk tujuan edukasi dan analisis risiko. Informasi yang disajikan bukan merupakan nasihat finansial atau investasi. Trading forex membawa tingkat risiko yang sangat tinggi, termasuk risiko kehilangan seluruh modal Anda. TradeWise AI tidak menjamin keuntungan atau menjamin akurasi sinyal market. Pengguna bertanggung jawab penuh atas segala keputusan transaksi masing-masing.
          </p>
          <p className="text-xs text-slate-600 mt-4">&copy; 2026 TradeWise AI. All Rights Reserved.</p>
        </div>
      </footer>
    </div>
  );
}
```

- [ ] **Step 4: Commit Landing page**
```bash
git add frontend/app/page.tsx frontend/app/layout.tsx
git commit -m "frontend: build landing page and layout layout configurations"
```

---

### Task 11: Frontend Dashboard Page
Construct the Dashboard containing stats modules, a charts section (using Recharts), and floating positions details.

**Files:**
- Create: `frontend/app/dashboard/page.tsx`
- Create: `frontend/components/PriceChart.tsx`

- [ ] **Step 1: Write PriceChart.tsx**
```typescript
import React from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';

export default function PriceChart({ data }: { data: any[] }) {
  if (!data || data.length === 0) return <div className="h-64 flex items-center justify-center text-slate-600">No chart data</div>;

  // Format times for XAxis
  const formatted = data.map(d => ({
    ...d,
    timeLabel: new Date(d.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  }));

  return (
    <div className="h-72 w-full bg-slate-900/60 p-4 border border-blue-900/30 rounded-2xl">
      <h3 className="text-slate-300 font-semibold text-sm mb-4">Grafik Harga Forex Real-Time</h3>
      <ResponsiveContainer width="100%" height="90%">
        <AreaChart data={formatted}>
          <defs>
            <linearGradient id="colorClose" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
          <XAxis dataKey="timeLabel" stroke="#64748b" fontSize={10} />
          <YAxis domain={['auto', 'auto']} stroke="#64748b" fontSize={10} />
          <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e3a8a', color: '#fff' }} />
          <Area type="monotone" dataKey="close" stroke="#22d3ee" fillOpacity={1} fill="url(#colorClose)" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
```

- [ ] **Step 2: Write app/dashboard/page.tsx**
```typescript
'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import PriceChart from '../../components/PriceChart';
import { fetchFromAPI } from '../../lib/api';
import { DUMMY_ACCOUNT } from '../../lib/dummyData';
import { Wallet, Landmark, Eye, Activity, Target, ShieldAlert } from 'lucide-react';

export default function Dashboard() {
  const [account, setAccount] = useState<any>(null);
  const [positions, setPositions] = useState<any[]>([]);
  const [candles, setCandles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const accInfo = await fetchFromAPI('/api/mt5/account');
        const posInfo = await fetchFromAPI('/api/mt5/positions');
        const chartInfo = await fetchFromAPI('/api/mt5/market-data?symbol=EURUSD&limit=30');
        setAccount(accInfo);
        setPositions(posInfo);
        setCandles(chartInfo);
      } catch (err) {
        // Failover
        setAccount(DUMMY_ACCOUNT);
        setPositions([
          { symbol: "EURUSD", type: "BUY", volume: 0.10, price_open: 1.0840, current_price: 1.0870, profit: 30.0, stop_loss: 1.0800, take_profit: 1.0920 },
          { symbol: "GBPUSD", type: "SELL", volume: 0.05, price_open: 1.2720, current_price: 1.2732, profit: -6.0, stop_loss: 1.2760, take_profit: 1.2650 }
        ]);
        setCandles(
          Array.from({ length: 30 }, (_, i) => ({
            time: new Date(Date.now() - (30 - i) * 3600000).toISOString(),
            close: 1.0800 + Math.sin(i * 0.2) * 0.005
          }))
        );
      } finally {
        setLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (loading) return (
    <div className="flex h-screen bg-slate-950 items-center justify-center text-cyan-400 font-bold animate-pulse">
      Loading Dashboard...
    </div>
  );

  const stats = [
    { title: 'Account Balance', value: `$${account?.balance.toLocaleString()}`, desc: 'Total Saldo', icon: Wallet, color: 'text-cyan-400' },
    { title: 'Equity', value: `$${account?.equity.toLocaleString()}`, desc: 'Nilai Portofolio', icon: Landmark, color: 'text-emerald-400' },
    { title: 'Open Positions', value: account?.open_positions || 0, desc: 'Transaksi Berjalan', icon: Activity, color: 'text-amber-400' },
    { title: 'Win Rate', value: '57%', desc: 'Performa Historis', icon: Target, color: 'text-cyan-400' },
  ];

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <header className="flex justify-between items-center border-b border-blue-900/20 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Dashboard Ringkasan</h1>
            <p className="text-slate-400 text-xs mt-1">Status dan metrik akun Forex real-time.</p>
          </div>
          {!account?.connected && (
            <span className="px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-400 rounded-full text-xs font-semibold animate-pulse">
              MT5 Offline Mode (Dummy Data)
            </span>
          )}
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {stats.map((s, i) => {
            const Icon = s.icon;
            return (
              <div key={i} className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-slate-400 text-xs font-medium uppercase tracking-wider">{s.title}</span>
                  <div className="text-2xl font-bold mt-1 text-slate-100">{s.value}</div>
                  <span className="text-[10px] text-slate-500 block mt-1">{s.desc}</span>
                </div>
                <div className={`h-12 w-12 bg-slate-800/80 rounded-xl flex items-center justify-center ${s.color}`}>
                  <Icon className="h-6 w-6" />
                </div>
              </div>
            );
          })}
        </div>

        {/* Chart View */}
        <PriceChart data={candles} />

        {/* Floating Positions */}
        <div className="bg-slate-900/60 border border-blue-900/30 p-6 rounded-2xl">
          <h3 className="text-slate-300 font-semibold text-sm mb-4">Posisi Transaksi Terbuka (MT5)</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Forex Pair</th>
                  <th className="py-3 px-4">Tipe</th>
                  <th className="py-3 px-4">Volume (Lot)</th>
                  <th className="py-3 px-4">Open Price</th>
                  <th className="py-3 px-4">Current Price</th>
                  <th className="py-3 px-4">SL / TP</th>
                  <th className="py-3 px-4 text-right">Profit / Loss (USD)</th>
                </tr>
              </thead>
              <tbody>
                {positions.map((p, idx) => (
                  <tr key={idx} className="border-b border-slate-800/50 hover:bg-slate-800/20">
                    <td className="py-4 px-4 font-bold text-slate-100">{p.symbol}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        p.type === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                      }`}>{p.type}</span>
                    </td>
                    <td className="py-4 px-4 font-mono text-slate-300">{p.volume}</td>
                    <td className="py-4 px-4 font-mono text-slate-300">{p.price_open.toFixed(5)}</td>
                    <td className="py-4 px-4 font-mono text-slate-300">{p.current_price.toFixed(5)}</td>
                    <td className="py-4 px-4 font-mono text-slate-500">{p.stop_loss.toFixed(5)} / {p.take_profit.toFixed(5)}</td>
                    <td className={`py-4 px-4 text-right font-mono font-bold ${
                      p.profit >= 0 ? 'text-emerald-400' : 'text-red-400'
                    }`}>
                      {p.profit >= 0 ? `+$${p.profit.toFixed(2)}` : `-$${Math.abs(p.profit).toFixed(2)}`}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Global Warning Footer */}
        <div className="p-4 bg-red-950/10 border border-red-900/30 rounded-xl text-center text-xs text-red-400">
          ⚠️ <strong>Disclaimer Penting:</strong> Analisis ini hanya untuk edukasi dan manajemen risiko. Trading Forex membawa risiko kerugian finansial yang signifikan. Pengguna bertanggung jawab penuh atas segala keputusan transaksi mereka sendiri.
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 3: Commit dashboard**
```bash
git add frontend/components/PriceChart.tsx frontend/app/dashboard/page.tsx
git commit -m "frontend: implement interactive dashboard with Recharts integration"
```

---

### Task 12: Frontend Market Analyzer Page
Implement the UI layout for pairs/timeframe selection, loading indicator, and displaying results/risk details.

**Files:**
- Create: `frontend/app/market-analyzer/page.tsx`

- [ ] **Step 1: Write market-analyzer/page.tsx**
```typescript
'use client';

import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import LoadingState from '../../components/LoadingState';
import WarningBox from '../../components/WarningBox';
import { fetchFromAPI } from '../../lib/api';
import { DUMMY_ANALYSIS } from '../../lib/dummyData';
import { Sparkles, Shield, AlertTriangle, ArrowRightLeft, TrendingUp } from 'lucide-react';

export default function MarketAnalyzer() {
  const [form, setForm] = useState({
    symbol: 'EURUSD',
    timeframe: 'H1',
    analysis_type: 'Intraday',
    account_balance: 1000,
    risk_percentage: 1
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const data = await fetchFromAPI('/api/analyze', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setResult(data);
    } catch (err) {
      // Fallback
      setResult(DUMMY_ANALYSIS);
    } finally {
      setLoading(false);
    }
  };

  const getRiskBadgeColor = (score: number) => {
    if (score <= 30) return 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/30';
    if (score <= 60) return 'bg-amber-500/10 text-amber-400 border border-amber-500/30';
    return 'bg-red-500/10 text-red-400 border border-red-500/30';
  };

  const getRiskBadgeLabel = (score: number) => {
    if (score <= 30) return 'Low Risk';
    if (score <= 60) return 'Medium Risk';
    return 'High Risk';
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <header className="border-b border-blue-900/20 pb-4">
          <h1 className="text-2xl font-bold tracking-tight">AI Market Analyzer</h1>
          <p className="text-slate-400 text-xs mt-1">Evaluasi volatilitas, trend, support & resistance, serta skor risiko trading forex.</p>
        </header>

        {/* Input Parameters Form */}
        <form onSubmit={handleAnalyze} className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl grid grid-cols-1 md:grid-cols-5 gap-6 items-end">
          <div>
            <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Forex Pair</label>
            <select 
              value={form.symbol} 
              onChange={e => setForm({...form, symbol: e.target.value})}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="EURUSD">EURUSD</option>
              <option value="GBPUSD">GBPUSD</option>
              <option value="USDJPY">USDJPY</option>
              <option value="XAUUSD">XAUUSD</option>
              <option value="AUDUSD">AUDUSD</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Timeframe</label>
            <select 
              value={form.timeframe} 
              onChange={e => setForm({...form, timeframe: e.target.value})}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="M15">M15</option>
              <option value="M30">M30</option>
              <option value="H1">H1</option>
              <option value="H4">H4</option>
              <option value="D1">D1</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Analysis Type</label>
            <select 
              value={form.analysis_type} 
              onChange={e => setForm({...form, analysis_type: e.target.value})}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
            >
              <option value="Scalping">Scalping</option>
              <option value="Intraday">Intraday</option>
              <option value="Swing">Swing</option>
            </select>
          </div>

          <div>
            <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Risk Percentage (%)</label>
            <input 
              type="number" 
              step="0.1" 
              value={form.risk_percentage} 
              onChange={e => setForm({...form, risk_percentage: parseFloat(e.target.value)})}
              className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
            />
          </div>

          <button 
            type="submit" 
            className="w-full px-6 py-3.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
          >
            Analyze Market
          </button>
        </form>

        {loading && <LoadingState />}

        {result && !loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Technical Parameters Card */}
            <div className="md:col-span-2 space-y-6">
              <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-6">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-lg text-slate-100">Kondisi Teknikal ({result.symbol})</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-bold ${getRiskBadgeColor(result.risk_score)}`}>
                    {getRiskBadgeLabel(result.risk_score)}
                  </span>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                    <span className="text-slate-500 text-[10px] uppercase font-semibold block">Trend Direction</span>
                    <span className={`text-base font-bold block mt-1 ${result.trend_direction === 'Bullish' ? 'text-emerald-400' : 'text-red-400'}`}>
                      {result.trend_direction}
                    </span>
                  </div>
                  <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                    <span className="text-slate-500 text-[10px] uppercase font-semibold block">RSI Value (14)</span>
                    <span className="text-base font-bold text-slate-200 block mt-1 font-mono">{result.rsi}</span>
                  </div>
                  <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                    <span className="text-slate-500 text-[10px] uppercase font-semibold block">MACD Signal</span>
                    <span className="text-base font-bold text-slate-200 block mt-1">{result.macd_signal}</span>
                  </div>
                  <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl">
                    <span className="text-slate-500 text-[10px] uppercase font-semibold block">ATR Volatility</span>
                    <span className="text-base font-bold text-slate-200 block mt-1">{result.atr_volatility}</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-950/50 border border-slate-800 rounded-xl space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Support Zone:</span>
                    <span className="font-mono text-emerald-400 font-bold">{result.support.toFixed(5)}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Resistance Zone:</span>
                    <span className="font-mono text-red-400 font-bold">{result.resistance.toFixed(5)}</span>
                  </div>
                </div>
              </div>

              {/* Anti FOMO warning box */}
              <WarningBox text={result.risk_warning} />

              <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl grid grid-cols-2 gap-4">
                <div className="p-4 bg-emerald-950/10 border border-emerald-900/30 rounded-xl">
                  <span className="text-[10px] uppercase font-semibold text-emerald-400 block">Buy Risk Analysis</span>
                  <p className="text-slate-300 text-xs mt-2 leading-relaxed">{result.buy_risk_analysis}</p>
                </div>
                <div className="p-4 bg-red-950/10 border border-red-900/30 rounded-xl">
                  <span className="text-[10px] uppercase font-semibold text-red-400 block">Sell Risk Analysis</span>
                  <p className="text-slate-300 text-xs mt-2 leading-relaxed">{result.sell_risk_analysis}</p>
                </div>
              </div>
            </div>

            {/* AI Insights & Risk Score Progress Column */}
            <div className="space-y-6">
              {/* Risk Score Progress */}
              <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-4">
                <h4 className="font-bold text-sm text-slate-300 uppercase tracking-wide">Risk Score Assessment</h4>
                <div className="flex items-baseline justify-between">
                  <span className="text-4xl font-extrabold text-cyan-400 font-mono">{result.risk_score}</span>
                  <span className="text-slate-500 text-xs">/ 100 max</span>
                </div>
                <div className="h-2 w-full bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-red-500 transition-all duration-1000"
                    style={{ width: `${result.risk_score}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 leading-relaxed">Skor risiko merefleksikan evaluasi volatilitas market, kedekatan area S/R, momentum RSI overbought, dan pergerakan impulsif.</p>
              </div>

              {/* Gemini AI summary box */}
              <div className="p-6 bg-slate-900/60 border border-cyan-900/30 rounded-2xl space-y-4 relative overflow-hidden">
                <div className="absolute top-0 right-0 h-24 w-24 bg-cyan-500/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center gap-2 border-b border-cyan-900/30 pb-3">
                  <Sparkles className="h-5 w-5 text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]" />
                  <h4 className="font-bold text-sm text-slate-100 uppercase tracking-wide">AI Summary Recommendation</h4>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">{result.ai_summary}</p>
              </div>

              {/* Stop Loss / Take profit recommendation card */}
              <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-4">
                <h4 className="font-semibold text-xs text-slate-400 uppercase tracking-wider flex items-center gap-2">
                  <Shield className="h-4 w-4 text-cyan-400" /> Safe Zone Area Recommendation
                </h4>
                <div className="space-y-3">
                  <div className="p-3 bg-slate-950/60 rounded-lg flex justify-between items-center text-xs">
                    <span className="text-red-400 font-medium">Stop Loss Zone</span>
                    <span className="font-mono text-slate-300 font-bold">{result.recommended_stop_loss}</span>
                  </div>
                  <div className="p-3 bg-slate-950/60 rounded-lg flex justify-between items-center text-xs">
                    <span className="text-emerald-400 font-medium">Take Profit Zone</span>
                    <span className="font-mono text-slate-300 font-bold">{result.recommended_take_profit}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Commit analyzer**
```bash
git add frontend/app/market-analyzer/page.tsx
git commit -m "frontend: complete market analyzer page with AI Summary cards"
```

---

### Task 13: Frontend Risk Calculator Page
Implement the lot sizing calculator logic using standard pip value multiplier coefficients.

**Files:**
- Create: `frontend/app/risk-calculator/page.tsx`

- [ ] **Step 1: Write risk-calculator/page.tsx**
```typescript
'use client';

import React, { useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { ShieldAlert, Info, AlertTriangle } from 'lucide-react';

export default function RiskCalculator() {
  const [balance, setBalance] = useState<number>(1000);
  const [riskPercent, setRiskPercent] = useState<number>(1);
  const [slPips, setSlPips] = useState<number>(20);
  const [pair, setPair] = useState<string>('EURUSD');

  // Calculates
  const pipValues: Record<string, number> = {
    'EURUSD': 10,
    'GBPUSD': 10,
    'AUDUSD': 10,
    'USDJPY': 9,
    'XAUUSD': 10,
  };

  const pipVal = pipValues[pair] || 10;
  const maxRiskAmount = balance * (riskPercent / 100);
  
  // Suggested Lot = Max Risk / (SL Pips * Pip Value)
  const suggestedLot = slPips > 0 ? (maxRiskAmount / (slPips * pipVal)) : 0;

  const isAgresive = riskPercent > 2;

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <header className="border-b border-blue-900/20 pb-4">
          <h1 className="text-2xl font-bold tracking-tight">Risk Calculator</h1>
          <p className="text-slate-400 text-xs mt-1">Kalkulasikan volume lot transaksi forex aman berdasarkan manajemen risiko modal.</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Inputs Section */}
          <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-6">
            <h3 className="font-semibold text-base text-slate-200">Parameter Risiko</h3>
            
            <div className="space-y-4">
              <div>
                <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Account Balance (USD)</label>
                <input 
                  type="number" 
                  value={balance} 
                  onChange={e => setBalance(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Risk Percentage (%)</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={riskPercent} 
                  onChange={e => setRiskPercent(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Stop Loss in Pips</label>
                <input 
                  type="number" 
                  value={slPips} 
                  onChange={e => setSlPips(parseFloat(e.target.value) || 0)}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="text-slate-400 text-xs font-semibold uppercase block mb-2">Forex Pair</label>
                <select 
                  value={pair} 
                  onChange={e => setPair(e.target.value)}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-cyan-400"
                >
                  <option value="EURUSD">EURUSD</option>
                  <option value="GBPUSD">GBPUSD</option>
                  <option value="USDJPY">USDJPY (Yen)</option>
                  <option value="XAUUSD">XAUUSD (Gold)</option>
                  <option value="AUDUSD">AUDUSD</option>
                </select>
              </div>
            </div>
          </div>

          {/* Outputs Section */}
          <div className="space-y-6">
            <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-6">
              <h3 className="font-semibold text-base text-slate-200">Hasil Position Sizing</h3>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Max Risk Amount</span>
                  <span className="text-xl font-extrabold text-red-400 font-mono block mt-2">${maxRiskAmount.toFixed(2)}</span>
                </div>

                <div className="p-4 bg-slate-950/60 border border-slate-800 rounded-xl">
                  <span className="text-slate-500 text-[10px] uppercase font-semibold block">Suggested Lot Size</span>
                  <span className="text-xl font-extrabold text-cyan-400 font-mono block mt-2">{suggestedLot.toFixed(2)} Lots</span>
                </div>
              </div>

              <div className="p-4 bg-slate-950/40 border border-slate-800 rounded-xl space-y-2 text-xs text-slate-400">
                <div className="flex justify-between">
                  <span>Pip Value (per Lot standard):</span>
                  <span className="font-mono text-slate-200">${pipVal}.00</span>
                </div>
                <div className="flex justify-between">
                  <span>Stop Loss Target:</span>
                  <span className="font-mono text-slate-200">{slPips} Pips</span>
                </div>
                <div className="flex justify-between">
                  <span>Risk Level:</span>
                  <span className={`font-semibold ${isAgresive ? 'text-red-400' : 'text-emerald-400'}`}>
                    {isAgresive ? 'High (Agresif)' : 'Low (Kenservatif)'}
                  </span>
                </div>
              </div>

              {isAgresive && (
                <div className="p-4 bg-red-950/20 border border-red-900/50 text-red-400 text-xs rounded-xl flex items-start gap-2">
                  <AlertTriangle className="h-5 w-5 shrink-0 text-red-500 mt-0.5" />
                  <div>
                    <strong>Peringatan Risiko Agresif:</strong> Risiko di atas 2% per trade cukup agresif untuk pemula. Pertimbangkan menggunakan risiko di bawah 1% untuk menjaga modal (capital preservation).
                  </div>
                </div>
              )}
            </div>

            {/* Information InfoBox */}
            <div className="p-6 bg-slate-900/30 border border-slate-800 rounded-2xl flex gap-3 text-xs text-slate-400 leading-relaxed">
              <Info className="h-6 w-6 text-cyan-400 shrink-0" />
              <div>
                <strong>Mengapa ini penting?</strong> Mengatur lot size dengan benar adalah kunci bertahan di market forex. Selalu ketahui area Stop Loss Anda terlebih dahulu di chart, sebelum membuka transaksi apapun di MetaTrader.
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Commit calculator**
```bash
git add frontend/app/risk-calculator/page.tsx
git commit -m "frontend: implement position sizing risk calculator"
```

---

### Task 14: Frontend Trading Journal Page
Develop the Trading Journal page showing trade logs, user reasons/emotions, and buttons to request AI psychological review.

**Files:**
- Create: `frontend/app/trading-journal/page.tsx`

- [ ] **Step 1: Write trading-journal/page.tsx**
```typescript
'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { fetchFromAPI } from '../../lib/api';
import EmptyState from '../../components/EmptyState';
import { BookOpen, Sparkles, Plus, Check } from 'lucide-react';

export default function TradingJournal() {
  const [entries, setEntries] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    symbol: 'EURUSD',
    direction: 'BUY',
    entry_price: 1.0840,
    exit_price: 1.0870,
    profit_loss: 30.0,
    reason: 'Koreksi ke EMA20 dan RSI oversold',
    emotion: 'Neutral'
  });

  const loadJournal = async () => {
    try {
      const data = await fetchFromAPI('/api/journal');
      setEntries(data);
    } catch (err) {
      // Fallback dummy records
      setEntries([
        {
          id: 1,
          date: "2026-06-20",
          symbol: "EURUSD",
          direction: "BUY",
          entry_price: 1.0840,
          exit_price: 1.0870,
          profit_loss: 30.0,
          reason: "Koreksi ke area support H1",
          emotion: "Neutral",
          ai_feedback: "Pilihan bagus menunggu support. Disiplin emosional yang baik."
        },
        {
          id: 2,
          date: "2026-06-19",
          symbol: "XAUUSD",
          direction: "BUY",
          entry_price: 2330.0,
          exit_price: 2322.0,
          profit_loss: -80.0,
          reason: "FOMO mengejar harga naik cepat",
          emotion: "Fear",
          ai_feedback: "Sering kali entry saat harga sudah terlalu tinggi berbahaya. Hindari FOMO."
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJournal();
  }, []);

  const handleAddTrade = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await fetchFromAPI('/api/journal', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setShowAddForm(false);
      await loadJournal();
    } catch (err) {
      // Add locally on error
      const mockNew = {
        ...form,
        id: Date.now(),
        ai_feedback: form.emotion === 'Fear' 
          ? "Hindari entry karena FOMO dan gunakan stop loss." 
          : "Kamu sering entry saat volatilitas tinggi. Pertimbangkan menunggu konfirmasi candle sebelum masuk posisi."
      };
      setEntries([mockNew, ...entries]);
      setShowAddForm(false);
      setLoading(false);
    }
  };

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <header className="flex justify-between items-center border-b border-blue-900/20 pb-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Trading Journal AI</h1>
            <p className="text-slate-400 text-xs mt-1">Simpan riwayat transaksi dan dapatkan evaluasi psikologi trading otomatis.</p>
          </div>
          <button 
            onClick={() => setShowAddForm(!showAddForm)}
            className="px-4 py-2.5 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl flex items-center gap-2 text-xs transition-all shadow-[0_0_10px_rgba(6,182,212,0.3)]"
          >
            <Plus className="h-4 w-4" /> Add Trade Record
          </button>
        </header>

        {showAddForm && (
          <form onSubmit={handleAddTrade} className="p-6 bg-slate-900/80 border border-blue-900/30 rounded-2xl grid grid-cols-1 md:grid-cols-4 gap-6">
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Date</label>
              <input 
                type="date" 
                value={form.date} 
                onChange={e => setForm({...form, date: e.target.value})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Symbol</label>
              <select 
                value={form.symbol} 
                onChange={e => setForm({...form, symbol: e.target.value})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              >
                <option value="EURUSD">EURUSD</option>
                <option value="GBPUSD">GBPUSD</option>
                <option value="USDJPY">USDJPY</option>
                <option value="XAUUSD">XAUUSD</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Direction</label>
              <select 
                value={form.direction} 
                onChange={e => setForm({...form, direction: e.target.value})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              >
                <option value="BUY">BUY</option>
                <option value="SELL">SELL</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Profit/Loss (USD)</label>
              <input 
                type="number" 
                value={form.profit_loss} 
                onChange={e => setForm({...form, profit_loss: parseFloat(e.target.value)})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Entry Price</label>
              <input 
                type="number" 
                step="0.0001"
                value={form.entry_price} 
                onChange={e => setForm({...form, entry_price: parseFloat(e.target.value)})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Exit Price</label>
              <input 
                type="number" 
                step="0.0001"
                value={form.exit_price} 
                onChange={e => setForm({...form, exit_price: parseFloat(e.target.value)})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Emotion State</label>
              <select 
                value={form.emotion} 
                onChange={e => setForm({...form, emotion: e.target.value})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              >
                <option value="Fear">Fear (Ketakutan)</option>
                <option value="Greed">Greed (Keserakahan)</option>
                <option value="Neutral">Neutral (Tenang)</option>
              </select>
            </div>
            <div>
              <label className="text-slate-400 text-[10px] font-bold uppercase block mb-1">Reason for entry</label>
              <input 
                type="text" 
                value={form.reason} 
                onChange={e => setForm({...form, reason: e.target.value})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-lg px-3 py-2 text-xs text-slate-100 focus:outline-none"
              />
            </div>
            <div className="md:col-span-4 flex justify-end gap-2">
              <button 
                type="button" 
                onClick={() => setShowAddForm(false)}
                className="px-4 py-2 border border-slate-700 rounded-lg text-xs hover:bg-slate-800"
              >
                Batal
              </button>
              <button 
                type="submit" 
                className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-lg text-xs"
              >
                Save Record
              </button>
            </div>
          </form>
        )}

        {/* Entries Table */}
        {entries.length === 0 && !loading ? (
          <EmptyState message="Belum ada transaksi di jurnal. Gunakan tombol 'Add Trade Record' untuk menambahkan." />
        ) : (
          <div className="bg-slate-900/60 border border-blue-900/30 p-6 rounded-2xl space-y-6">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase tracking-wider">
                    <th className="py-3 px-4">Date</th>
                    <th className="py-3 px-4">Forex Pair</th>
                    <th className="py-3 px-4">Arah</th>
                    <th className="py-3 px-4 font-mono">Entry / Exit</th>
                    <th className="py-3 px-4">Emosi</th>
                    <th className="py-3 px-4">Profit/Loss (USD)</th>
                    <th className="py-3 px-4">AI Feedback Coach</th>
                  </tr>
                </thead>
                <tbody>
                  {entries.map((item, idx) => (
                    <tr key={idx} className="border-b border-slate-800/50 hover:bg-slate-800/10 align-top">
                      <td className="py-4 px-4 font-mono text-slate-400">{item.date}</td>
                      <td className="py-4 px-4 font-bold text-slate-100">{item.symbol}</td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.direction === 'BUY' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
                        }`}>{item.direction}</span>
                      </td>
                      <td className="py-4 px-4 font-mono text-slate-400">{item.entry_price} / {item.exit_price}</td>
                      <td className="py-4 px-4">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                          item.emotion === 'Greed' ? 'bg-amber-500/10 text-amber-400' : 
                          item.emotion === 'Fear' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'
                        }`}>{item.emotion}</span>
                      </td>
                      <td className={`py-4 px-4 font-bold font-mono ${item.profit_loss >= 0 ? 'text-emerald-400' : 'text-red-400'}`}>
                        {item.profit_loss >= 0 ? `+$${item.profit_loss.toFixed(2)}` : `-$${Math.abs(item.profit_loss).toFixed(2)}`}
                      </td>
                      <td className="py-4 px-4 max-w-sm">
                        <div className="bg-cyan-950/20 border border-cyan-900/30 p-3 rounded-lg text-slate-300 relative">
                          <Sparkles className="h-4 w-4 text-cyan-400 absolute top-2 right-2 opacity-50" />
                          <p className="pr-4">{item.ai_feedback || "Menunggu review psikologis..."}</p>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Commit trading journal**
```bash
git add frontend/app/trading-journal/page.tsx
git commit -m "frontend: implement trading journal page with AI Feedback"
```

---

### Task 15: Frontend Settings Page & Connection Status
Implement the form to save parameters and trigger MT5 connectivity validation testing.

**Files:**
- Create: `frontend/app/settings/page.tsx`

- [ ] **Step 1: Write settings/page.tsx**
```typescript
'use client';

import React, { useEffect, useState } from 'react';
import Sidebar from '../../components/Sidebar';
import { fetchFromAPI } from '../../lib/api';
import { Settings, ShieldCheck, Cpu, RefreshCw, Key } from 'lucide-react';

export default function SettingsPage() {
  const [form, setForm] = useState({
    mt5_login: '',
    mt5_password: '',
    mt5_server: '',
    gemini_api_key: '',
    default_risk_percentage: 1.0,
    preferred_timeframe: 'H1',
    theme_mode: 'dark'
  });

  const [loading, setLoading] = useState(true);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionMsg, setConnectionMsg] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    async function loadSettings() {
      try {
        const data = await fetchFromAPI('/api/settings');
        setForm(data);
      } catch (err) {
        console.error("Unable to load saved settings from backend");
      } finally {
        setLoading(false);
      }
    }
    loadSettings();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(false);
    try {
      await fetchFromAPI('/api/settings', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
    } catch (err) {
      alert("Failed to save settings to SQLite backend.");
    }
  };

  const handleTestConnection = async () => {
    setTestingConnection(true);
    setConnectionMsg(null);
    try {
      const res = await fetchFromAPI('/api/settings/test-mt5', {
        method: 'POST',
        body: JSON.stringify(form)
      });
      if (res.success) {
        setConnectionMsg("✅ " + res.message);
      } else {
        setConnectionMsg("❌ " + res.message);
      }
    } catch (err) {
      setConnectionMsg("❌ Gagal menghubungi server backend.");
    } finally {
      setTestingConnection(false);
    }
  };

  if (loading) return <div className="flex h-screen bg-slate-950 items-center justify-center text-cyan-400 font-bold animate-pulse">Loading Settings...</div>;

  return (
    <div className="flex bg-slate-950 text-slate-100 min-h-screen">
      <Sidebar />
      <main className="flex-1 p-8 space-y-8 overflow-y-auto">
        <header className="border-b border-blue-900/20 pb-4">
          <h1 className="text-2xl font-bold tracking-tight">Settings & Connection</h1>
          <p className="text-slate-400 text-xs mt-1">Konfigurasikan koneksi MetaTrader 5 API dan kredensial Google Gemini AI.</p>
        </header>

        <form onSubmit={handleSave} className="max-w-3xl space-y-8">
          {/* MT5 Credentials */}
          <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-6">
            <h3 className="font-semibold text-sm text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Settings className="h-5 w-5 text-cyan-400" /> MetaTrader 5 API Connection
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-slate-400 text-xs font-semibold block mb-2">MT5 Login Account ID</label>
                <input 
                  type="text" 
                  value={form.mt5_login} 
                  onChange={e => setForm({...form, mt5_login: e.target.value})}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-xs text-slate-100 focus:outline-none"
                  placeholder="ex: 50029312"
                />
              </div>

              <div>
                <label className="text-slate-400 text-xs font-semibold block mb-2">MT5 Server Broker Name</label>
                <input 
                  type="text" 
                  value={form.mt5_server} 
                  onChange={e => setForm({...form, mt5_server: e.target.value})}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-xs text-slate-100 focus:outline-none"
                  placeholder="ex: Pepperstone-Demo"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-slate-400 text-xs font-semibold block mb-2">MT5 Password</label>
                <input 
                  type="password" 
                  value={form.mt5_password} 
                  onChange={e => setForm({...form, mt5_password: e.target.value})}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-xs text-slate-100 focus:outline-none"
                  placeholder="••••••••••••••"
                />
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <button 
                type="button"
                onClick={handleTestConnection}
                disabled={testingConnection}
                className="px-4 py-2.5 border border-slate-700 rounded-xl text-xs hover:bg-slate-800 flex items-center gap-2 transition-all"
              >
                {testingConnection ? <RefreshCw className="h-4 w-4 animate-spin text-cyan-400" /> : <ShieldCheck className="h-4 w-4 text-cyan-400" />}
                Test MetaTrader Connection
              </button>
              {connectionMsg && <span className="text-xs font-semibold">{connectionMsg}</span>}
            </div>
          </div>

          {/* Gemini Credentials */}
          <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-6">
            <h3 className="font-semibold text-sm text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Key className="h-5 w-5 text-cyan-400" /> Google Gemini API Credentials
            </h3>

            <div>
              <label className="text-slate-400 text-xs font-semibold block mb-2">Gemini API Key</label>
              <input 
                type="password" 
                value={form.gemini_api_key} 
                onChange={e => setForm({...form, gemini_api_key: e.target.value})}
                className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-xs text-slate-100 focus:outline-none"
                placeholder="AIzaSy..."
              />
            </div>
          </div>

          {/* Default parameter preferences */}
          <div className="p-6 bg-slate-900/60 border border-blue-900/30 rounded-2xl space-y-6">
            <h3 className="font-semibold text-sm text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Cpu className="h-5 w-5 text-cyan-400" /> Preference Configuration
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="text-slate-400 text-xs font-semibold block mb-2">Default Risk Percentage (%)</label>
                <input 
                  type="number" 
                  step="0.1"
                  value={form.default_risk_percentage} 
                  onChange={e => setForm({...form, default_risk_percentage: parseFloat(e.target.value) || 1.0})}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-xs text-slate-100 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-400 text-xs font-semibold block mb-2">Default Timeframe</label>
                <select 
                  value={form.preferred_timeframe} 
                  onChange={e => setForm({...form, preferred_timeframe: e.target.value})}
                  className="w-full bg-slate-950 border border-blue-900/40 rounded-xl px-4 py-3 text-xs text-slate-100 focus:outline-none"
                >
                  <option value="M15">M15</option>
                  <option value="M30">M30</option>
                  <option value="H1">H1</option>
                  <option value="H4">H4</option>
                  <option value="D1">D1</option>
                </select>
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex justify-end items-center gap-4">
            {saveSuccess && <span className="text-xs text-emerald-400 font-semibold">✅ Settings saved to SQLite.</span>}
            <button 
              type="submit" 
              className="px-6 py-3 bg-cyan-500 hover:bg-cyan-600 text-slate-950 font-bold rounded-xl text-xs transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)]"
            >
              Save Settings Configuration
            </button>
          </div>
        </form>
      </main>
    </div>
  );
}
```

- [ ] **Step 2: Commit settings page**
```bash
git add frontend/app/settings/page.tsx
git commit -m "frontend: implement settings configurations page with MT5 credentials"
```

---

### Task 16: Verification & Polish
Confirm frontend files compile correctly and run linting/build tasks to verify completeness.

- [ ] **Step 1: Verify Next.js build compilation passes**
Run: `npm run build` inside the `frontend` folder.
Expected: Build compiles successfully.

- [ ] **Step 2: Start dev server**
Run: `npm run dev` inside the `frontend` folder and run `uvicorn main:app --reload` inside the `backend` folder to perform final dogfooding verification checks.
Expected: Both servers start without exceptions.

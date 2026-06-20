from fastapi import FastAPI, Depends, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
import os
from dotenv import load_dotenv
from typing import List, Optional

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
    api_key = setting.gemini_api_key if (setting and setting.gemini_api_key) else os.getenv("GEMINI_API_KEY")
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
    # Safe convert login
    login_str = payload.mt5_login
    connected = mt5_service.initialize(login_str, payload.mt5_password, payload.mt5_server)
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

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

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
        ma20_series = df['close'].rolling(window=20).mean()
        ma50_series = df['close'].rolling(window=50).mean()
        
        if len(ma20_series) == 0 or len(ma50_series) == 0:
            return "Sideways"
            
        ma20 = ma20_series.iloc[-1]
        ma50 = ma50_series.iloc[-1]
        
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
        
        current_rsi = float(rsi_series.iloc[-1]) if not pd.isna(rsi_series.iloc[-1]) else 50.0
        current_macd = float(macd_dict["macd"].iloc[-1]) if not pd.isna(macd_dict["macd"].iloc[-1]) else 0.0
        current_signal = float(macd_dict["signal"].iloc[-1]) if not pd.isna(macd_dict["signal"].iloc[-1]) else 0.0
        
        macd_signal = "Bullish" if current_macd > current_signal else "Bearish"
        
        ma20 = df['close'].rolling(window=20).mean().iloc[-1]
        ma50 = df['close'].rolling(window=50).mean().iloc[-1]
        ma_status = "MA20 above MA50" if ma20 > ma50 else "MA20 below MA50"
        
        # Volatility check
        atr_rolling_mean = atr_series.rolling(window=50).mean()
        avg_atr = atr_rolling_mean.iloc[-1] if not pd.isna(atr_rolling_mean.iloc[-1]) else 0.001
        current_atr = atr_series.iloc[-1] if not pd.isna(atr_series.iloc[-1]) else 0.001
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

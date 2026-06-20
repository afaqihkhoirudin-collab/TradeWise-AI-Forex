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

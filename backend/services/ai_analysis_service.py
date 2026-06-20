import os
import google.generativeai as genai
from typing import Dict, Any, Optional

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
            "ai_summary": f"{technical_data.get('symbol', 'EURUSD')} sedang berada dalam tren {technical_data.get('trend_direction', 'Bullish')} pada timeframe {technical_data.get('timeframe', 'H1')}. Namun RSI berada di area {technical_data.get('rsi', 72)} dan harga mendekati resistance. Entry buy langsung memiliki risiko sedang-tinggi. Lebih aman menunggu breakout valid atau koreksi ke area support.",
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

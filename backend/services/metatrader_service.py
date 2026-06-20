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
            return {
                "connected": False,
                "account_name": "Demo Account (Error)",
                "server": "Demo-Server",
                "balance": 1000.0,
                "equity": 1000.0,
                "margin": 0.0,
                "free_margin": 1000.0,
                "profit": 0.0,
                "open_positions": 0
            }
            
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

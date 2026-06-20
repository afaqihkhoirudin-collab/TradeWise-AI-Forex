import pandas as pd
from services.technical_analysis_service import TechnicalAnalysisService

def test_analysis():
    # Setup mock data (100 bars of trend)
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

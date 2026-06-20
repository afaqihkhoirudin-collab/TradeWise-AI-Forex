from services.ai_analysis_service import AIAnalysisService

def test_ai_fallback():
    # Test fallback triggers without API Key
    service = AIAnalysisService(api_key=None)
    res = service.generate_ai_analysis({"symbol": "EURUSD", "trend_direction": "Bullish"})
    
    assert "ai_summary" in res
    assert "EURUSD sedang berada dalam tren Bullish" in res["ai_summary"]
    
    feedback = service.analyze_journal_entry({"symbol": "EURUSD", "emotion": "Fear"})
    assert "volatilitas" in feedback

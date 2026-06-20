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
        try:
            os.remove("./tradewise.db")
        except PermissionError:
            pass

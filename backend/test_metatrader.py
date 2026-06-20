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

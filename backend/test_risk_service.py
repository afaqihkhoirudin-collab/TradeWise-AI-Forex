from services.risk_service import RiskService

def test_risk_calculations():
    # Test lot sizing
    lot = RiskService.calculate_lot_size(
        account_balance=1000.0, 
        risk_percentage=1.0, 
        stop_loss_pips=20.0, 
        symbol="EURUSD"
    )
    # Risk Amount = 10 USD. Stop loss = 20 pips. Pip val = $10.
    # 10 / (20 * 10) = 10 / 200 = 0.05 lots
    assert lot == 0.05
    
    # Test risk score
    candles = [{"open": 1.0, "close": 1.01} for _ in range(5)]
    score = RiskService.calculate_risk_score(
        rsi=75, # Overbought: +20
        trend="Bullish",
        atr_volatility="High", # +15
        price=1.0900,
        support=1.0000,
        resistance=1.0910, # Near resistance: +25
        candles=candles
    )
    # 20 + 25 + 15 = 60
    assert score >= 60

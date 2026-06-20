export const DUMMY_ACCOUNT = {
  connected: false,
  account_name: "Demo Account (Offline)",
  server: "Demo-Server",
  balance: 1000.0,
  equity: 1024.0,
  margin: 120.0,
  free_margin: 904.0,
  profit: 24.0,
  open_positions: 2
};

export const DUMMY_ANALYSIS = {
  symbol: "EURUSD",
  timeframe: "H1",
  trend_direction: "Bullish",
  rsi: 72,
  macd_signal: "Bullish",
  moving_average_status: "MA20 above MA50",
  atr_volatility: "High",
  support: 1.0820,
  resistance: 1.0910,
  risk_score: 68,
  ai_summary: "EURUSD sedang berada dalam tren bullish pada timeframe H1. Namun RSI berada di area overbought dan harga mendekati resistance. Entry buy langsung memiliki risiko sedang-tinggi. Lebih aman menunggu breakout valid atau koreksi ke area support.",
  buy_risk_analysis: "Entry buy langsung cukup berisiko karena harga mendekati resistance dan RSI sudah tinggi.",
  sell_risk_analysis: "Sell saat ini melawan tren utama, sehingga perlu konfirmasi reversal yang kuat.",
  recommended_stop_loss: "Di bawah area support 1.0820",
  recommended_take_profit: "Dekat area resistance 1.0910",
  risk_warning: "Hindari entry karena FOMO. Gunakan risiko maksimal 1-2% per trade."
};

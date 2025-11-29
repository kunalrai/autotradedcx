export const PAIRS = [
  { id: 'B-BTC_USDT', name: 'BTC/USDT' },
  { id: 'B-ETH_USDT', name: 'ETH/USDT' },
  { id: 'B-SOL_USDT', name: 'SOL/USDT' },
  { id: 'B-DOGE_USDT', name: 'DOGE/USDT' },
];

export const INITIAL_BALANCE = 10000; // Fake USDT
export const REFRESH_RATE_MS = 3000; // 3 seconds
export const CANDLE_LIMIT = 50;

// Bot Logic Constants
export const SUPPORT_TOLERANCE = 0.005; // 0.5% tolerance for support zone
export const RESISTANCE_TOLERANCE = 0.005; // 0.5% tolerance for resistance zone
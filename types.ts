
export interface Candle {
  time: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface Trade {
  id: string;
  pair: string;
  type: 'BUY' | 'SELL';
  price: number;
  amount: number; // In coin units
  timestamp: number;
  profit?: number;
}

export interface BotState {
  isRunning: boolean;
  balance: number; // USDT
  holdings: number; // Coin amount
  totalProfit: number;
  trades: Trade[];
}

export interface Zone {
  top: number;
  bottom: number;
}

export interface MarketAnalysis {
  support: number;
  resistance: number;
  supplyZone: Zone;
  demandZone: Zone;
  ema20: number;
  trend: 'UP' | 'DOWN' | 'SIDEWAYS';
  lastUpdated: number;
}

export interface BalancePoint {
  time: number;
  equity: number;
}

export enum BotAction {
  IDLE = 'IDLE',
  BUYING = 'BUYING',
  SELLING = 'SELLING',
  WAITING_FOR_ENTRY = 'WAITING_FOR_ENTRY',
}

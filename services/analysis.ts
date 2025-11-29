import { Candle, MarketAnalysis } from '../types';

// Helper to calculate Exponential Moving Average
const calculateEMA = (data: number[], period: number): number => {
    if (data.length < period) return data[data.length - 1] || 0;
    
    const k = 2 / (period + 1);
    
    // Start with SMA for the first 'period' elements to initialize
    let ema = data.slice(0, period).reduce((sum, val) => sum + val, 0) / period;
    
    // Calculate EMA for the rest of the data points
    for (let i = period; i < data.length; i++) {
        ema = (data[i] * k) + (ema * (1 - k));
    }
    
    return ema;
};

export const calculateSupportResistance = (candles: Candle[]): MarketAnalysis => {
    if (candles.length < 20) {
        return { 
            support: 0, 
            resistance: 0, 
            supplyZone: { top: 0, bottom: 0 },
            demandZone: { top: 0, bottom: 0 },
            ema20: 0,
            trend: 'SIDEWAYS', 
            lastUpdated: Date.now() 
        };
    }

    // Look at the last N candles to find the lowest low and highest high
    // Excluding the very last candle as it is active and changing
    const analysisWindow = candles.slice(0, -1); 
    const prices = analysisWindow.map(c => c.close);
    
    const min = Math.min(...analysisWindow.map(c => c.low));
    const max = Math.max(...analysisWindow.map(c => c.high));
    
    // Identify Zones based on "Wick" theory
    // Demand Zone: From Lowest Low up to the body of that candle (or a minimum % buffer)
    const minCandle = analysisWindow.find(c => c.low === min) || analysisWindow[0];
    let demandTop = Math.min(minCandle.open, minCandle.close);
    
    // Enforce a minimum zone width of 0.3%
    if (demandTop < min * 1.003) {
        demandTop = min * 1.003;
    }

    const demandZone = {
        bottom: min,
        top: demandTop
    };

    // Supply Zone: From Highest High down to the body of that candle (or a minimum % buffer)
    const maxCandle = analysisWindow.find(c => c.high === max) || analysisWindow[0];
    let supplyBottom = Math.max(maxCandle.open, maxCandle.close);

    // Enforce a minimum zone width of 0.3%
    if (supplyBottom > max * 0.997) {
        supplyBottom = max * 0.997;
    }

    const supplyZone = {
        bottom: supplyBottom,
        top: max
    };
    
    // Calculate EMAs using the full available history in the analysis window
    const ema20 = calculateEMA(prices, 20);
    const ema5 = calculateEMA(prices, 5);

    let trend: 'UP' | 'DOWN' | 'SIDEWAYS' = 'SIDEWAYS';
    
    // Trend logic: if fast EMA (5) > slow EMA (20) by 0.1%, it's an uptrend
    if (ema5 > ema20 * 1.001) trend = 'UP';
    else if (ema5 < ema20 * 0.999) trend = 'DOWN';

    return {
        support: min,
        resistance: max,
        supplyZone,
        demandZone,
        ema20: ema20, // Dynamic Support/Resistance
        trend,
        lastUpdated: Date.now()
    };
};
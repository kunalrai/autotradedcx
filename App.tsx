import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchCandles } from './services/coindcx';
import { calculateSupportResistance } from './services/analysis';
import { analyzeMarketWithGemini } from './services/geminiService';
import { Candle, MarketAnalysis, BotState, BotAction, Trade, BalancePoint } from './types';
import { PAIRS, INITIAL_BALANCE, REFRESH_RATE_MS } from './constants';
import Chart from './components/Chart';
import BalanceChart from './components/BalanceChart';
import BotControl from './components/BotControl';
import TradeLog from './components/TradeLog';
import { Cpu, AlertTriangle, TrendingUp, TrendingDown, Minus } from 'lucide-react';

const App: React.FC = () => {
  // State
  const [selectedPair, setSelectedPair] = useState(PAIRS[0].id);
  const [candles, setCandles] = useState<Candle[]>([]);
  const [analysis, setAnalysis] = useState<MarketAnalysis>({ 
      support: 0, 
      resistance: 0, 
      supplyZone: { top: 0, bottom: 0 },
      demandZone: { top: 0, bottom: 0 },
      ema20: 0,
      trend: 'SIDEWAYS', 
      lastUpdated: 0 
  });
  const [currentPrice, setCurrentPrice] = useState<number>(0);
  const [botAction, setBotAction] = useState<BotAction>(BotAction.IDLE);
  const [geminiAnalysis, setGeminiAnalysis] = useState<string>("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Bot State
  const [botState, setBotState] = useState<BotState>({
    isRunning: true,
    balance: INITIAL_BALANCE,
    holdings: 0,
    totalProfit: 0,
    trades: []
  });

  // Balance History for Charting
  const [balanceHistory, setBalanceHistory] = useState<BalancePoint[]>([]);

  // Refs for infinite loop avoidance in effects
  const botStateRef = useRef(botState);
  useEffect(() => { botStateRef.current = botState; }, [botState]);

  // Load Data
  const loadData = useCallback(async () => {
    try {
      const data = await fetchCandles(selectedPair);
      if (data.length > 0) {
        setCandles(data);
        const lastCandle = data[data.length - 1];
        const newPrice = lastCandle.close;
        setCurrentPrice(newPrice);
        
        const newAnalysis = calculateSupportResistance(data);
        setAnalysis(newAnalysis);
        setError(null);

        // Update Balance History
        // Total Equity = Cash + (Holdings * Current Price)
        const currentEquity = botStateRef.current.balance + (botStateRef.current.holdings * newPrice);
        setBalanceHistory(prev => {
            const newHistory = [...prev, { time: Date.now(), equity: currentEquity }];
            // Keep last 100 points to keep chart performant
            return newHistory.slice(-100); 
        });
      }
    } catch (err) {
      setError("Failed to fetch market data.");
      console.error(err);
    }
  }, [selectedPair]);

  // Data Polling
  useEffect(() => {
    // Initial Load
    loadData();
    // Initialize balance history with starting balance
    setBalanceHistory([{ time: Date.now(), equity: INITIAL_BALANCE }]);

    const interval = setInterval(loadData, REFRESH_RATE_MS);
    return () => clearInterval(interval);
  }, [loadData]);

  const handleReset = () => {
      // Stop bot, reset balance to initial, clear trades
      setBotState({
          isRunning: false,
          balance: INITIAL_BALANCE,
          holdings: 0,
          totalProfit: 0,
          trades: []
      });
      // Reset history
      setBalanceHistory([{ time: Date.now(), equity: INITIAL_BALANCE }]);
      setBotAction(BotAction.IDLE);
  };

  const handleManualBuy = () => {
      if (botState.balance < 10) return;
      const price = currentPrice;
      const amountToBuy = (botState.balance * 0.98) / price;
      const tradeCost = amountToBuy * price;

      const newTrade: Trade = {
          id: Date.now().toString(),
          pair: selectedPair,
          type: 'BUY',
          price,
          amount: amountToBuy,
          timestamp: Date.now()
      };

      setBotState(prev => ({
          ...prev,
          balance: prev.balance - tradeCost,
          holdings: prev.holdings + amountToBuy,
          trades: [...prev.trades, newTrade]
      }));
  };

  const handleManualSell = () => {
      if (botState.holdings <= 0) return;
      const price = currentPrice;
      const saleValue = botState.holdings * price;
      
      const lastBuy = botState.trades.filter(t => t.type === 'BUY').pop();
      const profit = lastBuy ? (price - lastBuy.price) * botState.holdings : 0;

      const newTrade: Trade = {
          id: Date.now().toString(),
          pair: selectedPair,
          type: 'SELL',
          price,
          amount: botState.holdings,
          timestamp: Date.now(),
          profit: profit
      };

      setBotState(prev => ({
          ...prev,
          balance: prev.balance + saleValue,
          holdings: 0,
          totalProfit: prev.totalProfit + profit,
          trades: [...prev.trades, newTrade]
      }));
  };

  // Bot Logic Engine
  useEffect(() => {
    if (!botState.isRunning || candles.length === 0) {
      setBotAction(BotAction.IDLE);
      return;
    }

    const { demandZone, supplyZone, ema20, trend } = analysis;
    if (demandZone.top === 0 || supplyZone.bottom === 0) return;

    const price = currentPrice;
    const { balance, holdings } = botStateRef.current;

    // --- BUY SIGNALS ---
    // 1. Range Trading: Buy at Demand Zone
    //    Logic: Price dropped into the historic demand zone.
    const inDemandZone = price <= demandZone.top;

    // 2. Trend Trading: Buy at Dynamic Support
    //    Logic: If Trend is UP, we might not reach the demand zone.
    //    We buy if price pulls back to the EMA 20.
    //    Tolerance: Price is within 0.2% above or below EMA.
    const isNearEMA = price <= ema20 * 1.002 && price >= ema20 * 0.998;
    const isBullishPullback = trend === 'UP' && isNearEMA;

    const shouldBuy = (inDemandZone || isBullishPullback) && balance > 10;

    // --- SELL SIGNALS ---
    // 1. Range Trading: Sell at Supply Zone
    const inSupplyZone = price >= supplyZone.bottom;
    
    // 2. Trend Profit Taking (Optional but good practice)
    //    If we are way above EMA in a downtrend, or just general profit taking.
    //    For now, we stick to the user's "Sell on Resistance" rule. 
    //    In an uptrend, the Supply Zone (historic high) is the resistance.
    const shouldSell = inSupplyZone && holdings > 0.0001;

    if (shouldBuy) {
       setBotAction(BotAction.BUYING);
       
       // Execute Buy
       const amountToBuy = (balance * 0.98) / price; // Use 98% of balance
       const tradeCost = amountToBuy * price;
       
       const newTrade: Trade = {
           id: Date.now().toString(),
           pair: selectedPair,
           type: 'BUY',
           price,
           amount: amountToBuy,
           timestamp: Date.now()
       };

       setBotState(prev => ({
           ...prev,
           balance: prev.balance - tradeCost,
           holdings: prev.holdings + amountToBuy,
           trades: [...prev.trades, newTrade]
       }));

    } else if (shouldSell) {
       setBotAction(BotAction.SELLING);
       
       // Execute Sell
       const saleValue = holdings * price;
       
       const lastBuy = botStateRef.current.trades.filter(t => t.type === 'BUY').pop();
       const profit = lastBuy ? (price - lastBuy.price) * holdings : 0;

       const newTrade: Trade = {
           id: Date.now().toString(),
           pair: selectedPair,
           type: 'SELL',
           price,
           amount: holdings,
           timestamp: Date.now(),
           profit: profit
       };

       setBotState(prev => ({
           ...prev,
           balance: prev.balance + saleValue,
           holdings: 0,
           totalProfit: prev.totalProfit + profit,
           trades: [...prev.trades, newTrade]
       }));
    } else {
        setBotAction(BotAction.WAITING_FOR_ENTRY);
    }

  }, [candles, analysis, currentPrice, botState.isRunning, selectedPair]); 

  const handleGeminiAnalysis = async () => {
      setIsAnalyzing(true);
      const result = await analyzeMarketWithGemini(candles, analysis, currentPrice);
      setGeminiAnalysis(result);
      setIsAnalyzing(false);
  };

  const renderTrendIcon = () => {
      if (analysis.trend === 'UP') return <TrendingUp className="w-5 h-5 text-success" />;
      if (analysis.trend === 'DOWN') return <TrendingDown className="w-5 h-5 text-danger" />;
      return <Minus className="w-5 h-5 text-slate-400" />;
  };

  return (
    <div className="min-h-screen bg-background p-4 md:p-8 font-sans">
      {/* Header */}
      <header className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
            AutoTrade DCX
          </h1>
          <p className="text-slate-400 text-sm">Automated Supply & Demand Trading Bot</p>
        </div>
        
        <div className="flex items-center gap-4">
          <select 
            className="bg-surface text-white border border-slate-700 rounded px-4 py-2 outline-none focus:border-primary"
            value={selectedPair}
            onChange={(e) => setSelectedPair(e.target.value)}
          >
            {PAIRS.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <div className="text-right">
             <div className="text-xs text-slate-400">Current Price</div>
             <div className="text-xl font-mono font-bold text-white">${currentPrice.toFixed(2)}</div>
          </div>
        </div>
      </header>

      {error && (
          <div className="bg-danger/20 border border-danger text-danger p-3 rounded mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5"/> {error}
          </div>
      )}

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Chart & Analysis */}
        <div className="lg:col-span-2 space-y-6">
          <Chart data={candles} analysis={analysis} />
          
          <BalanceChart data={balanceHistory} />
          
          {/* AI Analysis Section */}
          <div className="bg-surface rounded-lg p-6 border border-slate-700">
             <div className="flex justify-between items-start mb-4">
                 <h2 className="text-lg font-bold flex items-center gap-2">
                     <Cpu className="w-5 h-5 text-purple-400" />
                     Gemini Market Analyst
                 </h2>
                 <button 
                    onClick={handleGeminiAnalysis}
                    disabled={isAnalyzing}
                    className="text-xs bg-purple-600 hover:bg-purple-700 text-white px-3 py-1 rounded transition-colors disabled:opacity-50"
                 >
                     {isAnalyzing ? 'Analyzing...' : 'Ask AI'}
                 </button>
             </div>
             <div className="text-slate-300 text-sm leading-relaxed bg-slate-900/50 p-4 rounded min-h-[100px]">
                 {geminiAnalysis ? (
                     <div className="whitespace-pre-line">{geminiAnalysis}</div>
                 ) : (
                     <span className="text-slate-500 italic">Click 'Ask AI' to get insights on the current market structure...</span>
                 )}
             </div>
          </div>
        </div>

        {/* Right Column: Bot Controls & Logs */}
        <div className="space-y-6">
          <BotControl 
            botState={botState} 
            onToggle={() => setBotState(prev => ({ ...prev, isRunning: !prev.isRunning }))}
            onReset={handleReset}
            onManualBuy={handleManualBuy}
            onManualSell={handleManualSell}
            currentAction={botAction}
          />
          
          <div className="grid grid-cols-1 gap-4">
            {/* Trend Indicator */}
            <div className="bg-surface p-4 rounded border border-slate-700 flex justify-between items-center">
                <div className="flex items-center gap-2">
                   {renderTrendIcon()}
                   <span className="font-bold text-sm">MARKET TREND</span>
                </div>
                <div className={`font-mono font-bold ${analysis.trend === 'UP' ? 'text-success' : analysis.trend === 'DOWN' ? 'text-danger' : 'text-slate-400'}`}>
                    {analysis.trend}
                </div>
             </div>

             <div className="bg-surface p-4 rounded border border-slate-700 flex justify-between items-center bg-emerald-950/20 border-emerald-900/50">
                <div>
                  <div className="text-xs text-emerald-400 mb-1 font-bold">DEMAND ZONE (BUY)</div>
                  <div className="text-lg font-mono font-bold text-success">
                      {analysis.demandZone.bottom.toFixed(2)} - {analysis.demandZone.top.toFixed(2)}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                    Floor
                </div>
             </div>
             
             <div className="bg-surface p-4 rounded border border-slate-700 flex justify-between items-center bg-red-950/20 border-red-900/50">
                <div>
                  <div className="text-xs text-red-400 mb-1 font-bold">SUPPLY ZONE (SELL)</div>
                  <div className="text-lg font-mono font-bold text-danger">
                      {analysis.supplyZone.bottom.toFixed(2)} - {analysis.supplyZone.top.toFixed(2)}
                  </div>
                </div>
                <div className="text-right text-xs text-slate-500">
                    Ceiling
                </div>
             </div>
          </div>

          <div className="h-[400px]">
             <TradeLog trades={botState.trades} />
          </div>
        </div>

      </div>
      
      {/* Footer */}
      <footer className="mt-12 text-center text-slate-500 text-xs">
          <p>
            DISCLAIMER: This is a simulation for educational purposes only. 
            Do not use this code for real financial trading without proper auditing and risk management.
            Market data provided by CoinDCX (or simulated fallback).
          </p>
      </footer>
    </div>
  );
};

export default App;
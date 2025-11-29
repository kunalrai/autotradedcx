import React from 'react';
import { BotState, BotAction } from '../types';
import { Play, Pause, DollarSign, Activity, Briefcase, RotateCcw, HandCoins } from 'lucide-react';

interface BotControlProps {
  botState: BotState;
  onToggle: () => void;
  onReset: () => void;
  onManualBuy: () => void;
  onManualSell: () => void;
  currentAction: BotAction;
}

const BotControl: React.FC<BotControlProps> = ({ 
  botState, 
  onToggle, 
  onReset, 
  onManualBuy, 
  onManualSell, 
  currentAction 
}) => {
  const plColor = botState.totalProfit >= 0 ? 'text-success' : 'text-danger';

  return (
    <div className="bg-surface rounded-lg p-6 shadow-lg border border-slate-700">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Activity className="w-5 h-5 text-primary" />
          Bot Control
        </h2>
        <div className="flex items-center gap-3">
            <button 
                onClick={onReset} 
                className="p-1.5 rounded-full text-slate-400 hover:text-white hover:bg-slate-700 transition-colors"
                title="Reset Portfolio & History"
            >
                <RotateCcw className="w-4 h-4" />
            </button>
            <div className={`px-3 py-1 rounded-full text-xs font-mono ${botState.isRunning ? 'bg-success/20 text-success' : 'bg-slate-700 text-slate-400'}`}>
            {botState.isRunning ? 'RUNNING' : 'STOPPED'}
            </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-slate-900/50 p-4 rounded-lg">
          <p className="text-slate-400 text-sm flex items-center gap-2">
            <DollarSign className="w-3 h-3" /> Balance
          </p>
          <p className="text-2xl font-mono font-bold text-white">${botState.balance.toFixed(2)}</p>
        </div>
        <div className="bg-slate-900/50 p-4 rounded-lg">
          <p className="text-slate-400 text-sm flex items-center gap-2">
            <Briefcase className="w-3 h-3" /> Holdings
          </p>
          <p className="text-2xl font-mono font-bold text-white">{botState.holdings.toFixed(6)}</p>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-slate-400">Total Profit/Loss</span>
          <span className={`font-mono font-bold ${plColor}`}>
            {botState.totalProfit > 0 ? '+' : ''}{botState.totalProfit.toFixed(2)} USD
          </span>
        </div>
        <div className="w-full bg-slate-700 h-2 rounded-full overflow-hidden">
          <div 
            className={`h-full ${botState.totalProfit >= 0 ? 'bg-success' : 'bg-danger'}`} 
            style={{ width: '100%', opacity: 0.5 }} 
          />
        </div>
      </div>

      <div className="mb-4">
         <p className="text-sm text-slate-400 mb-2">Current Status</p>
         <div className="p-3 bg-slate-800 rounded border border-slate-600 font-mono text-sm text-center">
             {currentAction === BotAction.IDLE && "Waiting for signal..."}
             {currentAction === BotAction.WAITING_FOR_ENTRY && "Watching Support Zone..."}
             {currentAction === BotAction.BUYING && <span className="text-success animate-pulse">EXECUTING BUY ORDER...</span>}
             {currentAction === BotAction.SELLING && <span className="text-danger animate-pulse">EXECUTING SELL ORDER...</span>}
         </div>
      </div>

      <div className="mb-4">
        <p className="text-sm text-slate-400 mb-2 flex items-center gap-2">
            <HandCoins className="w-3 h-3"/> Manual Override
        </p>
        <div className="grid grid-cols-2 gap-3">
            <button
                onClick={onManualBuy}
                disabled={botState.balance < 10}
                className="py-3 rounded bg-success/10 text-success border border-success/50 hover:bg-success/20 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-sm transition-all"
            >
                BUY MARKET
            </button>
            <button
                onClick={onManualSell}
                disabled={botState.holdings <= 0}
                className="py-3 rounded bg-danger/10 text-danger border border-danger/50 hover:bg-danger/20 disabled:opacity-30 disabled:cursor-not-allowed font-bold text-sm transition-all"
            >
                SELL MARKET
            </button>
        </div>
      </div>

      <button
        onClick={onToggle}
        className={`w-full py-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all ${
          botState.isRunning 
            ? 'bg-danger/10 text-danger hover:bg-danger/20 border border-danger/50' 
            : 'bg-primary text-white hover:bg-primary/90 shadow-[0_0_15px_rgba(59,130,246,0.5)]'
        }`}
      >
        {botState.isRunning ? (
          <>
            <Pause className="w-5 h-5" /> Stop Auto-Trading
          </>
        ) : (
          <>
            <Play className="w-5 h-5" /> Start Auto-Trading
          </>
        )}
      </button>
    </div>
  );
};

export default BotControl;
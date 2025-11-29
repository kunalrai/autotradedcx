
import React from 'react';
import { Trade } from '../types';
import { ArrowDownRight, ArrowUpRight, Clock } from 'lucide-react';

interface TradeLogProps {
  trades: Trade[];
}

const TradeLog: React.FC<TradeLogProps> = ({ trades }) => {
  return (
    <div className="bg-surface rounded-lg shadow-lg border border-slate-700 flex flex-col h-full">
      <div className="p-4 border-b border-slate-700">
        <h3 className="font-bold flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          Trade History
        </h3>
      </div>
      <div className="flex-1 overflow-y-auto p-2 space-y-2 max-h-[300px]">
        {trades.length === 0 ? (
          <div className="text-center text-slate-500 py-8 text-sm">No trades executed yet.</div>
        ) : (
          [...trades].reverse().map((trade) => (
            <div 
              key={trade.id} 
              className={`p-3 rounded border flex justify-between items-center ${
                trade.type === 'BUY' 
                  ? 'bg-success/10 border-success/20' 
                  : 'bg-danger/10 border-danger/20'
              }`}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-full ${trade.type === 'BUY' ? 'bg-success/20 text-success' : 'bg-danger/20 text-danger'}`}>
                  {trade.type === 'BUY' ? <ArrowDownRight className="w-4 h-4" /> : <ArrowUpRight className="w-4 h-4" />}
                </div>
                <div>
                  <div className={`font-bold text-sm ${trade.type === 'BUY' ? 'text-success' : 'text-danger'}`}>
                    {trade.type}
                  </div>
                  <div className="text-xs font-bold text-slate-300">
                    {trade.pair.replace('B-', '').replace('_', '/')}
                  </div>
                  <div className="text-xs text-slate-500">
                    {new Date(trade.timestamp).toLocaleTimeString()}
                  </div>
                </div>
              </div>
              <div className="text-right">
                <div className="font-mono font-bold text-sm">{trade.price.toFixed(2)}</div>
                <div className="text-xs text-slate-400">{trade.amount.toFixed(4)} Units</div>
                {trade.profit !== undefined && (
                   <div className={`text-xs font-bold ${trade.profit >= 0 ? 'text-success' : 'text-danger'}`}>
                       {trade.profit >= 0 ? '+' : ''}{trade.profit.toFixed(2)}
                   </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default TradeLog;

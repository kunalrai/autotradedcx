import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceArea,
  Area,
  Line
} from 'recharts';
import { Candle, MarketAnalysis } from '../types';

interface ChartProps {
  data: Candle[];
  analysis: MarketAnalysis;
  height?: number;
}

const Chart: React.FC<ChartProps> = ({ data, analysis, height = 400 }) => {
  const formatTime = (time: number) => {
    const date = new Date(time);
    return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}`;
  };

  // Calculate domain for Y-axis to focus on price action
  const minPrice = Math.min(...data.map(d => d.low)) * 0.995;
  const maxPrice = Math.max(...data.map(d => d.high)) * 1.005;

  // Enhance data with EMA for visualization if available
  // We attach the *latest* calculated EMA to the dataset for visualization purposes
  // In a full chart library we would calculate the historical EMA line, but here
  // we show the "current active" dynamic support level across the chart or just map it 
  // to the latest points. To make it look like a level the bot is watching, 
  // we'll project the current EMA value.
  const chartData = data.map(d => ({
      ...d,
      currentEMA: analysis.ema20
  }));

  return (
    <div className="w-full bg-surface rounded-lg p-4 shadow-lg border border-slate-700 relative overflow-hidden">
      <div className="absolute top-4 right-4 z-10 flex flex-col gap-2 items-end">
        <div className="flex items-center gap-2 text-xs font-mono bg-slate-900/80 px-2 py-1 rounded border border-danger/30">
            <span className="w-3 h-3 rounded-sm bg-danger/50 border border-danger"></span> 
            Supply: {analysis.supplyZone.bottom.toFixed(2)}
        </div>
        <div className="flex items-center gap-2 text-xs font-mono bg-slate-900/80 px-2 py-1 rounded border border-success/30">
            <span className="w-3 h-3 rounded-sm bg-success/50 border border-success"></span> 
            Demand: {analysis.demandZone.bottom.toFixed(2)}
        </div>
        <div className="flex items-center gap-2 text-xs font-mono bg-slate-900/80 px-2 py-1 rounded border border-yellow-500/30">
            <span className="w-3 h-1 rounded-sm bg-yellow-500"></span> 
            EMA (20): {analysis.ema20.toFixed(2)}
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={height}>
        <ComposedChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="time" 
            tickFormatter={formatTime} 
            stroke="#94a3b8" 
            fontSize={12}
            minTickGap={50}
          />
          <YAxis 
            domain={[minPrice, maxPrice]} 
            stroke="#94a3b8" 
            fontSize={12}
            tickFormatter={(val) => val.toFixed(0)}
            width={60}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={(value: number, name: string) => [value.toFixed(2), name === 'currentEMA' ? 'Dynamic Support (EMA)' : name]}
            labelFormatter={(label) => formatTime(label)}
          />
          
          {/* Demand Zone (Buy) */}
          <ReferenceArea 
            y1={analysis.demandZone.bottom} 
            y2={analysis.demandZone.top} 
            fill="#10b981" 
            fillOpacity={0.15}
            stroke="#10b981"
            strokeOpacity={0.3}
          />

          {/* Supply Zone (Sell) */}
          <ReferenceArea 
            y1={analysis.supplyZone.bottom} 
            y2={analysis.supplyZone.top} 
            fill="#ef4444" 
            fillOpacity={0.15}
            stroke="#ef4444"
            strokeOpacity={0.3}
          />
          
          <Area 
            type="monotone" 
            dataKey="close" 
            stroke="#3b82f6" 
            fillOpacity={1} 
            fill="url(#colorPrice)" 
          />

          <Line 
            type="monotone" 
            dataKey="currentEMA" 
            stroke="#eab308" 
            strokeWidth={2} 
            dot={false}
            strokeDasharray="5 5"
            activeDot={false}
          />

        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
};

export default Chart;
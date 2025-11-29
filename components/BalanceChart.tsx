import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Area,
  ReferenceLine
} from 'recharts';
import { BalancePoint } from '../types';
import { INITIAL_BALANCE } from '../constants';

interface BalanceChartProps {
  data: BalancePoint[];
  height?: number;
}

const BalanceChart: React.FC<BalanceChartProps> = ({ data, height = 200 }) => {
  const formatTime = (time: number) => {
    const date = new Date(time);
    return `${date.getHours()}:${date.getMinutes().toString().padStart(2, '0')}:${date.getSeconds().toString().padStart(2, '0')}`;
  };

  const currentEquity = data.length > 0 ? data[data.length - 1].equity : INITIAL_BALANCE;
  const isProfitable = currentEquity >= INITIAL_BALANCE;
  const color = isProfitable ? '#10b981' : '#ef4444'; // Emerald or Red

  // Calculate min/max for auto-scaling, adding some padding
  const minVal = Math.min(...data.map(d => d.equity), INITIAL_BALANCE) * 0.999;
  const maxVal = Math.max(...data.map(d => d.equity), INITIAL_BALANCE) * 1.001;

  return (
    <div className="w-full bg-surface rounded-lg p-4 shadow-lg border border-slate-700 relative">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-sm font-bold text-slate-300">Portfolio Equity History</h3>
        <div className={`text-sm font-mono font-bold ${isProfitable ? 'text-success' : 'text-danger'}`}>
             Current: ${currentEquity.toFixed(2)}
        </div>
      </div>
      
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="colorEquity" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3}/>
              <stop offset="95%" stopColor={color} stopOpacity={0}/>
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
          <XAxis 
            dataKey="time" 
            tickFormatter={formatTime} 
            stroke="#94a3b8" 
            fontSize={10}
            minTickGap={50}
          />
          <YAxis 
            domain={[minVal, maxVal]} 
            stroke="#94a3b8" 
            fontSize={10}
            tickFormatter={(val) => val.toFixed(2)}
            width={60}
          />
          <Tooltip 
            contentStyle={{ backgroundColor: '#1e293b', borderColor: '#475569', color: '#f8fafc' }}
            itemStyle={{ color: '#f8fafc' }}
            formatter={(value: number) => [`$${value.toFixed(2)}`, 'Total Equity']}
            labelFormatter={(label) => formatTime(label)}
          />
          <ReferenceLine y={INITIAL_BALANCE} stroke="#64748b" strokeDasharray="3 3" />
          <Area 
            type="monotone" 
            dataKey="equity" 
            stroke={color} 
            fillOpacity={1} 
            fill="url(#colorEquity)" 
            animationDuration={500}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default BalanceChart;

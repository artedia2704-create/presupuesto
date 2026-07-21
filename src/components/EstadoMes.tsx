/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Line, LineChart, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { CHART_DATA, formatCurrency } from '@/src/data';
import { motion } from 'motion/react';
import { PieChart as PieChartIcon } from 'lucide-react';
import { BudgetSummary } from '../types';
import { cn } from '../lib/utils';

interface EstadoMesProps {
  summary: BudgetSummary;
}

export function EstadoMes({ summary }: EstadoMesProps) {
  const percentSpent = Math.min(100, Math.round(summary.percentSpent));
  const remainingPercent = Math.max(0, 100 - percentSpent);

  // Adjust chart data to reflect the new budget line
  const adjustedChartData = CHART_DATA.map((point, index) => {
    // Linear distribution of budget over the points for visual reference
    const budgetAtPoint = (summary.monthlyBudget / (CHART_DATA.length - 1)) * index;
    return {
      ...point,
      budget: budgetAtPoint
    };
  });

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-[#1a1b1e] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col"
    >
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div className="text-blue-500">
            <PieChartIcon size={24} />
          </div>
          <h3 className="text-lg font-bold text-white">Estado del Mes</h3>
        </div>
        <div className="text-sm font-medium text-slate-400">
          <span className="text-white font-bold">$ {formatCurrency(summary.totalSpent)}</span> de $ {formatCurrency(summary.monthlyBudget)}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 h-[300px]">
        {/* Line Chart */}
        <div className="lg:col-span-3 h-full">
          <div className="flex items-center gap-6 mb-4 text-[10px] font-bold uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 bg-blue-500" />
              <span className="text-slate-400">Gastado</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-0.5 border-t border-dashed border-yellow-500" />
              <span className="text-slate-400">Presupuesto</span>
            </div>
          </div>
          
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={adjustedChartData} margin={{ top: 5, right: 20, left: -10, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff05" />
              <XAxis 
                dataKey="date" 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }} 
                dy={10}
                label={{ value: 'Días del Mes', position: 'insideBottom', offset: -5, fill: '#475569', fontSize: 10, fontWeight: 800 }}
              />
              <YAxis 
                axisLine={false} 
                tickLine={false} 
                tick={{ fill: '#64748b', fontSize: 10, fontWeight: 500 }}
                tickFormatter={(value) => `$${(value/1000000).toFixed(1)}M`}
              />
              <Tooltip 
                cursor={{ stroke: '#ffffff10', strokeWidth: 1 }}
                content={({ active, payload }) => {
                  if (active && payload && payload.length) {
                    return (
                      <div className="bg-[#0d0d0d] border border-white/10 p-3 rounded-xl shadow-2xl">
                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">
                          {payload[0].payload.date}
                        </p>
                        <div className="flex flex-col gap-0.5">
                          <p className="text-sm font-bold text-blue-400">
                            Gastado: $ {formatCurrency(payload[0].value as number)}
                          </p>
                          {payload[1] && (
                            <p className="text-[11px] font-medium text-yellow-500/80">
                              Meta: $ {formatCurrency(payload[1].value as number)}
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  }
                  return null;
                }}
              />
              <Line 
                type="monotone" 
                dataKey="spent" 
                stroke="#3b82f6" 
                strokeWidth={3} 
                dot={{ r: 4, fill: '#3b82f6', strokeWidth: 0 }}
                activeDot={{ r: 6, strokeWidth: 0 }}
              />
              <Line 
                type="monotone" 
                dataKey="budget" 
                stroke="#eab308" 
                strokeWidth={2} 
                strokeDasharray="5 5"
                dot={{ r: 4, fill: '#eab308', strokeWidth: 0 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Circular Gauge */}
        <div className="lg:col-span-1 flex flex-col items-center justify-center relative">
          <div className="relative w-40 h-40">
            {/* Background Circle */}
            <svg className="w-full h-full transform -rotate-90">
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="transparent"
                stroke="#ffffff05"
                strokeWidth="12"
              />
              {/* Progress Circle */}
              <circle
                cx="80"
                cy="80"
                r="70"
                fill="transparent"
                stroke={summary.percentSpent > 100 ? "#f43f5e" : "#3b82f6"}
                strokeWidth="12"
                strokeDasharray={440}
                strokeDashoffset={440 - (440 * percentSpent) / 100}
                strokeLinecap="round"
                className="transition-all duration-1000 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={cn("text-3xl font-black", summary.percentSpent > 100 ? "text-rose-500" : "text-white")}>
                {Math.round(summary.percentSpent)}%
              </span>
              <span className="text-[10px] font-bold text-slate-500 uppercase">Gastado</span>
            </div>
          </div>
          <div className="mt-6 flex flex-col items-center gap-1">
             <div className="flex items-center gap-2">
                <div className={cn("w-2 h-2 rounded-full", summary.availableBalance >= 0 ? "bg-emerald-500" : "bg-rose-500")} />
                <span className={cn("text-xs font-bold", summary.availableBalance >= 0 ? "text-emerald-500" : "text-rose-500")}>
                  {summary.availableBalance >= 0 ? `Queda: ${remainingPercent}%` : `Sobregiro: ${Math.round(summary.percentSpent - 100)}%`}
                </span>
             </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { formatCurrency } from '../data';
import { StatsCard } from './StatsCard';
import { EstadoMes } from './EstadoMes';
import { TransactionsTable } from './TransactionsTable';
import { Wallet, ArrowUpRight, ArrowDownRight, Plus, Check, Edit2 } from 'lucide-react';
import { motion } from 'motion/react';
import { Expense, BudgetSummary } from '../types';
import { useState } from 'react';

interface DashboardViewProps {
  expenses: Expense[];
  summary: BudgetSummary;
  onRegisterClick: () => void;
  onRegisterIncomeClick: () => void;
  onTransactionClick: (expense: Expense) => void;
  onSeeAllClick: () => void;
  onUpdateBudget: (newBudget: number) => void;
}

export function DashboardView({ 
  expenses, 
  summary, 
  onRegisterClick, 
  onRegisterIncomeClick,
  onTransactionClick, 
  onSeeAllClick,
  onUpdateBudget
}: DashboardViewProps) {
  const [isEditingBudget, setIsEditingBudget] = useState(false);
  const [tempBudget, setTempBudget] = useState(summary.monthlyBudget.toString());

  // Use the 3 most recent expenses for the "short list"
  const recentExpenses = expenses.slice(0, 3);

  const handleBudgetSubmit = () => {
    const newBudget = parseFloat(tempBudget);
    if (!isNaN(newBudget) && newBudget > 0) {
      onUpdateBudget(newBudget);
    }
    setIsEditingBudget(false);
  };

  const isBalancePositive = summary.availableBalance >= 0;

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      {/* Header */}
      <div className="flex flex-col gap-2">
        <h2 className="text-2xl font-black text-white tracking-tight">Dashboard</h2>
        <div className="flex items-center gap-2">
          <p className="text-sm text-slate-500 font-medium">Estado de cuenta:</p>
          <span className={`text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded ${
            isBalancePositive ? 'bg-emerald-500/10 text-emerald-500' : 'bg-rose-500/10 text-rose-500'
          }`}>
            {isBalancePositive ? 'Balance positivo' : 'Balance negativo'}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative p-6 rounded-xl border border-white/5 bg-[#1a1b1e] flex flex-col gap-1 overflow-hidden"
        >
          <div className="flex justify-between items-start mb-2">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-white/5 rounded-xl text-white">
                <Wallet size={20} />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-400">Presupuesto Mensual</p>
                {isEditingBudget ? (
                  <div className="flex items-center gap-2">
                    <span className="text-2xl font-bold text-white tracking-tight">$</span>
                    <input 
                      autoFocus
                      type="number"
                      className="bg-white/5 border border-white/10 rounded-lg px-2 py-1 text-xl font-bold text-white w-32 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      value={tempBudget}
                      onChange={(e) => setTempBudget(e.target.value)}
                      onBlur={handleBudgetSubmit}
                      onKeyDown={(e) => e.key === 'Enter' && handleBudgetSubmit()}
                    />
                  </div>
                ) : (
                  <h3 
                    onClick={() => {
                      setTempBudget(summary.monthlyBudget.toString());
                      setIsEditingBudget(true);
                    }}
                    className="text-2xl font-bold text-white tracking-tight cursor-pointer hover:text-indigo-400 transition-colors flex items-center gap-2"
                  >
                    $ {formatCurrency(summary.monthlyBudget)}
                    <Edit2 size={14} className="text-slate-600" />
                  </h3>
                )}
              </div>
            </div>
          </div>
          <p className="text-xs text-slate-500 font-medium">Límite máximo configurado</p>
        </motion.div>

        <StatsCard 
          title="Total Gastado"
          value={formatCurrency(summary.totalSpent)}
          icon={<ArrowUpRight size={20} className="text-yellow-500" />}
          badge={{ text: `${summary.percentSpent.toFixed(1)}% usado`, variant: 'warning' }}
        />
        <StatsCard 
          title="Saldo Disponible"
          value={formatCurrency(summary.availableBalance)}
          icon={isBalancePositive ? <ArrowDownRight size={20} className="text-emerald-500" /> : <ArrowUpRight size={20} className="text-rose-500" />}
          badge={{ 
            text: isBalancePositive ? `${(100 - summary.percentSpent).toFixed(1)}% libre` : `${Math.abs(summary.availableBalance / summary.monthlyBudget * 100).toFixed(1)}% sobregirado`, 
            variant: isBalancePositive ? 'success' : 'warning' 
          }}
          className={!isBalancePositive ? 'border-rose-500/20' : ''}
        />
      </section>

      {expenses.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center justify-center py-20 px-6 bg-[#1a1b1e] rounded-3xl border border-white/5 border-dashed"
        >
          <div className="w-20 h-20 bg-indigo-500/10 rounded-full flex items-center justify-center mb-6">
            <Plus size={40} className="text-indigo-500" />
          </div>
          <h3 className="text-2xl font-black text-white mb-2 text-center">Aún no hay gastos este mes</h3>
          <p className="text-slate-500 text-center mb-8 max-w-sm">Registra el primero y empieza a ver en qué se va la plata</p>
          <button 
            onClick={onRegisterClick}
            className="px-8 py-4 bg-[#5B3DF5] rounded-2xl text-sm font-black text-white hover:bg-[#4a2ed4] transition-all shadow-xl shadow-[#5B3DF5]/30 active:scale-95"
          >
            Registrar tu primer gasto
          </button>
        </motion.div>
      ) : (
        <>
          {/* Acciones Rápidas */}
          <section className="flex flex-col items-center gap-4 py-2">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Acciones rápidas</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-2xl mx-auto px-4">
              <button 
                onClick={onRegisterIncomeClick}
                className="w-full sm:flex-1 flex items-center justify-center gap-3 px-8 py-4 bg-emerald-500/5 border border-emerald-500/10 rounded-2xl text-sm font-black text-emerald-500 hover:bg-emerald-500/10 hover:border-emerald-500/20 transition-all active:scale-95 shadow-xl shadow-emerald-500/5 group h-[60px]"
              >
                <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                Registrar ingreso
              </button>
              <button 
                onClick={onRegisterClick}
                className="w-full sm:flex-1 flex items-center justify-center gap-3 px-8 py-4 bg-[#5B3DF5] border border-[#5B3DF5] rounded-2xl text-sm font-black text-white hover:bg-[#4a2ed4] hover:shadow-[#5B3DF5]/40 transition-all active:scale-95 shadow-xl shadow-[#5B3DF5]/20 group h-[60px]"
              >
                <Plus size={18} className="group-hover:rotate-90 transition-transform duration-300" />
                Registrar gasto
              </button>
            </div>
          </section>

          {/* Main Stats Chart */}
          <EstadoMes summary={summary} />

          {/* Short List Section */}
          <section>
            <div className="flex items-center justify-between mb-4">
               <h3 className="text-lg font-bold text-white">Movimientos Recientes</h3>
               <button 
                onClick={onSeeAllClick}
                className="text-xs font-black text-indigo-400 hover:text-indigo-300 transition-colors uppercase tracking-widest"
               >
                 Ver todos
               </button>
            </div>
            <TransactionsTable 
              expenses={recentExpenses} 
              onRowClick={onTransactionClick}
            />
          </section>
        </>
      )}
    </motion.div>
  );
}

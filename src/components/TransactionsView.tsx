/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { TransactionsTable } from './TransactionsTable';
import { Expense } from '../types';
import { Search, Filter } from 'lucide-react';

interface TransactionsViewProps {
  expenses: Expense[];
  onTransactionClick: (expense: Expense) => void;
  onRegisterClick: () => void;
}

export function TransactionsView({ expenses, onTransactionClick, onRegisterClick }: TransactionsViewProps) {
  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }}
      className="space-y-8"
    >
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-white tracking-tight">Movimientos</h2>
          <p className="text-sm text-slate-500 font-medium">Historial cronológico de tus gastos</p>
        </div>
        
        {expenses.length > 0 && (
          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" size={16} />
              <input 
                type="text"
                placeholder="Buscar gasto..."
                className="bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2 text-sm text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all w-64"
              />
            </div>
            <button className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-colors">
              <Filter size={20} />
            </button>
          </div>
        )}
      </div>

      {expenses.length === 0 ? (
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center justify-center py-20 px-6 bg-[#1a1b1e] rounded-3xl border border-white/5 border-dashed"
        >
          <div className="w-16 h-16 bg-slate-500/10 rounded-full flex items-center justify-center mb-6">
            <Filter size={32} className="text-slate-500" />
          </div>
          <h3 className="text-xl font-black text-white mb-2 text-center">Tus gastos van a vivir aquí</h3>
          <p className="text-slate-500 text-center mb-8 max-w-sm">Cada vez que pagues algo, lo registras y aparece en esta lista</p>
          <button 
            onClick={onRegisterClick}
            className="px-8 py-4 bg-[#5B3DF5] rounded-2xl text-sm font-black text-white hover:bg-[#4a2ed4] transition-all shadow-xl shadow-[#5B3DF5]/30 active:scale-95"
          >
            Registrar gasto
          </button>
        </motion.div>
      ) : (
        <TransactionsTable 
          expenses={expenses} 
          onRowClick={onTransactionClick}
        />
      )}
    </motion.div>
  );
}

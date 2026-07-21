/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { formatCurrency } from '@/src/data';
import { cn } from '@/src/lib/utils';
import { MoreVertical, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import { Expense } from '../types';

interface TransactionsTableProps {
  expenses: Expense[];
  onRowClick?: (expense: Expense) => void;
}

export function TransactionsTable({ expenses, onRowClick }: TransactionsTableProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="bg-[#1a1b1e] p-6 rounded-2xl border border-white/5 shadow-xl flex flex-col"
    >
      <div className="flex justify-between items-center mb-8">
        <h3 className="text-xl font-bold text-white">Transacciones</h3>
        <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-sm font-medium text-slate-300 hover:bg-white/10 transition-colors">
          Todas
          <ChevronDown size={16} />
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="text-left border-b border-white/5">
              <th className="pb-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Nombre</th>
              <th className="pb-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Categoría</th>
              <th className="pb-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-center">Tipo</th>
              <th className="pb-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Monto</th>
              <th className="pb-4 text-[10px] font-bold text-slate-500 uppercase tracking-wider text-right">Estado</th>
              <th className="pb-4 w-10"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/5">
            {expenses.map((expense, index) => (
              <motion.tr
                key={expense.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => onRowClick?.(expense)}
                className="group hover:bg-white/[0.02] transition-colors cursor-pointer"
              >
                <td className="py-4">
                  <div className="flex items-center gap-3">
                    <div className={cn(
                      "w-9 h-9 rounded-full flex items-center justify-center text-xs font-black text-white shadow-lg",
                      expense.avatarColor
                    )}>
                      {expense.isIncome ? '💰' : expense.initials}
                    </div>
                    <div>
                       <p className="text-sm font-semibold text-slate-200">{expense.name}</p>
                       <p className="text-[10px] text-slate-500 font-medium">{expense.date}</p>
                    </div>
                  </div>
                </td>
                <td className="py-4">
                  <span className="text-sm text-slate-400 font-medium">{expense.category}</span>
                </td>
                <td className="py-4 text-center">
                  <span className={cn(
                    "text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-tight",
                    expense.type === 'Económico' && "bg-yellow-500/10 text-yellow-500",
                    expense.type === 'Necesidad' && "bg-emerald-500/10 text-emerald-500",
                    expense.type === 'Prescindible' && "bg-rose-500/10 text-rose-500",
                    expense.type === 'Ingreso' && "bg-emerald-500/10 text-emerald-500"
                  )}>
                    {expense.type}
                  </span>
                </td>
                <td className="py-4 text-right">
                  <span className={cn(
                    "text-sm font-bold",
                    expense.isIncome ? "text-emerald-500" : "text-slate-200"
                  )}>
                    {expense.isIncome ? '+' : '$'} {formatCurrency(expense.amount)}
                  </span>
                </td>
                <td className="py-4 text-right">
                   <span className={cn(
                    "text-[9px] font-black px-2 py-0.5 rounded-md uppercase tracking-tight",
                    expense.status === 'Pagado' && "bg-emerald-500/10 text-emerald-500",
                    expense.status === 'Pendiente' && "bg-indigo-500/10 text-indigo-500",
                    expense.status === 'Cancelado' && "bg-slate-500/10 text-slate-500",
                    expense.status === 'Recibido' && "bg-emerald-500/10 text-emerald-500"
                  )}>
                    {expense.status}
                  </span>
                </td>
                <td className="py-4 text-right">
                  <button className="p-1 text-slate-600 hover:text-white transition-colors">
                    <MoreVertical size={18} />
                  </button>
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}

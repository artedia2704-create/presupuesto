/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, Edit3, Calendar, Clock, CreditCard, Tag, Info } from 'lucide-react';
import { Expense } from '../types';
import { formatCurrency } from '../data';
import { cn } from '../lib/utils';

interface DetailViewProps {
  expense: Expense | null;
  onBack: () => void;
}

export function DetailView({ expense, onBack }: DetailViewProps) {
  if (!expense) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-[50vh] flex items-center justify-center"
      >
        <p className="text-slate-500 font-medium text-lg italic">Selecciona un gasto en Movimientos para ver el detalle</p>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-3xl mx-auto"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-black text-white tracking-tight">Detalle del Gasto</h2>
        </div>
        <button 
          className="flex items-center gap-2 px-5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-bold text-slate-300 hover:bg-white/10 transition-colors opacity-50 cursor-not-allowed"
          title="Funcionalidad no implementada"
        >
          <Edit3 size={18} />
          Editar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Main Info Card */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-[#1a1b1e] p-8 rounded-3xl border border-white/5 shadow-2xl relative overflow-hidden">
            <div className="relative z-10">
              <div className={cn(
                "w-16 h-16 rounded-2xl flex items-center justify-center text-2xl font-black text-white mb-6 shadow-xl",
                expense.avatarColor
              )}>
                {expense.initials}
              </div>
              <h3 className="text-3xl font-black text-white mb-2">{expense.name}</h3>
              <p className="text-4xl font-black text-indigo-400 mb-8 tracking-tighter">
                $ {formatCurrency(expense.amount)}
              </p>

              <div className="grid grid-cols-2 gap-y-6 pt-8 border-t border-white/5">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/5 rounded-lg text-slate-500">
                    <Calendar size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Fecha</p>
                    <p className="text-sm font-bold text-slate-200">{expense.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/5 rounded-lg text-slate-500">
                    <Clock size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Hora</p>
                    <p className="text-sm font-bold text-slate-200">{expense.time}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/5 rounded-lg text-slate-500">
                    <Tag size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Categoría</p>
                    <p className="text-sm font-bold text-slate-200">{expense.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white/5 rounded-lg text-slate-500">
                    <CreditCard size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Método</p>
                    <p className="text-sm font-bold text-slate-200">{expense.paymentMethod}</p>
                  </div>
                </div>
              </div>
            </div>
            
            {/* Background decoration */}
            <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/5 rounded-full blur-[100px] pointer-events-none" />
          </div>

          <div className="bg-[#1a1b1e] p-8 rounded-3xl border border-white/5 shadow-xl">
             <div className="flex items-center gap-2 mb-4">
                <Info size={18} className="text-slate-500" />
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Descripción / Notas</h4>
             </div>
             <p className="text-slate-300 leading-relaxed font-medium">
                {expense.description || "Sin descripción adicional."}
             </p>
          </div>
        </div>

        {/* Side Status Card */}
        <div className="space-y-6">
          <div className="bg-[#1a1b1e] p-6 rounded-3xl border border-white/5 shadow-xl space-y-6">
            <div>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Estado del Pago</p>
              <div className={cn(
                "inline-flex px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight",
                expense.status === 'Pagado' && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
                expense.status === 'Pendiente' && "bg-indigo-500/10 text-indigo-500 border border-indigo-500/20",
                expense.status === 'Cancelado' && "bg-slate-500/10 text-slate-500 border border-slate-500/20"
              )}>
                {expense.status}
              </div>
            </div>

            <div>
              <p className="text-[10px] font-black text-slate-600 uppercase tracking-widest mb-3">Impacto en Presupuesto</p>
              <div className={cn(
                "inline-flex px-4 py-2 rounded-xl text-xs font-black uppercase tracking-tight",
                expense.type === 'Económico' && "bg-yellow-500/10 text-yellow-500 border border-yellow-500/20",
                expense.type === 'Necesidad' && "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20",
                expense.type === 'Prescindible' && "bg-rose-500/10 text-rose-500 border border-rose-500/20"
              )}>
                Prioridad: {expense.type}
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

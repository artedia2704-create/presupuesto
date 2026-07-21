/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { Expense } from '../types';
import { cn } from '../lib/utils';

interface RegisterViewProps {
  onSave: (expense: Omit<Expense, 'id' | 'initials' | 'avatarColor'>) => void;
  onCancel: () => void;
}

export function RegisterView({ onSave, onCancel }: RegisterViewProps) {
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    category: 'Alimentación',
    type: 'Económico' as Expense['type'],
    description: '',
    paymentMethod: 'Efectivo',
  });

  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic verification
    if (!formData.name || !formData.amount || Number(formData.amount) <= 0) {
      setError('Por favor completa todos los campos obligatorios con valores válidos.');
      return;
    }

    onSave({
      name: formData.name,
      amount: Number(formData.amount),
      category: formData.category,
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false }),
      type: formData.type,
      status: 'Pagado',
      description: formData.description,
      paymentMethod: formData.paymentMethod,
    });
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="flex items-center gap-4 mb-8">
        <button 
          onClick={onCancel}
          className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-2xl font-black text-white tracking-tight">Registrar Gasto</h2>
      </div>

      <form onSubmit={handleSubmit} className="bg-[#1a1b1e] p-8 rounded-3xl border border-white/5 shadow-2xl space-y-6">
        {error && (
          <div className="flex items-center gap-3 p-4 bg-rose-500/10 border border-rose-500/20 rounded-xl text-rose-500 text-sm">
            <AlertCircle size={18} />
            <span className="font-bold">{error}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Título del Gasto *</label>
            <input 
              type="text"
              placeholder="Ej. Almuerzo Ejecutivo"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Monto (COP) *</label>
            <input 
              type="number"
              placeholder="0"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
            />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Categoría</label>
            <select 
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all appearance-none"
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
            >
              <option value="Alimentación">Alimentación</option>
              <option value="Transporte">Transporte</option>
              <option value="Servicios">Servicios</option>
              <option value="Entretenimiento">Entretenimiento</option>
              <option value="Ropa">Ropa</option>
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Tipo de Gasto</label>
            <div className="flex p-1 bg-white/5 rounded-xl border border-white/10">
              {(['Económico', 'Necesidad', 'Prescindible'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setFormData({ ...formData, type })}
                  className={cn(
                    "flex-1 py-2 text-[10px] font-black uppercase tracking-tight rounded-lg transition-all",
                    formData.type === type 
                      ? "bg-indigo-600 text-white shadow-lg shadow-indigo-600/20" 
                      : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  {type}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Descripción</label>
          <textarea 
            placeholder="Añade detalles adicionales..."
            rows={3}
            className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:outline-none focus:ring-2 focus:ring-indigo-500/50 transition-all resize-none"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
        </div>

        <div className="flex gap-4 pt-4">
          <button 
            type="button"
            onClick={onCancel}
            className="flex-1 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-black text-slate-400 hover:bg-white/10 hover:text-white transition-all"
          >
            Cancelar
          </button>
          <button 
            type="submit"
            className="flex-1 py-4 bg-indigo-600 rounded-2xl text-sm font-black text-white hover:bg-indigo-500 transition-all shadow-xl shadow-indigo-600/20 flex items-center justify-center gap-2 active:scale-95"
          >
            <Save size={18} />
            Guardar Gasto
          </button>
        </div>
      </form>
    </motion.div>
  );
}

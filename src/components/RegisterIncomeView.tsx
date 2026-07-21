/**
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, DollarSign, Calendar, CreditCard, FileText, CheckCircle2 } from 'lucide-react';
import { Expense } from '../types';
import { formatCurrency } from '../data';

interface RegisterIncomeViewProps {
  onSave: (income: Omit<Expense, 'id' | 'initials' | 'avatarColor'>) => void;
  onCancel: () => void;
}

export function RegisterIncomeView({ onSave, onCancel }: RegisterIncomeViewProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Salario');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [paymentMethod, setPaymentMethod] = useState('Cuenta bancaria');
  const [observations, setObservations] = useState('');
  const [showSuccess, setShowSuccess] = useState(false);

  const categories = [
    'Salario', 'Trabajo independiente', 'Negocio', 'Inversiones', 
    'Regalo', 'Bonificación', 'Reembolso', 'Otro'
  ];

  const paymentMethods = [
    'Efectivo', 'Cuenta bancaria', 'Nequi', 'Daviplata', 'Tarjeta', 'Otro'
  ];

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const numAmount = parseFloat(amount.replace(/\./g, ''));
    
    if (!numAmount || numAmount <= 0) {
      alert('Por favor ingrese un valor válido mayor a cero.');
      return;
    }

    if (!description.trim()) {
      alert('Por favor ingrese una descripción.');
      return;
    }

    const newIncome: Omit<Expense, 'id' | 'initials' | 'avatarColor'> = {
      name: description,
      amount: numAmount,
      category,
      date,
      time: new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false }),
      type: 'Ingreso',
      status: 'Recibido',
      description: observations,
      paymentMethod,
      isIncome: true
    };

    setShowSuccess(true);
    setTimeout(() => {
      onSave(newIncome);
    }, 1500);
  };

  // Format currency while typing
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value === '') {
      setAmount('');
      return;
    }
    const formatted = new Intl.NumberFormat('es-CO').format(parseInt(value));
    setAmount(formatted);
  };

  if (showSuccess) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center space-y-4">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="w-20 h-20 bg-emerald-500 rounded-full flex items-center justify-center"
        >
          <CheckCircle2 size={48} className="text-white" />
        </motion.div>
        <motion.h2 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-2xl font-black text-white"
        >
          Ingreso registrado correctamente
        </motion.h2>
        <p className="text-slate-500">Actualizando tu presupuesto...</p>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-2xl mx-auto"
    >
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-4">
          <button 
            onClick={onCancel}
            className="p-2 bg-white/5 border border-white/10 rounded-xl text-slate-400 hover:text-white hover:bg-white/10 transition-all"
          >
            <ArrowLeft size={20} />
          </button>
          <div>
            <h2 className="text-2xl font-black text-white tracking-tight">Registrar Nuevo Ingreso</h2>
            <p className="text-sm text-slate-500 font-medium">Agrega dinero a tu presupuesto mensual</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-[#1a1b1e] p-8 rounded-3xl border border-white/5 shadow-2xl space-y-6">
          {/* Amount Field */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
              <DollarSign size={12} className="text-emerald-500" />
              Valor del ingreso (COP) *
            </label>
            <div className="relative group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-2xl font-black text-slate-500 group-focus-within:text-emerald-500 transition-colors">$</span>
              <input
                type="text"
                required
                placeholder="0"
                className="w-full bg-white/[0.02] border border-white/10 rounded-2xl py-4 pl-10 pr-4 text-3xl font-black text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all placeholder:text-slate-800"
                value={amount}
                onChange={handleAmountChange}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Description */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <FileText size={12} />
                Descripción *
              </label>
              <input
                type="text"
                required
                placeholder="Ej. Salario, Freelance..."
                className="w-full bg-white/[0.02] border border-white/10 rounded-xl p-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>

            {/* Category */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                📂 Categoría
              </label>
              <select
                className="w-full bg-white/[0.02] border border-white/10 rounded-xl p-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none cursor-pointer"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map(cat => (
                  <option key={cat} value={cat} className="bg-[#1a1b1e]">{cat}</option>
                ))}
              </select>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <Calendar size={12} />
                Fecha del ingreso
              </label>
              <input
                type="date"
                required
                className="w-full bg-white/[0.02] border border-white/10 rounded-xl p-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all cursor-pointer"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>

            {/* Payment Method */}
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                <CreditCard size={12} />
                Medio de pago
              </label>
              <select
                className="w-full bg-white/[0.02] border border-white/10 rounded-xl p-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all appearance-none cursor-pointer"
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
              >
                {paymentMethods.map(method => (
                  <option key={method} value={method} className="bg-[#1a1b1e]">{method}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Observations */}
          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
              📝 Observaciones
            </label>
            <textarea
              placeholder="Notas adicionales..."
              rows={3}
              className="w-full bg-white/[0.02] border border-white/10 rounded-xl p-3 text-sm font-medium text-white focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all resize-none"
              value={observations}
              onChange={(e) => setObservations(e.target.value)}
            />
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-4 pt-4">
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-6 py-4 bg-white/5 border border-white/10 rounded-2xl text-sm font-bold text-slate-400 hover:bg-white/10 transition-all"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="flex-1 px-6 py-4 bg-[#5B3DF5] border border-[#5B3DF5] rounded-2xl text-sm font-bold text-white hover:bg-[#4a2ed4] shadow-[0_10px_20px_-10px_rgba(91,61,245,0.5)] transition-all flex items-center justify-center gap-2"
          >
            <Save size={18} />
            Guardar ingreso
          </button>
        </div>
      </form>
    </motion.div>
  );
}

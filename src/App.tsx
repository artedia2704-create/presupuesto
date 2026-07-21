/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { MOCK_EXPENSES } from './data';
import { Bot } from 'lucide-react';
import { DashboardView } from './components/DashboardView';
import { TransactionsView } from './components/TransactionsView';
import { DetailView } from './components/DetailView';
import { RegisterView } from './components/RegisterView';
import { RegisterIncomeView } from './components/RegisterIncomeView';
import { AssistantDrawer } from './components/AssistantDrawer';
import { TopBar } from './components/TopBar';
import { Expense } from './types';

type ViewState = 'dashboard' | 'transactions' | 'detail' | 'register' | 'register-income';

export default function App() {
  const [currentView, setCurrentView] = useState<ViewState>('dashboard');
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budget, setBudget] = useState<number>(3500000);
  const [selectedExpense, setSelectedExpense] = useState<Expense | null>(null);

  const totalSpent = expenses.filter(e => !e.isIncome).reduce((acc, exp) => acc + exp.amount, 0);
  const totalIncomes = expenses.filter(e => e.isIncome).reduce((acc, exp) => acc + exp.amount, 0);
  const availableBalance = (budget + totalIncomes) - totalSpent;
  const percentSpent = (totalSpent / (budget + totalIncomes)) * 100;

  const summary = {
    monthlyBudget: budget + totalIncomes,
    totalSpent,
    availableBalance,
    percentSpent,
  };

  const handleNavigate = (view: string) => {
    setCurrentView(view as ViewState);
  };

  const handleTransactionClick = (expense: Expense) => {
    setSelectedExpense(expense);
    setCurrentView('detail');
  };

  const createTransaction = (newTransaction: Omit<Expense, 'id' | 'initials' | 'avatarColor'>) => {
    const avatarColors = ['bg-indigo-500', 'bg-emerald-500', 'bg-orange-500', 'bg-purple-500', 'bg-rose-500', 'bg-blue-500'];
    const initials = newTransaction.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const transactionToAdd: Expense = {
      ...newTransaction,
      id: Math.random().toString(36).substring(2, 9),
      initials,
      avatarColor: newTransaction.isIncome ? 'bg-emerald-500' : avatarColors[Math.floor(Math.random() * avatarColors.length)],
    };

    setExpenses([transactionToAdd, ...expenses]);
    setCurrentView('dashboard');
  };

  const handleSaveExpense = (newExpense: Omit<Expense, 'id' | 'initials' | 'avatarColor'>) => {
    createTransaction(newExpense);
  };

  const handleSaveIncome = (newIncome: Omit<Expense, 'id' | 'initials' | 'avatarColor'>) => {
    createTransaction(newIncome);
  };

  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0d0d0d] text-white font-sans selection:bg-indigo-500/30">
      {/* Main Content Area */}
      <main className="flex flex-col min-h-screen">
        <TopBar onHomeClick={() => setCurrentView('dashboard')} />

        <div className="flex-1 p-8 max-w-7xl mx-auto w-full relative">
          {currentView === 'dashboard' && (
            <DashboardView 
              expenses={expenses} 
              summary={summary}
              onRegisterClick={() => setCurrentView('register')} 
              onRegisterIncomeClick={() => setCurrentView('register-income')}
              onTransactionClick={handleTransactionClick}
              onSeeAllClick={() => setCurrentView('transactions')}
              onUpdateBudget={setBudget}
            />
          )}

          {currentView === 'transactions' && (
            <TransactionsView 
              expenses={expenses} 
              onTransactionClick={handleTransactionClick}
              onRegisterClick={() => setCurrentView('register')}
            />
          )}

          {currentView === 'detail' && (
            <DetailView 
              expense={selectedExpense} 
              onBack={() => setCurrentView('transactions')} 
            />
          )}

          {currentView === 'register' && (
            <RegisterView 
              onSave={handleSaveExpense} 
              onCancel={() => setCurrentView('dashboard')} 
            />
          )}

          {currentView === 'register-income' && (
            <RegisterIncomeView 
              onSave={handleSaveIncome} 
              onCancel={() => setCurrentView('dashboard')} 
            />
          )}

          {/* Floating Assistant Button */}
          <button
            onClick={() => setIsAssistantOpen(true)}
            className="fixed bottom-8 right-8 w-16 h-16 bg-[#5B3DF5] rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-500/40 hover:scale-110 active:scale-95 transition-all z-50 group overflow-hidden"
          >
            <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
            <Bot size={28} />
          </button>

          <AssistantDrawer 
            isOpen={isAssistantOpen} 
            onClose={() => setIsAssistantOpen(false)}
            onRegisterExpense={handleSaveExpense}
            summary={summary}
            userName="Arte"
          />
        </div>

        {/* Footer */}
        <footer className="px-8 py-6 text-center border-t border-white/5 mt-auto">
           <p className="text-[10px] font-bold text-slate-600 uppercase tracking-widest">
            Mi Presupuesto • v2.5.0 • Colombia
          </p>
        </footer>
      </main>
    </div>
  );
}

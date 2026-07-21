/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { 
  LayoutDashboard, 
  ArrowRightLeft, 
  Grid2X2, 
  CreditCard, 
  BarChart3,
  Headset,
  LogOut,
  Wallet
} from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

interface SidebarProps {
  currentView: string;
  onNavigate: (view: string) => void;
}

const navItems = [
  { id: 'dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { id: 'transactions', icon: ArrowRightLeft, label: 'Transacciones', badge: 12 },
  { id: 'categories', icon: Grid2X2, label: 'Categorías' },
  { id: 'payments', icon: CreditCard, label: 'Pagos' },
  { id: 'reports', icon: BarChart3, label: 'Reportes' },
];

export function Sidebar({ currentView, onNavigate }: SidebarProps) {
  return (
    <aside className="w-64 bg-[#0d0d0d] border-r border-white/5 flex flex-col h-screen fixed left-0 top-0 z-50">
      <div className="p-6 flex items-center gap-3 mb-8">
        <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-lg shadow-indigo-500/20">
          <Wallet size={20} />
        </div>
        <h1 className="text-sm font-black text-white tracking-tight">Mi Presupuesto</h1>
      </div>

      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item, index) => {
          const isActive = currentView === item.id || (currentView === 'detail' && item.id === 'transactions');
          
          return (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "flex items-center justify-between px-4 py-3 rounded-xl cursor-pointer transition-all duration-200 group",
                isActive 
                  ? "bg-indigo-600/10 text-indigo-400 border border-indigo-500/10" 
                  : "text-slate-500 hover:text-slate-300 hover:bg-white/5"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon size={20} className={cn(isActive ? "text-indigo-400" : "text-slate-500 group-hover:text-slate-300")} />
                <span className="text-sm font-bold tracking-tight">{item.label}</span>
              </div>
              {item.badge && (
                <span className="text-[10px] font-black bg-yellow-500 text-black px-1.5 py-0.5 rounded-full shadow-lg shadow-yellow-500/20">
                  {item.badge}
                </span>
              )}
            </motion.div>
          );
        })}
      </nav>

      <div className="p-4 space-y-2 border-t border-white/5">
        <div className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-slate-300 cursor-pointer transition-colors">
          <Headset size={20} />
          <span className="text-sm font-bold tracking-tight">Help & Support</span>
        </div>
        <div className="flex items-center gap-3 px-4 py-3 text-slate-500 hover:text-rose-400 cursor-pointer transition-colors">
          <LogOut size={20} />
          <span className="text-sm font-bold tracking-tight">Log Out</span>
        </div>
      </div>
    </aside>
  );
}

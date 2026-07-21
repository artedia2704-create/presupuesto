/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode } from 'react';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

interface StatsCardProps {
  title: string;
  value: string;
  icon: ReactNode;
  description?: string;
  className?: string;
  badge?: {
    text: string;
    variant: 'success' | 'warning' | 'info';
  };
}

export function StatsCard({ title, value, icon, description, className, badge }: StatsCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={cn(
        "relative p-6 rounded-xl border border-white/5 bg-[#1a1b1e] flex flex-col gap-1 overflow-hidden",
        className
      )}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-white/5 rounded-xl text-white">
            {icon}
          </div>
          <div>
            <p className="text-sm font-medium text-slate-400">{title}</p>
            <h3 className="text-2xl font-bold text-white tracking-tight">$ {value}</h3>
          </div>
        </div>
        
        {badge && (
          <span className={cn(
            "text-[10px] font-bold px-2.5 py-1 rounded-full",
            badge.variant === 'success' && "bg-emerald-500/10 text-emerald-500",
            badge.variant === 'warning' && "bg-rose-500/10 text-rose-500",
            badge.variant === 'info' && "bg-blue-500/10 text-blue-500"
          )}>
            {badge.text}
          </span>
        )}
      </div>
      
      {description && (
        <p className="text-xs text-slate-500 font-medium">{description}</p>
      )}
    </motion.div>
  );
}

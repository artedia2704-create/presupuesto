/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ArrowLeft, Moon, Share2, Globe, Settings, Rocket } from 'lucide-react';

interface TopBarProps {
  onHomeClick: () => void;
}

export function TopBar({ onHomeClick }: TopBarProps) {
  return (
    <header className="h-16 flex items-center justify-between px-8 bg-[#0d0d0d] border-b border-white/5 sticky top-0 z-40">
      <div className="flex items-center gap-4">
        <button 
          onClick={onHomeClick}
          className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-slate-300 hover:bg-white/10 transition-colors"
        >
          <ArrowLeft size={14} />
          Back to start
        </button>
      </div>

      <div className="flex items-center gap-4">
        <button className="p-2 text-slate-500 hover:text-white transition-colors">
          <Moon size={20} />
        </button>
        <div className="h-4 w-[1px] bg-white/10 mx-1" />
        <button className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-slate-300 hover:bg-white/10 transition-colors">
          <Globe size={14} />
          Remix
        </button>
        <button className="flex items-center gap-2 px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs font-bold text-slate-300 hover:bg-white/10 transition-colors">
          <Share2 size={14} />
          Share
        </button>
        <button className="flex items-center gap-2 px-4 py-1.5 bg-indigo-600 rounded-lg text-xs font-black text-white hover:bg-indigo-500 transition-colors shadow-lg shadow-indigo-500/20">
          Publish
        </button>
        <button className="p-2 text-slate-500 hover:text-white transition-colors">
          <Settings size={20} />
        </button>
      </div>
    </header>
  );
}

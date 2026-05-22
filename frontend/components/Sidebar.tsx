import React from 'react';
import { LayoutDashboard, CloudUpload, BarChart3, Settings, HelpCircle, FileAudio } from 'lucide-react';
import { motion } from 'framer-motion';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  hasData: boolean;
}

export default function Sidebar({ activeTab, setActiveTab, hasData }: SidebarProps) {
  const navItems = [
    { id: 'upload', label: 'Upload Recording', icon: CloudUpload },
    { id: 'dashboard', label: 'Analysis Dashboard', icon: LayoutDashboard, disabled: !hasData },
    { id: 'analytics', label: 'Analytics Summary', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="hidden md:flex flex-col w-64 h-screen fixed left-0 top-0 glass-panel border-r border-slate-800 text-slate-300 p-6 z-20">
      {/* Brand Logo */}
      <div className="flex items-center gap-3 mb-10 px-2">
        <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
          <FileAudio className="h-5 w-5 text-white" />
        </div>
        <div>
          <h1 className="text-xl font-bold bg-gradient-to-r from-white via-indigo-200 to-indigo-400 bg-clip-text text-transparent">
            AuraCast
          </h1>
          <span className="text-[10px] text-indigo-400 font-semibold tracking-wider uppercase">
            Call Recorder AI
          </span>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => !item.disabled && setActiveTab(item.id)}
              disabled={item.disabled}
              className={`w-full flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 relative ${
                item.disabled
                  ? 'opacity-40 cursor-not-allowed text-slate-600'
                  : isActive
                  ? 'text-white'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/40'
              }`}
            >
              {isActive && (
                <motion.div
                  layoutId="activeNavIndicator"
                  className="absolute inset-0 bg-indigo-600/10 border border-indigo-500/20 rounded-xl"
                  initial={false}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              
              <Icon className={`h-5 w-5 relative z-10 ${isActive ? 'text-indigo-400' : 'text-slate-400'}`} />
              <span className="relative z-10">{item.label}</span>
              
              {item.disabled && (
                <span className="ml-auto text-[9px] bg-slate-800 text-slate-500 px-1.5 py-0.5 rounded border border-slate-700">
                  Locked
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* Footer Info */}
      <div className="mt-auto border-t border-slate-800/80 pt-6 space-y-3">
        <a 
          href="#help" 
          className="flex items-center gap-3 px-4 py-2 text-sm text-slate-400 hover:text-slate-200 transition-colors"
        >
          <HelpCircle className="h-4.5 w-4.5" />
          <span>Documentation</span>
        </a>
        <div className="px-4 py-3 bg-slate-900/50 rounded-xl border border-slate-800/50 text-[11px] text-slate-500">
          <p className="font-semibold text-slate-400 mb-1">API Key Configured</p>
          <p className="font-mono truncate">gsk_YksciI1Kv37Fh...60EDyz4</p>
        </div>
      </div>
    </div>
  );
}

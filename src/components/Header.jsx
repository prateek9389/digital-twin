import React from 'react';
import { Bell, UserCircle, Search } from 'lucide-react';
import { useAppContext } from '../context/AppContext';

const Header = () => {
  const { simulationAlerts } = useAppContext();
  
  return (
    <header className="bg-slate-900/40 backdrop-blur-xl h-16 border-b border-slate-800 flex items-center justify-between px-8 z-20 w-full relative">
      <div className="flex items-center w-1/3">
        <div className="relative w-full max-w-md group">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center transition-colors group-focus-within:text-cyan-400">
            <Search size={18} className="text-slate-500" />
          </span>
          <input 
            type="text" 
            placeholder="Search AI insights, patients..." 
            className="w-full bg-slate-800/50 border border-slate-700/50 text-slate-200 placeholder-slate-500 focus:border-cyan-500/50 focus:bg-slate-800 focus:ring-1 focus:ring-cyan-500 rounded-xl pl-10 pr-4 py-2 text-sm outline-none transition-all shadow-inner"
          />
        </div>
      </div>
      
      <div className="flex items-center space-x-6">
        <div className="relative cursor-pointer text-slate-400 hover:text-cyan-400 transition-colors">
          <Bell size={22} className="drop-shadow-lg" />
          {simulationAlerts.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-gradient-to-r from-red-500 to-pink-500 rounded-full w-4 h-4 flex items-center justify-center text-[10px] text-white font-bold animate-pulse shadow-[0_0_10px_rgba(239,68,68,0.8)]">
              {simulationAlerts.length}
            </span>
          )}
        </div>
        <div className="flex items-center space-x-3 border-l border-slate-700/80 pl-6 cursor-pointer group">
          <div className="relative">
            <div className="absolute inset-0 bg-cyan-400 blur opacity-20 group-hover:opacity-40 transition-opacity rounded-full"></div>
            <UserCircle size={32} className="text-slate-300 group-hover:text-cyan-300 transition-colors relative z-10" />
          </div>
          <div className="hidden md:block">
            <p className="text-sm font-semibold text-slate-200 leading-tight group-hover:text-white transition-colors">Admin Access</p>
            <p className="text-xs text-cyan-400/80 tracking-wider">DIRECTOR LEVEL</p>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;

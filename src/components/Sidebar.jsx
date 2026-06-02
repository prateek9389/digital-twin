import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Stethoscope, Bed, ActivitySquare, Box, FileText, Zap } from 'lucide-react';

const Sidebar = () => {
  const location = useLocation();
  
  const navItems = [
    { name: 'Dashboard', path: '/', icon: <LayoutDashboard size={20} /> },
    { name: 'Patients', path: '/patients', icon: <Users size={20} /> },
    { name: 'Staff', path: '/staff', icon: <Stethoscope size={20} /> },
    { name: 'Resources', path: '/resources', icon: <Bed size={20} /> },
    { name: 'Simulation', path: '/simulation', icon: <ActivitySquare size={20} /> },
    { name: '3D View', path: '/3d-view', icon: <Box size={20} /> },
    { name: 'Reports', path: '/reports', icon: <FileText size={20} /> },
  ];

  return (
    <div className="w-64 bg-slate-900/60 backdrop-blur-xl h-screen border-r border-slate-800/80 flex flex-col pt-4 z-20 shadow-2xl relative">
      <div className="px-6 mb-8 flex items-center justify-center space-x-2">
        <Zap className="text-cyan-400 fill-cyan-400/20" size={24} />
        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-cyan-400 to-blue-500 tracking-wider text-center leading-tight">
          Digital Twin
        </h1>
      </div>
      <nav className="flex-1 px-4 space-y-2">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.name}
              to={item.path}
              className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-300 relative group overflow-hidden ${
                isActive 
                  ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/5 text-cyan-400 font-medium shadow-[0_0_20px_rgba(34,211,238,0.05)] border border-cyan-500/20' 
                  : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200 border border-transparent'
              }`}
            >
              <div className={`transition-transform duration-300 ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'group-hover:scale-110'}`}>
                {item.icon}
              </div>
              <span className="tracking-wide text-sm">{item.name}</span>
              {isActive && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)] rounded-r-md"></div>
              )}
            </Link>
          );
        })}
      </nav>
      <div className="p-4 border-t border-slate-800/80 text-xs text-slate-500 font-medium text-center">
        System Active
      </div>
    </div>
  );
};

export default Sidebar;

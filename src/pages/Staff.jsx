import React from 'react';
import { useAppContext } from '../context/AppContext';
import { User, ShieldAlert, CheckCircle, Cpu } from 'lucide-react';

const Staff = () => {
  const { staff } = useAppContext();

  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'text-teal-400 bg-teal-500/10 border-teal-500/30 shadow-[0_0_10px_rgba(45,212,191,0.2)]';
      case 'busy': return 'text-amber-400 bg-amber-500/10 border-amber-500/30 shadow-[0_0_10px_rgba(245,158,11,0.2)]';
      case 'off': return 'text-slate-500 bg-slate-800 border-slate-700';
      default: return 'text-slate-400 bg-slate-800';
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center">
            <Cpu className="mr-3 text-cyan-400" /> Medical Staff
          </h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Real-time workload and availability tracking.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {staff.map((member) => (
          <div key={member.id} className="bg-slate-900/60 backdrop-blur-md rounded-2xl p-6 border border-slate-700/50 shadow-lg hover:shadow-[0_0_20px_rgba(34,211,238,0.1)] transition-all relative overflow-hidden group">
            
            <div className={`absolute top-0 left-0 w-full h-1 ${
              member.status === 'available' ? 'bg-gradient-to-r from-teal-400 to-emerald-400 shadow-[0_0_10px_rgba(45,212,191,0.8)]' : 
              member.status === 'busy' ? 'bg-gradient-to-r from-amber-400 to-orange-400 shadow-[0_0_10px_rgba(245,158,11,0.8)]' : 'bg-slate-700'
            }`} />
            
            <div className="flex justify-between items-start mb-5 mt-2">
              <div className="w-12 h-12 rounded-xl bg-slate-800 text-cyan-400 border border-slate-700 flex items-center justify-center font-bold text-xl shadow-inner group-hover:border-cyan-500/50 transition-colors">
                {member.name.split(' ').map(n => n[0]).join('').substring(0,2)}
              </div>
              <span className={`px-3 py-1 rounded-md text-xs font-extrabold uppercase tracking-wider border flex items-center backdrop-blur-sm ${getStatusColor(member.status)}`}>
                {member.status === 'available' && <CheckCircle size={12} className="mr-1.5" />}
                {member.status === 'busy' && <ShieldAlert size={12} className="mr-1.5" />}
                {member.status}
              </span>
            </div>
            
            <div>
              <h3 className="text-lg font-bold text-slate-200 leading-tight group-hover:text-cyan-400 transition-colors">{member.name}</h3>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mb-4 opacity-80">{member.role}</p>
              
              <div className="bg-slate-950/50 rounded-xl p-3.5 flex justify-between items-center border border-slate-800 group-hover:border-slate-700 transition-colors">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wide">Current Patients</span>
                <div className="flex items-center space-x-1">
                  <User size={14} className={member.patientsAssigned > 0 ? "text-cyan-400" : "text-slate-600"} />
                  <span className={`font-mono text-sm leading-none ${member.patientsAssigned > 1 ? 'text-cyan-400 font-bold' : 'text-slate-300 font-medium'}`}>
                    {member.patientsAssigned} <span className="text-[10px] font-sans text-slate-500 ml-1">PATIENTS</span>
                  </span>
                </div>
              </div>

              {/* Progress bar for workload visual indicator */}
              <div className="w-full bg-slate-800 rounded-full h-1.5 mt-4 overflow-hidden border border-slate-700/50">
                <div 
                   className={`h-full rounded-full transition-all duration-500 ${member.patientsAssigned >= 3 ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)]' : 'bg-cyan-500 shadow-[0_0_8px_rgba(34,211,238,0.8)]'}`} 
                   style={{ width: `${Math.min(100, (member.patientsAssigned / 3) * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Staff;

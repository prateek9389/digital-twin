import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { ActivitySquare, Play, RefreshCw, AlertTriangle, Cpu } from 'lucide-react';

const Simulation = () => {
  const { runSimulation, simulationAlerts, simulationActive, resetSimulation, beds, staff } = useAppContext();
  
  const [params, setParams] = useState({
    addPatientsCount: 5,
    reduceBedsCount: 2,
    reduceStaffCount: 1
  });

  const handleRun = () => {
    runSimulation(params);
  };

  const getCapacityMetric = () => {
    const available = beds.filter(b => b.status === 'available').length;
    const total = beds.length;
    return Math.round(((total - available) / total) * 100);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center">
             <ActivitySquare className="mr-3 text-cyan-400" /> Stress Test Simulation
          </h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Test how the hospital handles emergencies.</p>
        </div>
        {simulationActive && (
          <button 
            onClick={resetSimulation}
            className="flex items-center px-4 py-2 bg-slate-800 text-slate-300 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors text-xs font-bold uppercase tracking-widest shadow-inner shadow-black/20"
          >
            <RefreshCw size={14} className="mr-2" /> Reset Simulation
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Input Panel */}
        <div className="md:col-span-1 space-y-6">
          <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-2xl shadow-2xl border border-slate-700/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-[60px] pointer-events-none"></div>
            <h3 className="text-sm font-bold text-cyan-400 mb-6 flex items-center uppercase tracking-widest">
               <Cpu className="mr-2" size={16} /> Parameters
            </h3>
            
            <div className="space-y-6">
              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-3 uppercase tracking-widest flex justify-between">
                  <span>Add New Patients (+)</span>
                </label>
                <div className="flex items-center space-x-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <input 
                    type="range" min="0" max="24" 
                    value={params.addPatientsCount}
                    onChange={(e) => setParams({...params, addPatientsCount: parseInt(e.target.value)})}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-cyan-400 focus:outline-none"
                  />
                  <span className="font-mono text-cyan-400 font-bold text-lg w-6 text-right">{params.addPatientsCount}</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-3 uppercase tracking-widest">
                  Unavailable Beds (-)
                </label>
                <div className="flex items-center space-x-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <input 
                    type="range" min="0" max="10" 
                    value={params.reduceBedsCount}
                    onChange={(e) => setParams({...params, reduceBedsCount: parseInt(e.target.value)})}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-400 focus:outline-none"
                  />
                  <span className="font-mono text-amber-400 font-bold text-lg w-6 text-right">{params.reduceBedsCount}</span>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-400 mb-3 uppercase tracking-widest">
                  Staff Absences (-)
                </label>
                <div className="flex items-center space-x-4 bg-slate-950 p-3 rounded-xl border border-slate-800">
                  <input 
                    type="range" min="0" max="5" 
                    value={params.reduceStaffCount}
                    onChange={(e) => setParams({...params, reduceStaffCount: parseInt(e.target.value)})}
                    className="w-full h-1 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-red-500 focus:outline-none"
                  />
                  <span className="font-mono text-red-400 font-bold text-lg w-6 text-right">{params.reduceStaffCount}</span>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-800">
                <button 
                  onClick={handleRun}
                  disabled={simulationActive}
                  className="w-full flex items-center justify-center py-3.5 bg-gradient-to-r from-cyan-600 to-blue-600 border border-cyan-400/50 text-white rounded-xl text-xs font-bold uppercase tracking-widest hover:from-cyan-500 hover:to-blue-500 transition-all shadow-[0_0_20px_rgba(6,182,212,0.4)] disabled:bg-slate-800 disabled:from-slate-800 disabled:to-slate-800 disabled:border-slate-700 disabled:text-slate-500 disabled:shadow-none disabled:cursor-not-allowed"
                >
                  <Play size={16} className="mr-2" />
                  {simulationActive ? 'Simulation Running' : 'Run Simulation'}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Output Panel */}
        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-slate-700/50 flex flex-col justify-center">
              <span className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-2">Expected Hospital Fullness</span>
              <div className="flex items-end">
                <span className={`text-5xl font-extrabold ${getCapacityMetric() > 90 ? 'text-red-400' : 'text-slate-100'} drop-shadow-md`}>{getCapacityMetric()}%</span>
                <span className="text-slate-500 font-mono text-xs ml-2 mb-2">/ CAPACITY</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 mt-5 rounded-full overflow-hidden border border-slate-700">
                 <div className={`h-full rounded-full transition-all duration-1000 ${getCapacityMetric() > 90 ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]'}`} style={{ width: `${getCapacityMetric()}%`}}></div>
              </div>
            </div>
            <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-slate-700/50 flex flex-col justify-center">
              <span className="text-[11px] uppercase tracking-widest text-slate-500 font-bold mb-2">Active Medical Staff</span>
              <div className="flex items-end">
                <span className="text-5xl font-extrabold text-blue-400 drop-shadow-md">{staff.filter(s => s.status !== 'off').length}</span>
                <span className="text-slate-500 font-mono text-sm ml-2 mb-1.5">/ {staff.length} WORKING</span>
              </div>
            </div>
          </div>

          <div className="bg-slate-900/80 backdrop-blur-xl p-6 rounded-2xl shadow-xl border border-slate-700/50 min-h-[300px]">
            <h3 className="text-[11px] font-bold text-slate-400 mb-5 border-b border-slate-800 pb-3 uppercase tracking-widest">Simulation Results</h3>
            
            {!simulationActive ? (
              <div className="h-48 flex flex-col items-center justify-center text-slate-600 font-mono text-sm">
                <ActivitySquare size={40} className="mb-4 opacity-20" />
                <p>Waiting for you to run a simulation...</p>
              </div>
            ) : (
              <div className="space-y-3 font-mono">
                {simulationAlerts.map((alert, idx) => (
                  <div key={idx} className={`p-4 rounded-xl flex items-start border backdrop-blur-sm ${
                    alert.includes('CRITICAL') ? 'bg-red-500/10 border-red-500/30 text-red-300' :
                    alert.includes('✅') ? 'bg-teal-500/10 border-teal-500/30 text-teal-300' :
                    'bg-amber-500/10 border-amber-500/30 text-amber-300'
                  }`}>
                    {alert.includes('CRITICAL') && <AlertTriangle className="text-red-400 mr-3 shrink-0" size={18} />}
                    <span className="text-xs leading-relaxed">{alert.replace('✅', '>').replace('🚨', '>')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Simulation;

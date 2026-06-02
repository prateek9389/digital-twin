import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Bed, Truck, Layers } from 'lucide-react';

const Resources = () => {
  const { beds } = useAppContext();

  const floor1Beds = beds.filter(b => b.floor === 1);
  const floor2Beds = beds.filter(b => b.floor === 2);

  const StatusLegend = () => (
    <div className="flex space-x-6 text-xs font-bold uppercase tracking-widest bg-slate-900/80 backdrop-blur-md px-5 py-2.5 rounded-lg border border-slate-700/50 shadow-lg text-slate-300">
      <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-sm bg-teal-400 mr-2 shadow-[0_0_8px_rgba(45,212,191,0.8)]"></div> Available</div>
      <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-sm bg-red-500 mr-2 shadow-[0_0_8px_rgba(239,68,68,0.8)]"></div> Occupied</div>
      <div className="flex items-center"><div className="w-2.5 h-2.5 rounded-sm bg-amber-400 mr-2 shadow-[0_0_8px_rgba(251,191,36,0.8)]"></div> Reserved</div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center">
            <Layers className="mr-3 text-cyan-400" /> Resource Management
          </h2>
          <p className="text-sm text-slate-400 font-medium mt-1">Live tracking of hospital beds and ambulances.</p>
        </div>
        <StatusLegend />
      </div>

      <div className="space-y-6">
        <FloorSection title="First Floor (ICU & ER)" beds={floor1Beds} />
        <FloorSection title="Second Floor (General Ward)" beds={floor2Beds} />
      </div>

      <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-slate-700/50 mt-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 rounded-full blur-[80px]"></div>
        <h3 className="text-lg font-bold text-slate-200 flex items-center mb-6 relative z-10">
          <Truck className="mr-3 text-cyan-400" /> Ambulance Status
        </h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 relative z-10">
          {[1,2,3,4].map((fleet) => (
             <div key={fleet} className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 flex items-center justify-between hover:border-slate-600 transition-colors group">
               <div className="flex items-center space-x-3">
                 <div className={`p-2.5 rounded-lg border ${fleet <= 2 ? 'bg-teal-500/10 text-teal-400 border-teal-500/30 shadow-[0_0_10px_rgba(45,212,191,0.1)]' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                   <Truck size={18} className={fleet <= 2 ? "animate-pulse" : ""} />
                 </div>
                 <span className="font-bold text-slate-300 font-mono text-sm tracking-widest group-hover:text-cyan-400 transition-colors">TRK-{1000+fleet}</span>
               </div>
               <span className={`text-[10px] font-bold px-2 py-1 uppercase tracking-widest rounded-md border ${fleet <= 2 ? 'bg-teal-500/10 text-teal-400 border-teal-500/30' : 'bg-slate-800 text-slate-500 border-slate-700'}`}>
                 {fleet <= 2 ? 'Standby' : 'En Route'}
               </span>
             </div>
          ))}
        </div>
      </div>
    </div>
  );
};

const FloorSection = ({ title, beds }) => {
  return (
    <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-slate-700/50">
      <h3 className="text-sm font-bold text-slate-400 mb-6 border-b border-slate-700 pb-3 uppercase tracking-widest">
         {title}
      </h3>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {beds.map(bed => (
          <div key={bed.id} className={`p-4 rounded-xl border flex flex-col items-center justify-center transition-all duration-300 relative group overflow-hidden ${
            bed.status === 'available' ? 'bg-slate-800/80 border-teal-500/30 hover:border-teal-400/80 hover:shadow-[0_0_15px_rgba(45,212,191,0.2)]' :
            bed.status === 'occupied' ? 'bg-slate-800/80 border-red-500/30 hover:border-red-400/80 hover:shadow-[0_0_15px_rgba(239,68,68,0.2)]' :
            'bg-slate-800/80 border-amber-500/30 hover:border-amber-400/80'
          }`}>
            <Bed size={28} className={`mb-3 transition-colors ${
              bed.status === 'available' ? 'text-teal-400/80 group-hover:text-teal-400' :
              bed.status === 'occupied' ? 'text-red-500/80 group-hover:text-red-400' :
              'text-amber-400/80'
            }`} />
            <span className="font-mono text-slate-300 text-sm font-bold tracking-wider">ID-{bed.id}</span>
            <span className={`text-[10px] uppercase tracking-widest font-bold mt-2 px-2 py-0.5 rounded border ${
              bed.status === 'available' ? 'bg-teal-500/10 text-teal-400 border-teal-500/20' :
              bed.status === 'occupied' ? 'bg-red-500/10 text-red-400 border-red-500/20' :
              'bg-amber-500/10 text-amber-400 border-amber-500/20'
            }`}>{bed.status}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Resources;

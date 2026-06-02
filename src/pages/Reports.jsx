import React from 'react';
import { Download, FileText, Calendar, TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Reports = () => {
  const data = [
    { name: 'Week 1', admissions: 400, discharges: 240 },
    { name: 'Week 2', admissions: 300, discharges: 139 },
    { name: 'Week 3', admissions: 200, discharges: 380 },
    { name: 'Week 4', admissions: 278, discharges: 390 },
    { name: 'Week 5', admissions: 189, discharges: 480 },
    { name: 'Week 6', admissions: 239, discharges: 380 },
    { name: 'Week 7', admissions: 349, discharges: 430 },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-2xl font-bold text-slate-100 flex items-center">
             <TrendingUp className="mr-3 text-cyan-400" /> Analytics & Reports
          </h2>
          <p className="text-sm font-medium text-slate-400 mt-1">View and download hospital reports.</p>
        </div>
        <button className="flex items-center px-4 py-2 bg-slate-800 text-cyan-400 hover:text-cyan-300 border border-slate-700 hover:border-cyan-500/50 rounded-lg text-xs font-bold uppercase tracking-widest transition-all">
          <Download size={16} className="mr-2" /> Export PDF
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <ReportCard title="Total Admissions" value="1,248" trend="+12%" icon={<FileText />} color="cyan" />
        <ReportCard title="Avg Length of Stay" value="4.2 Days" trend="-0.5 Days" icon={<Calendar />} color="blue" />
        <ReportCard title="Bed Usage Efficiency" value="84%" trend="+2%" icon={<TrendingUp />} color="purple" />
      </div>

      <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-slate-700/50">
        <div className="flex justify-between items-center mb-6 border-b border-slate-800 pb-4">
          <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Admissions vs Discharges (Last 7 Weeks)</h3>
          <select className="bg-slate-950 border border-slate-700 text-slate-300 text-xs font-mono rounded-lg px-4 py-2 focus:outline-none focus:ring-1 focus:ring-cyan-500 cursor-pointer">
            <option>LAST 7 WEEKS</option>
            <option>LAST 6 MONTHS</option>
            <option>YTD AGGREGATE</option>
          </select>
        </div>
        
        <div className="h-80 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAdmissions" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#22d3ee" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorDischarges" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#a855f7" stopOpacity={0.4}/>
                  <stop offset="95%" stopColor="#a855f7" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dx={-10} />
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
              <Tooltip 
                 contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', borderColor: '#334155', color: '#f1f5f9', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                 itemStyle={{ color: '#fff' }}
              />
              <Area type="monotone" dataKey="admissions" stroke="#22d3ee" strokeWidth={3} fillOpacity={1} fill="url(#colorAdmissions)" />
              <Area type="monotone" dataKey="discharges" stroke="#a855f7" strokeWidth={3} fillOpacity={1} fill="url(#colorDischarges)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl shadow-xl border border-slate-700/50 overflow-hidden">
         <div className="p-5 border-b border-slate-800 bg-slate-900">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-widest">Generated Reports</h3>
         </div>
         <div className="divide-y divide-slate-800/80">
           {[1, 2, 3].map(i => (
             <div key={i} className="flex justify-between items-center p-4 hover:bg-slate-800/50 transition-colors group">
                <div className="flex items-center space-x-4">
                   <div className="p-2.5 bg-slate-800 border border-slate-700 text-slate-400 group-hover:text-cyan-400 group-hover:border-cyan-500/30 rounded-lg transition-colors">
                      <FileText size={18} />
                   </div>
                   <div>
                     <p className="font-mono font-bold text-sm text-slate-200">Hospital_Summary_Week_{i}.PDF</p>
                     <p className="text-xs text-slate-500 uppercase tracking-wider mt-0.5">Auto-generated • {Math.floor(Math.random() * 28) + 1} Days ago</p>
                   </div>
                </div>
                <button className="p-2.5 text-slate-500 border border-transparent rounded-lg hover:text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-500/20 transition-all">
                  <Download size={16} />
                </button>
             </div>
           ))}
         </div>
      </div>
    </div>
  );
};

const ReportCard = ({ title, value, trend, icon, color }) => {
   const glowMap = {
      cyan: 'text-cyan-400 group-hover:drop-shadow-[0_0_8px_rgba(34,211,238,0.8)]',
      blue: 'text-blue-400 group-hover:drop-shadow-[0_0_8px_rgba(96,165,250,0.8)]',
      purple: 'text-purple-400 group-hover:drop-shadow-[0_0_8px_rgba(192,132,252,0.8)]',
   };

   return (
    <div className="bg-slate-900/60 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-slate-700/50 hover:border-slate-600 transition-colors group">
      <div className="flex justify-between items-start mb-5">
        <div className={`p-3 bg-slate-950/50 border border-slate-800 rounded-xl transition-all ${glowMap[color]}`}>
          {icon}
        </div>
        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider border ${trend.includes('+') ? 'bg-teal-500/10 text-teal-400 border-teal-500/30' : 'bg-pink-500/10 text-pink-400 border-pink-500/30'}`}>
          {trend}
        </span>
      </div>
      <h4 className="text-slate-500 text-[11px] font-bold uppercase tracking-widest mb-1 shadow-sm">{title}</h4>
      <p className="text-2xl font-mono font-bold text-slate-100">{value}</p>
    </div>
  )
};

export default Reports;

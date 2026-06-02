import React from 'react';
import { useAppContext } from '../context/AppContext';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Users, Bed, Activity, UserPlus, AlertCircle } from 'lucide-react';

const Dashboard = () => {
  const { patients, beds, staff, simulationAlerts } = useAppContext();

  const totalPatients = patients.length;
  const availableBeds = beds.filter(b => b.status === 'available').length;
  const staffAvailable = staff.filter(s => s.status === 'available').length;
  const occupiedBeds = beds.filter(b => b.status === 'occupied').length;
  const icuOccupancy = Math.min(100, Math.round((occupiedBeds / beds.length) * 100));

  const patientTrends = [
    { name: 'Mon', patients: Math.max(0, totalPatients - 5) },
    { name: 'Tue', patients: Math.max(0, totalPatients - 3) },
    { name: 'Wed', patients: Math.max(0, totalPatients - 1) },
    { name: 'Thu', patients: totalPatients + 2 },
    { name: 'Fri', patients: totalPatients },
    { name: 'Sat', patients: totalPatients + 1 },
    { name: 'Sun', patients: totalPatients }
  ];

  const bedOccupancyData = [
    { name: 'Floor 1', occupied: beds.filter(b => b.floor === 1 && b.status === 'occupied').length, available: beds.filter(b => b.floor === 1 && b.status === 'available').length },
    { name: 'Floor 2', occupied: beds.filter(b => b.floor === 2 && b.status === 'occupied').length, available: beds.filter(b => b.floor === 2 && b.status === 'available').length },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-100 drop-shadow-sm">Hospital Dashboard</h2>
        <div className="text-xs font-bold text-cyan-400 bg-cyan-950/30 px-4 py-2 rounded-full border border-cyan-500/20 shadow-[0_0_10px_rgba(34,211,238,0.1)]">
          LIVE DATA
        </div>
      </div>

      {simulationAlerts.length > 0 && (
        <div className="bg-red-950/40 border border-red-500/50 p-4 rounded-xl shadow-[0_0_15px_rgba(239,68,68,0.1)] backdrop-blur-sm">
          <div className="flex">
            <div className="flex-shrink-0 animate-pulse">
              <AlertCircle className="h-5 w-5 text-red-400" />
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-bold text-red-300 tracking-wide">SYSTEM WARNING</h3>
              <div className="mt-2 text-sm text-red-400/90">
                <ul className="list-disc pl-5 space-y-1 font-mono">
                  {simulationAlerts.map((alert, idx) => (
                    <li key={idx}>{alert}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {availableBeds < 5 && simulationAlerts.length === 0 && (
        <div className="bg-amber-950/40 border border-amber-500/50 p-4 rounded-xl shadow-[0_0_15px_rgba(245,158,11,0.1)] backdrop-blur-sm">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-amber-400 mr-2" />
            <p className="text-sm text-amber-300 font-bold tracking-wide">Alert: Hospital Almost Full. Only {availableBeds} beds available.</p>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard title="Total Patients" value={totalPatients} icon={<Users size={24} />} color="blue" />
        <StatCard title="Available Beds" value={availableBeds} icon={<Bed size={24} />} color="cyan" />
        <StatCard title="Overall Occupancy" value={`${icuOccupancy}%`} icon={<Activity size={24} />} color="purple" trend="+2.4% from yesterday" />
        <StatCard title="Available Staff" value={staffAvailable} icon={<UserPlus size={24} />} color="teal" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-slate-700/50 relative group">
           <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center">
             <div className="w-2 h-2 rounded-full bg-blue-500 mr-2 shadow-[0_0_8px_rgba(59,130,246,0.8)]"></div>
             Patient Admissions (7 Days)
           </h3>
           <div className="h-72 w-full">
            <ResponsiveContainer>
              <LineChart data={patientTrends}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dx={-10} />
                <Tooltip 
                   contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', borderColor: '#334155', color: '#f1f5f9', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.5)' }}
                   itemStyle={{ color: '#60a5fa' }}
                />
                <Line type="monotone" dataKey="patients" stroke="#60a5fa" strokeWidth={3} dot={{r: 4, fill: '#0f172a', strokeWidth: 2, stroke: '#60a5fa'}} activeDot={{r: 6, fill: '#60a5fa', stroke: '#fff'}} />
              </LineChart>
            </ResponsiveContainer>
           </div>
        </div>

        <div className="bg-slate-900/50 backdrop-blur-md p-6 rounded-2xl shadow-xl border border-slate-700/50">
           <h3 className="text-lg font-bold text-slate-200 mb-6 flex items-center">
             <div className="w-2 h-2 rounded-full bg-cyan-400 mr-2 shadow-[0_0_8px_rgba(34,211,238,0.8)]"></div>
             Bed Occupancy by Floor
           </h3>
           <div className="h-72 w-full">
            <ResponsiveContainer>
              <BarChart data={bedOccupancyData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#334155" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 12}} dx={-10} />
                <Tooltip 
                  cursor={{fill: '#1e293b'}}
                  contentStyle={{ backgroundColor: '#0f172a', borderRadius: '8px', borderColor: '#334155', color: '#f1f5f9' }}
                />
                <Bar dataKey="occupied" name="Occupied" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                <Bar dataKey="available" name="Available" fill="#2dd4bf" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
           </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ title, value, icon, color, trend }) => {
  const colorMap = {
    blue: 'from-blue-500/20 to-blue-600/5 text-blue-400 border-blue-500/30 ring-blue-500/20',
    cyan: 'from-cyan-500/20 to-cyan-600/5 text-cyan-400 border-cyan-500/30 ring-cyan-500/20',
    purple: 'from-purple-500/20 to-purple-600/5 text-purple-400 border-purple-500/30 ring-purple-500/20',
    teal: 'from-teal-500/20 to-teal-600/5 text-teal-400 border-teal-500/30 ring-teal-500/20',
  };

  const pureColor = {
    blue: 'text-blue-400',
    cyan: 'text-cyan-400',
    purple: 'text-purple-400',
    teal: 'text-teal-400',
  }

  return (
    <div className="bg-slate-900/60 backdrop-blur-xl rounded-2xl p-6 border border-slate-700/50 shadow-lg relative overflow-hidden group hover:border-slate-600/80 transition-all duration-300">
      <div className={`absolute -right-10 -top-10 w-32 h-32 rounded-full blur-[50px] opacity-20 bg-gradient-to-br ${colorMap[color].split(' ')[0]} group-hover:opacity-40 transition-opacity`}></div>
      <div className="flex justify-between items-start relative z-10">
        <div>
          <p className="text-sm font-bold text-slate-400 tracking-wide mb-1 uppercase">{title}</p>
          <h4 className={`text-4xl font-extrabold ${pureColor[color]} drop-shadow-md`}>{value}</h4>
        </div>
        <div className={`p-3 rounded-xl bg-gradient-to-br ${colorMap[color]} shadow-inner font-bold backdrop-blur-sm border`}>
          {icon}
        </div>
      </div>
      {trend && (
        <div className="mt-5 pt-3 border-t border-slate-700/50 relative z-10">
           <span className="text-xs font-bold text-slate-500 tracking-wider uppercase">{trend}</span>
        </div>
      )}
    </div>
  );
};

export default Dashboard;

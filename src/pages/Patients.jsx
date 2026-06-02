import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { Plus, X, Fingerprint } from 'lucide-react';

const Patients = () => {
  const { patients, addPatient, beds } = useAppContext();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({ name: '', age: '', disease: '' });

  const availableBedsCount = beds.filter(b => b.status === 'available').length;

  const handleSubmit = (e) => {
    e.preventDefault();
    const success = addPatient({
      name: formData.name,
      age: parseInt(formData.age, 10),
      disease: formData.disease
    });
    if (success) {
      setIsModalOpen(false);
      setFormData({ name: '', age: '', disease: '' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-slate-100">Patients</h2>
          <p className="text-sm font-medium text-slate-400 mt-1">View and manage patient records.</p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          disabled={availableBedsCount === 0}
          className="flex items-center px-4 py-2 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white rounded-lg font-bold transition-all shadow-[0_0_15px_rgba(6,182,212,0.4)] hover:shadow-[0_0_25px_rgba(6,182,212,0.6)] disabled:opacity-50 disabled:shadow-none border border-cyan-400/50 text-sm"
        >
          <Plus size={18} className="mr-2" />
          Add Patient
        </button>
      </div>

      <div className="bg-slate-900/60 backdrop-blur-xl border border-slate-700/60 rounded-2xl shadow-2xl overflow-hidden text-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-800/80 text-slate-300 border-b border-slate-700/80">
              <th className="px-6 py-5 font-bold uppercase tracking-wider text-xs">Name</th>
              <th className="px-6 py-5 font-bold uppercase tracking-wider text-xs">Age</th>
              <th className="px-6 py-5 font-bold uppercase tracking-wider text-xs">Disease</th>
              <th className="px-6 py-5 font-bold uppercase tracking-wider text-xs">Status</th>
              <th className="px-6 py-5 font-bold uppercase tracking-wider text-xs">Bed/Room</th>
              <th className="px-6 py-5 font-bold uppercase tracking-wider text-xs">Assigned Doctor</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/80">
            {patients.map((p) => (
              <tr key={p.id} className="hover:bg-slate-800/40 transition-colors group">
                <td className="px-6 py-4 font-semibold text-slate-200 flex items-center space-x-3">
                  <Fingerprint size={16} className="text-cyan-500/50 group-hover:text-cyan-400 transition-colors" />
                  <span>{p.name}</span>
                </td>
                <td className="px-6 py-4 text-slate-400 font-mono">{p.age} Y</td>
                <td className="px-6 py-4 text-slate-300 font-medium">{p.disease}</td>
                <td className="px-6 py-4">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-widest border ${
                    p.status === 'Critical' 
                       ? 'bg-red-500/10 text-red-400 border-red-500/30' 
                       : 'bg-teal-500/10 text-teal-400 border-teal-500/30'
                  }`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-cyan-400 font-mono tracking-wider text-xs border-l border-slate-700/30">ID-{p.bedAssigned}</td>
                <td className="px-6 py-4 text-slate-400">{p.doctorAssigned}</td>
              </tr>
            ))}
            {patients.length === 0 && (
              <tr>
                <td colSpan="6" className="px-6 py-12 text-center text-slate-500 font-medium">No patients currently admitted.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-md flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in slide-in-from-bottom-6 duration-300 relative">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-cyan-500 to-blue-500"></div>
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-800">
              <h3 className="text-lg font-bold text-slate-100 flex items-center">
                <Fingerprint className="text-cyan-400 mr-2" size={20} /> Register New Patient
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-500 hover:text-slate-300 transition-colors p-1 rounded-md hover:bg-slate-800">
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6">
              <div className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Full Name</label>
                  <input
                    required
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData({...formData, name: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2.5 text-sm focus:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all font-medium placeholder-slate-600 shadow-inner"
                    placeholder="e.g., Jane Doe"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Age</label>
                  <input
                    required
                    type="number"
                    min="0"
                    value={formData.age}
                    onChange={(e) => setFormData({...formData, age: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2.5 text-sm focus:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all font-medium placeholder-slate-600 shadow-inner"
                    placeholder="e.g., 45"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-widest">Condition/Disease</label>
                  <input
                    required
                    type="text"
                    value={formData.disease}
                    onChange={(e) => setFormData({...formData, disease: e.target.value})}
                    className="w-full bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-4 py-2.5 text-sm focus:bg-slate-900 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-cyan-500 transition-all font-medium placeholder-slate-600 shadow-inner"
                    placeholder="e.g., Viral Infection"
                  />
                </div>
              </div>
              <div className="mt-8 pt-5 border-t border-slate-800 flex justify-end space-x-3">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-5 py-2 text-sm font-bold text-slate-400 hover:text-slate-200 transition-colors uppercase tracking-wider">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-gradient-to-r from-cyan-600 to-blue-600 text-white shadow-[0_0_15px_rgba(6,182,212,0.3)] text-sm font-bold uppercase tracking-wider rounded-lg hover:from-cyan-500 hover:to-blue-500 transition-colors border border-cyan-400/30">
                  Save Patient
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Patients;

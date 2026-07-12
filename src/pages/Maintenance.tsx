import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Wrench,
  Plus,
  CheckCircle,
  AlertTriangle,
  History,
  X,
  Clock
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

export const Maintenance: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [activeLog, setActiveLog] = useState<any>(null);

  // Forms
  const [newLog, setNewLog] = useState({
    vehicleId: '',
    type: 'OilChange',
    garage: '',
    technician: '',
    estCost: 150,
    notes: '',
  });

  const [completeForm, setCompleteForm] = useState({
    actCost: 150,
    notes: '',
  });

  const fetchMaintenanceAndVehicles = async () => {
    try {
      const [lRes, vRes] = await Promise.all([
        axios.get('/api/maintenance'),
        axios.get('/api/vehicles'),
      ]);
      setLogs(lRes.data);
      setVehicles(vRes.data);
    } catch (err) {
      // Mock Fallback
      setLogs([
        { id: '1', type: 'OilChange', maintenanceDate: '2026-06-15', garage: 'Volvo Direct Center', technician: 'Dan Miller', estCost: 450, actCost: 450, status: 'Completed', notes: 'Routine 150k km oil change.', vehicle: { name: 'Volvo FH16', regNumber: 'TX-8829-K' } },
        { id: '2', type: 'EngineRepair', maintenanceDate: '2026-07-10', garage: 'Apex Fleet Repairs', technician: 'Carl Jenkins', estCost: 3500, status: 'InProgress', notes: 'Engine misfire in cylinder 4.', vehicle: { name: 'Ford F-550', regNumber: 'NY-4481-B' } },
      ]);
      setVehicles([
        { id: '1', name: 'Volvo FH16', regNumber: 'TX-8829-K', status: 'Available' },
        { id: '2', name: 'Ford F-550', regNumber: 'NY-4481-B', status: 'InShop' },
        { id: '3', name: 'Scania R500', regNumber: 'TX-9901-L', status: 'Available' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMaintenanceAndVehicles();
  }, []);

  const handleCreateLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/maintenance', {
        ...newLog,
        estCost: parseFloat(newLog.estCost as any),
      });
      setIsAddOpen(false);
      fetchMaintenanceAndVehicles();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to submit log');
    }
  };

  const triggerCompleteModal = (log: any) => {
    setActiveLog(log);
    setCompleteForm({
      actCost: log.estCost,
      notes: log.notes || '',
    });
    setIsCompleteOpen(true);
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`/api/maintenance/${activeLog.id}/complete`, {
        actCost: parseFloat(completeForm.actCost as any),
        notes: completeForm.notes,
      });
      setIsCompleteOpen(false);
      fetchMaintenanceAndVehicles();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to complete maintenance');
    }
  };

  const getStatusBadge = (status: string) => {
    const maps: Record<string, string> = {
      Open: 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20',
      InProgress: 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
      Completed: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
    };
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${maps[status] || maps.Open}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">Maintenance & Repairs</h1>
          <p className="text-sm text-slate-500">Log workshop service alerts, schedule routine oil changes, and tracks parts expenses.</p>
        </div>
        {(user?.role === 'Admin' || user?.role === 'FleetManager') && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold shadow-md shadow-blue-500/10 transition-all duration-200 text-sm"
          >
            <Plus className="h-4 w-4" /> Create Workshop Log
          </button>
        )}
      </div>

      {/* Maintenance Logs Registry Table */}
      <div className="glass overflow-hidden rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4">Service Type</th>
                <th className="px-6 py-4">Garage / Technician</th>
                <th className="px-6 py-4">Date logged</th>
                <th className="px-6 py-4">Estimated Cost</th>
                <th className="px-6 py-4">Actual Cost</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{l.vehicle?.name}</p>
                    <span className="text-xs text-slate-400 font-mono">{l.vehicle?.regNumber}</span>
                  </td>
                  <td className="px-6 py-4 font-medium text-slate-800 dark:text-slate-350">{l.type}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                    <p className="font-medium">{l.garage}</p>
                    <span className="text-xs text-slate-400">{l.technician}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(l.maintenanceDate).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-semibold">${l.estCost.toLocaleString()}</td>
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">
                    {l.actCost ? `$${l.actCost.toLocaleString()}` : '-'}
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(l.status)}</td>
                  <td className="px-6 py-4 text-right">
                    {l.status !== 'Completed' && (
                      <button
                        onClick={() => triggerCompleteModal(l)}
                        className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-semibold ml-auto"
                      >
                        <CheckCircle className="h-3.5 w-3.5" /> Mark Completed
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Maintenance Modal */}
      {isCompleteOpen && activeLog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="glass w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50">
            <button onClick={() => setIsCompleteOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Complete Service: {activeLog.type}</h3>
            <form onSubmit={handleComplete} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Actual Invoiced Cost ($)</label>
                <input
                  type="number"
                  required
                  value={completeForm.actCost}
                  onChange={(e) => setCompleteForm({ ...completeForm, actCost: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Closure Notes / Remarks</label>
                <textarea
                  value={completeForm.notes}
                  onChange={(e) => setCompleteForm({ ...completeForm, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl h-20 resize-none"
                  placeholder="e.g. replaced rear brakes, engine tuned, fluids refilled."
                />
              </div>
              <div className="pt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsCompleteOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-sm font-semibold"
                >
                  Submit Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Log Maintenance Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsAddOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Create New Maintenance Ticket</h3>
            <form onSubmit={handleCreateLog} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Fleet Asset</label>
                <select
                  required
                  value={newLog.vehicleId}
                  onChange={(e) => setNewLog({ ...newLog, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {vehicles.filter(v => v.status !== 'Retired').map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.regNumber}) - status: {v.status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Service Type</label>
                <select
                  required
                  value={newLog.type}
                  onChange={(e) => setNewLog({ ...newLog, type: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="OilChange">Oil Change</option>
                  <option value="TyreReplacement">Tyre Replacement</option>
                  <option value="EngineRepair">Engine Repair</option>
                  <option value="BrakeService">Brake Service</option>
                  <option value="Battery">Battery Service</option>
                  <option value="GeneralService">General Service</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Garage Workshop</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Heavy Duty Center"
                  value={newLog.garage}
                  onChange={(e) => setNewLog({ ...newLog, garage: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Technician / Inspector</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dan Miller"
                  value={newLog.technician}
                  onChange={(e) => setNewLog({ ...newLog, technician: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Estimated Cost ($)</label>
                <input
                  type="number"
                  required
                  value={newLog.estCost}
                  onChange={(e) => setNewLog({ ...newLog, estCost: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Description / Issues noted</label>
                <textarea
                  value={newLog.notes}
                  onChange={(e) => setNewLog({ ...newLog, notes: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl h-20 resize-none"
                  placeholder="State components requiring inspection..."
                />
              </div>

              <div className="sm:col-span-2 mt-4 flex gap-3">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="flex-1 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-sm font-semibold hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold"
                >
                  Send Asset to Shop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

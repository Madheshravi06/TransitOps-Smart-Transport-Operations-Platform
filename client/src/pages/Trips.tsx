import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Compass,
  Plus,
  Play,
  CheckCircle,
  XCircle,
  ArrowRight,
  TrendingUp,
  X,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

export const Trips: React.FC = () => {
  const { user } = useAuth();
  const [trips, setTrips] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Modals
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isCompleteOpen, setIsCompleteOpen] = useState(false);
  const [activeTrip, setActiveTrip] = useState<any>(null);

  // Forms
  const [newTrip, setNewTrip] = useState({
    code: `TRIP-${Date.now().toString().slice(-6)}`,
    vehicleId: '',
    driverId: '',
    source: '',
    destination: '',
    cargoType: '',
    cargoWeight: 10,
    plannedDistance: 100,
    estRevenue: 1000,
    notes: '',
  });

  const [completeForm, setCompleteForm] = useState({
    actualDistance: 100,
    actRevenue: 1000,
    fuelUsed: 30,
  });

  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const fetchTripsAndAssets = async () => {
    try {
      const [tRes, vRes, dRes] = await Promise.all([
        axios.get('/api/trips'),
        axios.get('/api/vehicles'),
        axios.get('/api/drivers'),
      ]);
      setTrips(tRes.data);
      setVehicles(vRes.data);
      setDrivers(dRes.data);
    } catch (err) {
      // Mock Fallback
      setTrips([
        { id: '1', code: 'TRIP-2026-001', status: 'Completed', source: 'Houston Terminal', destination: 'Dallas Hub', cargoType: 'Industrial Electronics', cargoWeight: 14.5, plannedDistance: 380, actualDistance: 385.2, estRevenue: 4500, actRevenue: 4500, fuelUsed: 120.5, avgMileage: 3.2, dispatchDate: '2026-07-01', completionDate: '2026-07-01', vehicle: { name: 'Volvo FH16', regNumber: 'TX-8829-K' }, driver: { name: 'John Doe' } },
        { id: '2', code: 'TRIP-2026-002', status: 'Dispatched', source: 'Los Angeles Port', destination: 'Seattle Depot', cargoType: 'Automotive Parts', cargoWeight: 22, plannedDistance: 1130, estRevenue: 12800, dispatchDate: '2026-07-11', vehicle: { name: 'Freightliner Cascadia', regNumber: 'CA-1029-X' }, driver: { name: 'Carlos Santana' } },
        { id: '3', code: 'TRIP-2026-003', status: 'Draft', source: 'Miami Port', destination: 'Orlando Cold Storage', cargoType: 'Perishable Produce', cargoWeight: 18, plannedDistance: 235, estRevenue: 2800, vehicle: { name: 'Scania R500', regNumber: 'TX-9901-L' }, driver: { name: 'Arthur Pendragon' } },
      ]);
      setVehicles([
        { id: '1', name: 'Volvo FH16', regNumber: 'TX-8829-K', status: 'Available', capacity: 25 },
        { id: '2', name: 'Freightliner Cascadia', regNumber: 'CA-1029-X', status: 'OnTrip', capacity: 30 },
        { id: '3', name: 'Scania R500', regNumber: 'TX-9901-L', status: 'Available', capacity: 28 },
      ]);
      setDrivers([
        { id: '1', name: 'John Doe', status: 'Available', licenseExpiry: '2028-11-20' },
        { id: '2', name: 'Carlos Santana', status: 'OnTrip', licenseExpiry: '2027-05-14' },
        { id: '3', name: 'Arthur Pendragon', status: 'Available', licenseExpiry: '2028-05-20' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTripsAndAssets();
  }, []);

  const handleCreateTrip = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    // Validate cargo vs capacity
    const selectedV = vehicles.find(v => v.id === newTrip.vehicleId);
    if (selectedV && newTrip.cargoWeight > selectedV.capacity) {
      setErrorMessage(`Cargo weight exceeds vehicle capacity of ${selectedV.capacity} tons`);
      return;
    }

    try {
      await axios.post('/api/trips', {
        ...newTrip,
        cargoWeight: parseFloat(newTrip.cargoWeight as any),
        plannedDistance: parseFloat(newTrip.plannedDistance as any),
        estRevenue: parseFloat(newTrip.estRevenue as any),
      });
      setIsAddOpen(false);
      fetchTripsAndAssets();
    } catch (err: any) {
      setErrorMessage(err.response?.data?.error || 'Failed to create trip');
    }
  };

  const handleDispatch = async (tripId: string) => {
    try {
      await axios.post(`/api/trips/${tripId}/dispatch`);
      fetchTripsAndAssets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Dispatch failed: Check asset availability');
    }
  };

  const triggerCompleteModal = (trip: any) => {
    setActiveTrip(trip);
    setCompleteForm({
      actualDistance: trip.plannedDistance,
      actRevenue: trip.estRevenue,
      fuelUsed: Math.round(trip.plannedDistance / 3.5),
    });
    setIsCompleteOpen(true);
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post(`/api/trips/${activeTrip.id}/complete`, {
        actualDistance: parseFloat(completeForm.actualDistance as any),
        actRevenue: parseFloat(completeForm.actRevenue as any),
        fuelUsed: parseFloat(completeForm.fuelUsed as any),
      });
      setIsCompleteOpen(false);
      fetchTripsAndAssets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Failed to complete trip');
    }
  };

  const handleCancel = async (tripId: string) => {
    if (!confirm('Are you sure you want to cancel this trip dispatch?')) return;
    try {
      await axios.post(`/api/trips/${tripId}/cancel`);
      fetchTripsAndAssets();
    } catch (err: any) {
      alert(err.response?.data?.error || 'Cancellation failed');
    }
  };

  const getStatusBadge = (status: string) => {
    const maps: Record<string, string> = {
      Draft: 'bg-slate-500/10 text-slate-500 border border-slate-500/20',
      Assigned: 'bg-indigo-500/10 text-indigo-500 border border-indigo-500/20',
      Dispatched: 'bg-blue-500/10 text-blue-500 border border-blue-500/20',
      InProgress: 'bg-sky-500/10 text-sky-500 border border-sky-500/20',
      Completed: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
      Cancelled: 'bg-rose-500/10 text-rose-500 border border-rose-500/20',
    };
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${maps[status] || maps.Draft}`}>
        {status}
      </span>
    );
  };

  // Filter available assets for forms
  const availableVehicles = vehicles.filter(v => v.status === 'Available');
  const availableDrivers = drivers.filter(d => d.status === 'Available');

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">Trip Management</h1>
          <p className="text-sm text-slate-500">Plan routes, dispatch vehicles & record delivery fuel/mileage logs.</p>
        </div>
        {(user?.role === 'Admin' || user?.role === 'FleetManager') && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold shadow-md shadow-blue-500/10 transition-all duration-200 text-sm"
          >
            <Plus className="h-4 w-4" /> Create Trip
          </button>
        )}
      </div>

      {/* Trips Registry Grid */}
      <div className="glass overflow-hidden rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4">Trip Code</th>
                <th className="px-6 py-4">Route Details</th>
                <th className="px-6 py-4">Vehicle & Operator</th>
                <th className="px-6 py-4">Cargo Load</th>
                <th className="px-6 py-4">Est. Revenue</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {trips.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                  <td className="px-6 py-4 font-mono font-bold text-slate-900 dark:text-white">{t.code}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{t.source}</span>
                      <ArrowRight className="h-3.5 w-3.5 text-slate-400" />
                      <span className="font-semibold text-slate-850 dark:text-slate-100">{t.destination}</span>
                    </div>
                    <span className="text-xs text-slate-400 block mt-0.5">{t.plannedDistance} km planned</span>
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-700 dark:text-slate-300">{t.vehicle?.name}</p>
                    <p className="text-xs text-slate-455 font-mono">{t.driver?.name} | {t.vehicle?.regNumber}</p>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">
                    <p className="font-medium text-slate-800 dark:text-slate-350">{t.cargoType}</p>
                    <span className="text-xs text-slate-400">{t.cargoWeight} tons</span>
                  </td>
                  <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-300">
                    ${(t.actRevenue || t.estRevenue || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4">{getStatusBadge(t.status)}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {(t.status === 'Draft' || t.status === 'Assigned') && (
                        <button
                          onClick={() => handleDispatch(t.id)}
                          className="flex items-center gap-1 px-3 py-1.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl text-xs font-semibold"
                        >
                          <Play className="h-3.5 w-3.5" /> Dispatch
                        </button>
                      )}
                      {(t.status === 'Dispatched' || t.status === 'InProgress') && (
                        <>
                          <button
                            onClick={() => triggerCompleteModal(t)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl text-xs font-semibold"
                          >
                            <CheckCircle className="h-3.5 w-3.5" /> Complete
                          </button>
                          <button
                            onClick={() => handleCancel(t.id)}
                            className="p-1.5 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl"
                            title="Cancel Dispatch"
                          >
                            <XCircle className="h-4.5 w-4.5" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Complete Trip Modal Dialog */}
      {isCompleteOpen && activeTrip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="glass w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50">
            <button onClick={() => setIsCompleteOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Complete Trip: {activeTrip.code}</h3>
            
            <form onSubmit={handleComplete} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Actual Distance Covered (km)</label>
                <input
                  type="number"
                  required
                  value={completeForm.actualDistance}
                  onChange={(e) => setCompleteForm({ ...completeForm, actualDistance: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Actual Delivery Revenue ($)</label>
                <input
                  type="number"
                  required
                  value={completeForm.actRevenue}
                  onChange={(e) => setCompleteForm({ ...completeForm, actRevenue: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Fuel Consumed (Liters)</label>
                <input
                  type="number"
                  required
                  value={completeForm.fuelUsed}
                  onChange={(e) => setCompleteForm({ ...completeForm, fuelUsed: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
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
                  Submit & Close Route
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Trip Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsAddOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Create New Dispatch Log</h3>
            
            {errorMessage && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-rose-50 border border-rose-200 p-3 text-sm text-rose-600 dark:bg-rose-950/20 dark:border-rose-900/30">
                <AlertCircle className="h-4.5 w-4.5 text-rose-500" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleCreateTrip} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Available Vehicle</label>
                <select
                  required
                  value={newTrip.vehicleId}
                  onChange={(e) => setNewTrip({ ...newTrip, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {availableVehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.regNumber}) - Cap: {v.capacity}t</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Available Operator</label>
                <select
                  required
                  value={newTrip.driverId}
                  onChange={(e) => setNewTrip({ ...newTrip, driverId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {availableDrivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name} (Exp: {d.experienceYrs}y)</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Source Terminal</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Dallas Logistics Hub"
                  value={newTrip.source}
                  onChange={(e) => setNewTrip({ ...newTrip, source: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Destination Hub</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Miami Cold Warehouse"
                  value={newTrip.destination}
                  onChange={(e) => setNewTrip({ ...newTrip, destination: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Cargo Type</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Frozen Foods / Parts"
                  value={newTrip.cargoType}
                  onChange={(e) => setNewTrip({ ...newTrip, cargoType: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Cargo Weight (Tons)</label>
                <input
                  type="number"
                  required
                  value={newTrip.cargoWeight}
                  onChange={(e) => setNewTrip({ ...newTrip, cargoWeight: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Estimated Distance (km)</label>
                <input
                  type="number"
                  required
                  value={newTrip.plannedDistance}
                  onChange={(e) => setNewTrip({ ...newTrip, plannedDistance: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Estimated Revenue ($)</label>
                <input
                  type="number"
                  required
                  value={newTrip.estRevenue}
                  onChange={(e) => setNewTrip({ ...newTrip, estRevenue: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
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
                  Save Dispatch Draft
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

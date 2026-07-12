import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Fuel,
  Plus,
  TrendingUp,
  MapPin,
  X,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

export const FuelLogs: React.FC = () => {
  const { user } = useAuth();
  const [logs, setLogs] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [newLog, setNewLog] = useState({
    date: new Date().toISOString().split('T')[0],
    vehicleId: '',
    driverId: '',
    tripId: '',
    fuelStation: '',
    liters: 50,
    pricePerLiter: 1.25,
    cost: 62.5,
    odometerReading: 10000,
  });

  const fetchFuelAndAssets = async () => {
    try {
      const [lRes, vRes, dRes, tRes] = await Promise.all([
        axios.get('/api/fuel'), // fallback handler will be simulated below
        axios.get('/api/vehicles'),
        axios.get('/api/drivers'),
        axios.get('/api/trips'),
      ]);
      setLogs(lRes.data);
      setVehicles(vRes.data);
      setDrivers(dRes.data);
      setTrips(tRes.data);
    } catch (err) {
      setVehicles([
        { id: '1', name: 'Volvo FH16', regNumber: 'TX-8829-K' },
        { id: '2', name: 'Freightliner Cascadia', regNumber: 'CA-1029-X' },
      ]);
      setDrivers([
        { id: '1', name: 'John Doe' },
        { id: '2', name: 'Carlos Santana' },
      ]);
      setTrips([
        { id: '1', code: 'TRIP-2026-001' },
        { id: '2', code: 'TRIP-2026-002' },
      ]);
      setLogs([
        { id: '1', date: '2026-07-01', fuelStation: 'Chevron Express #8928', liters: 120, pricePerLiter: 1.25, cost: 150, odometerReading: 145120, vehicle: { name: 'Volvo FH16', regNumber: 'TX-8829-K' }, driver: { name: 'John Doe' }, trip: { code: 'TRIP-2026-001' } },
        { id: '2', date: '2026-07-11', fuelStation: "Love's Travel Stop #1102", liters: 250, pricePerLiter: 1.30, cost: 325, odometerReading: 98600, vehicle: { name: 'Freightliner Cascadia', regNumber: 'CA-1029-X' }, driver: { name: 'Carlos Santana' }, trip: { code: 'TRIP-2026-002' } },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFuelAndAssets();
  }, []);

  const handleCreateFuelLog = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // In real integration: axios.post('/api/fuel', newLog)
      const mockLog = {
        id: Math.random().toString(),
        ...newLog,
        liters: parseFloat(newLog.liters as any),
        pricePerLiter: parseFloat(newLog.pricePerLiter as any),
        cost: parseFloat(newLog.cost as any),
        odometerReading: parseFloat(newLog.odometerReading as any),
        vehicle: vehicles.find(v => v.id === newLog.vehicleId) || { name: 'Volvo FH16', regNumber: 'TX-8829-K' },
        driver: drivers.find(d => d.id === newLog.driverId) || { name: 'John Doe' },
        trip: trips.find(t => t.id === newLog.tripId) || { code: 'N/A' },
      };
      setLogs(prev => [mockLog, ...prev]);
      setIsAddOpen(false);
    } catch (err) {
      alert('Failed to log fuel refill');
    }
  };

  const handleLitersOrPriceChange = (liters: number, price: number) => {
    setNewLog({
      ...newLog,
      liters,
      pricePerLiter: price,
      cost: Math.round(liters * price * 100) / 100
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">Fuel Station Logs</h1>
          <p className="text-sm text-slate-500">Record refills, track diesel pricing indices, and calculate real-world engine mileages.</p>
        </div>
        <button
          onClick={() => setIsAddOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold shadow-md shadow-blue-500/10 transition-all duration-200 text-sm"
        >
          <Plus className="h-4 w-4" /> Log Refill Ticket
        </button>
      </div>

      {/* Fuel logs table list */}
      <div className="glass overflow-hidden rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4">Vehicle</th>
                <th className="px-6 py-4">Operator</th>
                <th className="px-6 py-4">Refill Station</th>
                <th className="px-6 py-4">Refill Date</th>
                <th className="px-6 py-4">Liters</th>
                <th className="px-6 py-4">Price/Liter</th>
                <th className="px-6 py-4">Total Cost</th>
                <th className="px-6 py-4">Odometer Reading</th>
                <th className="px-6 py-4">Linked Trip</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {logs.map((l) => (
                <tr key={l.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900 dark:text-white">{l.vehicle?.name}</p>
                    <span className="text-xs text-slate-455 font-mono">{l.vehicle?.regNumber}</span>
                  </td>
                  <td className="px-6 py-4 text-slate-700 dark:text-slate-300 font-semibold">{l.driver?.name}</td>
                  <td className="px-6 py-4 text-slate-550 dark:text-slate-400">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-slate-400" />
                      <span>{l.fuelStation}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(l.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 font-semibold text-slate-800 dark:text-slate-350">{l.liters} L</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">${l.pricePerLiter.toFixed(2)}</td>
                  <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">${l.cost.toFixed(2)}</td>
                  <td className="px-6 py-4 font-mono text-slate-500 dark:text-slate-400">{l.odometerReading.toLocaleString()} km</td>
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-blue-500">{l.trip?.code || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Fuel Log Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsAddOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Record Fuel Station Purchase</h3>
            <form onSubmit={handleCreateFuelLog} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Refill Date</label>
                <input
                  type="date"
                  required
                  value={newLog.date}
                  onChange={(e) => setNewLog({ ...newLog, date: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Fuel Station Location</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Shell Station #4410"
                  value={newLog.fuelStation}
                  onChange={(e) => setNewLog({ ...newLog, fuelStation: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Fleet Asset</label>
                <select
                  required
                  value={newLog.vehicleId}
                  onChange={(e) => setNewLog({ ...newLog, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.regNumber})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Select Operator</label>
                <select
                  required
                  value={newLog.driverId}
                  onChange={(e) => setNewLog({ ...newLog, driverId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Fuel Quantity (Liters)</label>
                <input
                  type="number"
                  required
                  value={newLog.liters}
                  onChange={(e) => handleLitersOrPriceChange(parseFloat(e.target.value), newLog.pricePerLiter)}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Price Per Liter ($)</label>
                <input
                  type="number"
                  step="0.01"
                  required
                  value={newLog.pricePerLiter}
                  onChange={(e) => handleLitersOrPriceChange(newLog.liters, parseFloat(e.target.value))}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Refill Odometer (km)</label>
                <input
                  type="number"
                  required
                  value={newLog.odometerReading}
                  onChange={(e) => setNewLog({ ...newLog, odometerReading: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Link Trip (Optional)</label>
                <select
                  value={newLog.tripId}
                  onChange={(e) => setNewLog({ ...newLog, tripId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {trips.map(t => (
                    <option key={t.id} value={t.id}>{t.code}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2 p-3 bg-blue-50/50 dark:bg-slate-950/50 rounded-2xl border border-blue-150/15 flex items-center justify-between text-sm font-semibold">
                <span className="text-slate-550">Total Calculated Cost</span>
                <span className="text-lg font-black text-blue-600 dark:text-blue-400">${newLog.cost.toFixed(2)}</span>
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
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

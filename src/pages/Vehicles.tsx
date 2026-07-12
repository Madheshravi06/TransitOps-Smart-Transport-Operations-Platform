import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Search,
  Plus,
  Filter,
  Eye,
  FileText,
  AlertTriangle,
  BrainCircuit,
  Wrench,
  X,
  SlidersHorizontal,
  ChevronDown
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

export const Vehicles: React.FC = () => {
  const { user } = useAuth();
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [regionFilter, setRegionFilter] = useState('');
  const [aiPrediction, setAiPrediction] = useState<any>(null);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  
  // Modals state
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isAiOpen, setIsAiOpen] = useState(false);

  // New vehicle form state
  const [newVehicle, setNewVehicle] = useState({
    regNumber: '',
    name: '',
    model: '',
    manufacturer: '',
    type: 'Heavy Truck',
    capacity: 20.0,
    odometer: 0,
    fuelType: 'Diesel',
    acquisitionCost: 100000,
    purchaseDate: new Date().toISOString().split('T')[0],
    insuranceExpiry: new Date().toISOString().split('T')[0],
    fitnessExpiry: new Date().toISOString().split('T')[0],
    region: 'North East',
    status: 'Available',
  });

  const fetchVehicles = async () => {
    try {
      const res = await axios.get('/api/vehicles', {
        params: { status: statusFilter, region: regionFilter, search }
      });
      setVehicles(res.data);
    } catch (err) {
      // Mock Fallback
      setVehicles([
        { id: '1', regNumber: 'TX-8829-K', name: 'Heavy Duty Volvo FH16', model: 'FH16 750', manufacturer: 'Volvo Trucks', type: 'Heavy Truck', capacity: 25, odometer: 145200, fuelType: 'Diesel', acquisitionCost: 135000, purchaseDate: '2023-01-15', insuranceExpiry: '2027-01-15', fitnessExpiry: '2026-12-15', region: 'North East', status: 'Available' },
        { id: '2', regNumber: 'CA-1029-X', name: 'Freightliner Cascadia', model: 'Cascadia 126', manufacturer: 'Freightliner', type: 'Semi Truck', capacity: 30, odometer: 98450, fuelType: 'Diesel', acquisitionCost: 155000, purchaseDate: '2024-03-10', insuranceExpiry: '2027-03-10', fitnessExpiry: '2027-02-10', region: 'West Coast', status: 'OnTrip' },
        { id: '3', regNumber: 'NY-4481-B', name: 'Ford F-550 Super Duty', model: 'F-550', manufacturer: 'Ford', type: 'Flatbed', capacity: 8.5, odometer: 64120, fuelType: 'Petrol', acquisitionCost: 75000, purchaseDate: '2023-06-20', insuranceExpiry: '2026-06-20', fitnessExpiry: '2026-05-20', region: 'East Coast', status: 'InShop' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVehicles();
  }, [search, statusFilter, regionFilter]);

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/vehicles', {
        ...newVehicle,
        capacity: parseFloat(newVehicle.capacity as any),
        odometer: parseFloat(newVehicle.odometer as any),
        acquisitionCost: parseFloat(newVehicle.acquisitionCost as any),
        purchaseDate: new Date(newVehicle.purchaseDate),
        insuranceExpiry: new Date(newVehicle.insuranceExpiry),
        fitnessExpiry: new Date(newVehicle.fitnessExpiry),
      });
      setIsAddOpen(false);
      fetchVehicles();
    } catch (err) {
      // Mock insert on local failure to demonstrate flow
      const mockNew = {
        id: Math.random().toString(),
        ...newVehicle,
        capacity: parseFloat(newVehicle.capacity as any),
        odometer: parseFloat(newVehicle.odometer as any),
        acquisitionCost: parseFloat(newVehicle.acquisitionCost as any),
      };
      setVehicles(prev => [mockNew, ...prev]);
      setIsAddOpen(false);
    }
  };

  const handlePredictMaintenance = async (vehicle: any) => {
    setSelectedVehicle(vehicle);
    setIsAiOpen(true);
    setAiPrediction(null);
    try {
      const res = await axios.get(`/api/vehicles/${vehicle.id}/predict`);
      setAiPrediction(res.data);
    } catch (err) {
      // Mock AI predictor logic on fallback
      const baseOdoInterval = 10000;
      const remainingKms = baseOdoInterval - (vehicle.odometer % baseOdoInterval);
      const healthScore = Math.max(20, 100 - (vehicle.odometer / 5000));
      const urgency = remainingKms < 1500 ? 'High' : (remainingKms < 4000 ? 'Medium' : 'Low');

      setAiPrediction({
        healthScore: Math.round(healthScore * 10) / 10,
        kmsToNextService: Math.round(remainingKms),
        predictedDate: new Date(Date.now() + (remainingKms / 400) * 24 * 60 * 60 * 1000).toLocaleDateString(),
        urgency,
        recommendation: urgency === 'High' 
          ? 'Schedule immediate brake and fluid check.' 
          : 'Normal maintenance cycle active. Review oil at standard marks.',
      });
    }
  };

  const getStatusBadge = (status: string) => {
    const maps: Record<string, string> = {
      Available: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
      OnTrip: 'bg-blue-500/10 text-blue-500 border border-blue-500/20',
      InShop: 'bg-amber-500/10 text-amber-500 border border-amber-500/20',
      Retired: 'bg-slate-500/10 text-slate-500 border border-slate-500/20',
    };
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${maps[status] || maps.Available}`}>
        {status}
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Vehicle Registry</h1>
          <p className="text-sm text-slate-500">Fleet management database tracking specs & diagnostic health.</p>
        </div>
        {(user?.role === 'Admin' || user?.role === 'FleetManager') && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold shadow-md shadow-blue-500/10 transition-all duration-200 text-sm"
          >
            <Plus className="h-4 w-4" /> Add Vehicle
          </button>
        )}
      </div>

      {/* Search & Filters */}
      <div className="glass p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="relative w-full md:max-w-md">
          <Search className="absolute left-3.5 top-3 h-4.5 w-4.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search by registration number, vehicle name..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 text-sm bg-white/80 dark:bg-slate-950/80 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative flex-1 sm:flex-initial">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="appearance-none w-full sm:w-40 pl-4 pr-10 py-2 text-sm bg-white/85 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Statuses</option>
              <option value="Available">Available</option>
              <option value="OnTrip">On Trip</option>
              <option value="InShop">In Shop</option>
              <option value="Retired">Retired</option>
            </select>
            <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>

          <div className="relative flex-1 sm:flex-initial">
            <select
              value={regionFilter}
              onChange={(e) => setRegionFilter(e.target.value)}
              className="appearance-none w-full sm:w-40 pl-4 pr-10 py-2 text-sm bg-white/85 dark:bg-slate-950/85 border border-slate-200 dark:border-slate-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
            >
              <option value="">All Regions</option>
              <option value="North East">North East</option>
              <option value="West Coast">West Coast</option>
              <option value="East Coast">East Coast</option>
              <option value="South">South</option>
            </select>
            <ChevronDown className="absolute right-3 top-3 h-4 w-4 text-slate-400 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Main Registry Table */}
      <div className="glass overflow-hidden rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4">Vehicle Details</th>
                <th className="px-6 py-4">Registration</th>
                <th className="px-6 py-4">Type</th>
                <th className="px-6 py-4">Capacity</th>
                <th className="px-6 py-4">Odometer</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Region</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {vehicles.map((v) => (
                <tr key={v.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{v.name}</td>
                  <td className="px-6 py-4 font-mono text-slate-600 dark:text-slate-300">{v.regNumber}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{v.type}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{v.capacity} tons</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{v.odometer.toLocaleString()} km</td>
                  <td className="px-6 py-4">{getStatusBadge(v.status)}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{v.region}</td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => handlePredictMaintenance(v)}
                        title="AI Diagnostics"
                        className="p-2 text-indigo-500 hover:bg-indigo-50 dark:hover:bg-indigo-950/20 rounded-xl transition-colors"
                      >
                        <BrainCircuit className="h-4.5 w-4.5" />
                      </button>
                      <button 
                        title="View details / Documents"
                        className="p-2 text-slate-500 hover:bg-slate-150 dark:hover:bg-slate-800 rounded-xl transition-colors"
                      >
                        <FileText className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* AI Diagnostics Predictor Modal */}
      {isAiOpen && selectedVehicle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4">
          <div className="glass w-full max-w-md bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50">
            <button onClick={() => setIsAiOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <div className="flex items-center gap-2 mb-4">
              <BrainCircuit className="h-6 w-6 text-indigo-500" />
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI Diagnostics & Predictor</h3>
            </div>
            
            {aiPrediction ? (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-850">
                  <span className="text-sm text-slate-500">Vehicle</span>
                  <span className="text-sm font-semibold">{selectedVehicle.name}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Engine Health Score</span>
                  <span className="text-sm font-black text-blue-600">{aiPrediction.healthScore}%</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Next Service In</span>
                  <span className="text-sm font-bold">{aiPrediction.kmsToNextService} km</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Predicted Date</span>
                  <span className="text-sm font-semibold">{aiPrediction.predictedDate}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500">Risk Factor</span>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    aiPrediction.urgency === 'High' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                  }`}>{aiPrediction.urgency}</span>
                </div>
                <div className="mt-4 p-3 rounded-2xl bg-slate-50 dark:bg-slate-950 text-xs text-slate-600 dark:text-slate-400 border border-slate-250/20">
                  <span className="font-bold block mb-1">Recommendation</span>
                  {aiPrediction.recommendation}
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8">
                <div className="h-8 w-8 rounded-full border-4 border-indigo-500/35 border-t-indigo-500 animate-spin" />
                <p className="text-xs text-slate-500 mt-4">Running engine parameter analysis...</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Add Vehicle Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass w-full max-w-2xl bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsAddOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Add New Fleet Asset</h3>
            <form onSubmit={handleAddVehicle} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Reg Number</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. TX-8829-K"
                  value={newVehicle.regNumber}
                  onChange={(e) => setNewVehicle({ ...newVehicle, regNumber: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Name</label>
                <input
                  type="text"
                  required
                  placeholder="Volvo Engine truck"
                  value={newVehicle.name}
                  onChange={(e) => setNewVehicle({ ...newVehicle, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Manufacturer</label>
                <input
                  type="text"
                  required
                  value={newVehicle.manufacturer}
                  onChange={(e) => setNewVehicle({ ...newVehicle, manufacturer: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Model</label>
                <input
                  type="text"
                  required
                  value={newVehicle.model}
                  onChange={(e) => setNewVehicle({ ...newVehicle, model: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Capacity (tons)</label>
                <input
                  type="number"
                  required
                  value={newVehicle.capacity}
                  onChange={(e) => setNewVehicle({ ...newVehicle, capacity: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Current Odometer (km)</label>
                <input
                  type="number"
                  required
                  value={newVehicle.odometer}
                  onChange={(e) => setNewVehicle({ ...newVehicle, odometer: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Region</label>
                <input
                  type="text"
                  required
                  value={newVehicle.region}
                  onChange={(e) => setNewVehicle({ ...newVehicle, region: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Type</label>
                <select
                  value={newVehicle.type}
                  onChange={(e) => setNewVehicle({ ...newVehicle, type: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="Heavy Truck">Heavy Truck</option>
                  <option value="Semi Truck">Semi Truck</option>
                  <option value="Flatbed">Flatbed</option>
                  <option value="Cargo Van">Cargo Van</option>
                </select>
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
                  Save Asset
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

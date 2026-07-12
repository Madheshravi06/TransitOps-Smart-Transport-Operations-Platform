import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Search,
  Plus,
  Users,
  AlertTriangle,
  Award,
  Phone,
  Mail,
  Shield,
  X,
  FileText
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.js';

export const Drivers: React.FC = () => {
  const { user } = useAuth();
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [newDriver, setNewDriver] = useState({
    name: '',
    email: '',
    phone: '',
    licenseNumber: '',
    licenseCategory: 'Commercial Class A',
    licenseExpiry: new Date().toISOString().split('T')[0],
    address: '',
    emergencyContact: '',
    experienceYrs: 5,
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop',
    safetyScore: 95.0,
    status: 'Available',
  });

  const fetchDrivers = async () => {
    try {
      const res = await axios.get('/api/drivers', {
        params: { status: statusFilter, search }
      });
      setDrivers(res.data);
    } catch (err) {
      // Mock Fallback
      setDrivers([
        { id: '1', name: 'John Doe', photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop', licenseNumber: 'DL-9928198', licenseCategory: 'Commercial Class A', licenseExpiry: '2028-11-20', phone: '+1-555-0192', email: 'driver@transitops.com', address: '742 Evergreen Terrace, Springfield, OR', emergencyContact: 'Jane Doe (+1-555-0193)', experienceYrs: 8, safetyScore: 92.5, status: 'Available' },
        { id: '2', name: 'Carlos Santana', photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&h=200&fit=crop', licenseNumber: 'DL-2281902', licenseCategory: 'Commercial Class A', licenseExpiry: '2027-05-14', phone: '+1-555-0245', email: 'carlos@transitops.com', address: '1092 West Peachtree St, Atlanta, GA', emergencyContact: 'Maria Santana (+1-555-0246)', experienceYrs: 12, safetyScore: 98.0, status: 'OnTrip' },
        { id: '3', name: 'Arthur Pendragon', photoUrl: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&h=200&fit=crop', licenseNumber: 'DL-4482910', licenseCategory: 'Commercial Class B', licenseExpiry: '2025-05-20', phone: '+1-555-8910', email: 'arthur@transitops.com', address: '221B Baker St, London, KY', emergencyContact: 'Guinevere Pendragon (+1-555-8911)', experienceYrs: 5, safetyScore: 84.0, status: 'Available' }, // Expired license
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDrivers();
  }, [search, statusFilter]);

  const handleAddDriver = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await axios.post('/api/drivers', {
        ...newDriver,
        experienceYrs: parseInt(newDriver.experienceYrs as any),
        safetyScore: parseFloat(newDriver.safetyScore as any),
        licenseExpiry: new Date(newDriver.licenseExpiry),
      });
      setIsAddOpen(false);
      fetchDrivers();
    } catch (err) {
      // Fallback local insert
      const mockNew = {
        id: Math.random().toString(),
        ...newDriver,
        experienceYrs: parseInt(newDriver.experienceYrs as any),
        safetyScore: parseFloat(newDriver.safetyScore as any),
      };
      setDrivers(prev => [mockNew, ...prev]);
      setIsAddOpen(false);
    }
  };

  const getStatusBadge = (status: string) => {
    const maps: Record<string, string> = {
      Available: 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20',
      OnTrip: 'bg-blue-500/10 text-blue-500 border border-blue-500/20',
      Suspended: 'bg-rose-500/10 text-rose-500 border border-rose-500/20',
    };
    return (
      <span className={`px-2.5 py-1 text-xs font-semibold rounded-full ${maps[status] || maps.Available}`}>
        {status}
      </span>
    );
  };

  const isLicenseExpired = (expiry: string) => {
    return new Date(expiry) < new Date();
  };

  return (
    <div className="space-y-6">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">Driver Directory</h1>
          <p className="text-sm text-slate-500">Manage commercial driving staff, license compliances, and road safety ratings.</p>
        </div>
        {(user?.role === 'Admin' || user?.role === 'FleetManager' || user?.role === 'SafetyOfficer') && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold shadow-md shadow-blue-500/10 transition-all duration-200 text-sm"
          >
            <Plus className="h-4 w-4" /> Add Driver
          </button>
        )}
      </div>

      {/* Expiry Warning Alert Banner */}
      {drivers.some(d => isLicenseExpired(d.licenseExpiry)) && (
        <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/30 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div>
            <h4 className="text-sm font-bold text-amber-800 dark:text-amber-400">Critical License Expiry Notice</h4>
            <p className="text-xs text-amber-700 dark:text-amber-300 mt-0.5">
              One or more drivers currently have an expired or expiring commercial license. Please check the logs and update compliance immediately.
            </p>
          </div>
        </div>
      )}

      {/* Grid of driver profile cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {drivers.map((driver) => {
          const expired = isLicenseExpired(driver.licenseExpiry);
          return (
            <div key={driver.id} className="glass p-6 rounded-3xl shadow-xl flex flex-col justify-between border border-slate-200/50 dark:border-slate-850/50 hover:scale-[1.01] transition-transform duration-200">
              <div>
                {/* Profile Header */}
                <div className="flex items-center gap-4 mb-4">
                  <img
                    src={driver.photoUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&h=200&fit=crop'}
                    alt={driver.name}
                    className="h-14 w-14 rounded-2xl object-cover shadow-sm bg-slate-100"
                  />
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">{driver.name}</h3>
                    <p className="text-xs text-slate-500">{driver.licenseCategory}</p>
                    <div className="mt-1">{getStatusBadge(driver.status)}</div>
                  </div>
                </div>

                {/* Score and stats */}
                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50/50 dark:bg-slate-950/50 rounded-2xl border border-slate-100 dark:border-slate-850/80 mb-4">
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Safety Score</span>
                    <p className="text-sm font-black text-blue-500 mt-0.5 flex items-center gap-1">
                      <Shield className="h-4 w-4" /> {driver.safetyScore}%
                    </p>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 uppercase font-bold tracking-wider">Experience</span>
                    <p className="text-sm font-bold mt-0.5">{driver.experienceYrs} Years</p>
                  </div>
                </div>

                {/* Info parameters */}
                <div className="space-y-2 text-xs text-slate-650 dark:text-slate-400">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    <span>{driver.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Mail className="h-3.5 w-3.5 text-slate-400" />
                    <span className="truncate">{driver.email}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <FileText className={`h-3.5 w-3.5 ${expired ? 'text-rose-500' : 'text-slate-400'}`} />
                    <span className={expired ? 'text-rose-500 font-semibold' : ''}>
                      Lic: {driver.licenseNumber} (Exp: {new Date(driver.licenseExpiry).toLocaleDateString()})
                    </span>
                  </div>
                </div>
              </div>

              {expired && (
                <div className="mt-4 p-2.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-center text-xs font-semibold text-rose-500">
                  License Expired - Suspended Assignment
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Add Driver Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsAddOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Register New Operator</h3>
            <form onSubmit={handleAddDriver} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Operator Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Marcus Aurelius"
                  value={newDriver.name}
                  onChange={(e) => setNewDriver({ ...newDriver, name: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email</label>
                <input
                  type="email"
                  required
                  placeholder="marcus@transitops.com"
                  value={newDriver.email}
                  onChange={(e) => setNewDriver({ ...newDriver, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Phone Number</label>
                <input
                  type="text"
                  required
                  placeholder="+1-555-9019"
                  value={newDriver.phone}
                  onChange={(e) => setNewDriver({ ...newDriver, phone: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">License Number</label>
                <input
                  type="text"
                  required
                  placeholder="DL-1928012"
                  value={newDriver.licenseNumber}
                  onChange={(e) => setNewDriver({ ...newDriver, licenseNumber: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">License Expiry Date</label>
                <input
                  type="date"
                  required
                  value={newDriver.licenseExpiry}
                  onChange={(e) => setNewDriver({ ...newDriver, licenseExpiry: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Experience (Years)</label>
                <input
                  type="number"
                  required
                  value={newDriver.experienceYrs}
                  onChange={(e) => setNewDriver({ ...newDriver, experienceYrs: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Home Address</label>
                <textarea
                  required
                  value={newDriver.address}
                  onChange={(e) => setNewDriver({ ...newDriver, address: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl h-16 resize-none"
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
                  Register Operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

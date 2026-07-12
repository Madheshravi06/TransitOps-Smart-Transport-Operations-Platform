import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext.js';
import { useTheme } from '../context/ThemeContext.js';
import {
  Settings as SettingsIcon,
  User,
  Building,
  Mail,
  Moon,
  Sun,
  Shield,
  Save,
  CheckCircle
} from 'lucide-react';

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [profile, setProfile] = useState({
    name: user?.name || 'Elena Rostova',
    email: user?.email || 'manager@transitops.com',
  });
  const [company, setCompany] = useState({
    name: 'TransitOps Logistics Inc.',
    region: 'North America Hub',
    currency: 'USD ($)',
  });
  const [success, setSuccess] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Settings & Profile</h1>
        <p className="text-sm text-slate-500">Manage user interface parameters, company logistics hubs, and system preferences.</p>
      </div>

      {success && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/20 text-emerald-600 dark:text-emerald-450 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="h-4.5 w-4.5" /> Settings updated successfully!
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Navigation settings categories card */}
        <div className="glass p-6 rounded-3xl border border-slate-200/50 dark:border-slate-850/50 h-fit space-y-4">
          <div className="flex items-center gap-3 p-3 bg-slate-50/80 dark:bg-slate-950/50 rounded-2xl text-blue-500 font-semibold text-sm">
            <User className="h-5 w-5" /> Account Profile
          </div>
          <div className="flex items-center gap-3 p-3 text-slate-650 hover:bg-slate-50/50 dark:text-slate-400 dark:hover:bg-slate-950/30 rounded-2xl cursor-pointer text-sm font-semibold">
            <Building className="h-5 w-5 text-slate-400" /> Company Parameters
          </div>
          <div className="flex items-center gap-3 p-3 text-slate-650 hover:bg-slate-50/50 dark:text-slate-400 dark:hover:bg-slate-950/30 rounded-2xl cursor-pointer text-sm font-semibold">
            <Shield className="h-5 w-5 text-slate-400" /> Security & Auditing
          </div>
        </div>

        {/* Configurations Forms */}
        <div className="lg:col-span-2 space-y-6">
          <form onSubmit={handleSave} className="glass p-6 rounded-3xl border border-slate-200/50 dark:border-slate-850/50 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Profile Configurations</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Display Name</label>
                  <input
                    type="text"
                    value={profile.name}
                    onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-4">Company Parameters</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Company Registered Name</label>
                  <input
                    type="text"
                    value={company.name}
                    onChange={(e) => setCompany({ ...company, name: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Operational Region Hub</label>
                  <input
                    type="text"
                    value={company.region}
                    onChange={(e) => setCompany({ ...company, region: e.target.value })}
                    className="w-full px-3 py-2.5 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl focus:outline-none focus:ring-1 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-100 dark:border-slate-800 pt-4 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">Default Theme Mode</span>
                <button
                  type="button"
                  onClick={toggleTheme}
                  className="p-2 rounded-xl border border-slate-200 dark:border-slate-850 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 transition-colors"
                >
                  {theme === 'dark' ? <Sun className="h-4.5 w-4.5 text-amber-500" /> : <Moon className="h-4.5 w-4.5" />}
                </button>
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/10 transition-colors"
              >
                <Save className="h-4 w-4" /> Save Preferences
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

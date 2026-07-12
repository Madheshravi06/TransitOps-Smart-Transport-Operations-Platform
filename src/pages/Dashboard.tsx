import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  Truck,
  Users,
  Compass,
  TrendingUp,
  AlertTriangle,
  Award,
  Zap,
  MapPin,
  Calendar
} from 'lucide-react';
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend, PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

export const Dashboard: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchKPIs = async () => {
      try {
        const res = await axios.get('/api/dashboard/kpis');
        setData(res.data);
      } catch (err) {
        // Mock fallback if API not running
        setData({
          kpis: {
            totalVehicles: 15,
            availableVehicles: 8,
            vehiclesOnTrip: 4,
            vehiclesInShop: 2,
            retiredVehicles: 1,
            driversAvailable: 9,
            driversOnTrip: 4,
            pendingTrips: 3,
            completedTrips: 28,
            fleetUtilization: 33.3,
            totalRevenue: 48900,
            totalFuelCost: 8400,
            totalMaintCost: 3200,
            netProfit: 37300,
          },
          recentActivities: [
            { id: '1', action: 'TRIP_DISPATCH', details: 'Trip TRIP-2026-002 dispatched (Carlos Santana)', createdAt: new Date().toISOString() },
            { id: '2', action: 'MAINTENANCE_LOG', details: 'Vehicle NY-4481-B moved In Shop for Engine Repair', createdAt: new Date().toISOString() },
            { id: '3', action: 'USER_LOGIN', details: 'Admin logged in from 192.168.1.1', createdAt: new Date().toISOString() },
          ],
        });
      } finally {
        setLoading(false);
      }
    };
    fetchKPIs();
  }, []);

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-8 w-48 bg-slate-200 dark:bg-slate-800 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-32 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
          ))}
        </div>
        <div className="h-96 bg-slate-200 dark:bg-slate-800 rounded-3xl" />
      </div>
    );
  }

  const kpiList = [
    { label: 'Fleet Utilization', value: `${data.kpis.fleetUtilization}%`, sub: 'Active vehicles on trip', icon: TrendingUp, color: 'from-blue-500 to-indigo-500' },
    { label: 'Total Revenue', value: `$${data.kpis.totalRevenue.toLocaleString()}`, sub: 'Generated this month', icon: Award, color: 'from-emerald-500 to-teal-500' },
    { label: 'Fuel Expenses', value: `$${data.kpis.totalFuelCost.toLocaleString()}`, sub: 'Total fuel logistics cost', icon: Zap, color: 'from-amber-500 to-orange-500' },
    { label: 'Net Operations Profit', value: `$${data.kpis.netProfit.toLocaleString()}`, sub: 'Revenue minus expenses', icon: Compass, color: 'from-purple-500 to-pink-500' },
  ];

  // Chart Data
  const monthlyTrips = [
    { name: 'Jan', trips: 12 },
    { name: 'Feb', trips: 18 },
    { name: 'Mar', trips: 15 },
    { name: 'Apr', trips: 22 },
    { name: 'May', trips: 29 },
    { name: 'Jun', trips: 34 },
    { name: 'Jul', trips: 28 },
  ];

  const financialDistribution = [
    { name: 'Revenue', value: data.kpis.totalRevenue },
    { name: 'Fuel Cost', value: data.kpis.totalFuelCost },
    { name: 'Maintenance', value: data.kpis.totalMaintCost },
  ];

  const COLORS = ['#3b82f6', '#f59e0b', '#ef4444'];

  const recentTripsTrend = [
    { day: 'Mon', revenue: 2400, fuel: 800 },
    { day: 'Tue', revenue: 1398, fuel: 500 },
    { day: 'Wed', revenue: 9800, fuel: 2100 },
    { day: 'Thu', revenue: 3908, fuel: 1200 },
    { day: 'Fri', revenue: 4800, fuel: 1100 },
    { day: 'Sat', revenue: 3800, fuel: 900 },
    { day: 'Sun', revenue: 4300, fuel: 1000 },
  ];

  return (
    <div className="space-y-8">
      {/* Title */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
          Smart Transport Control Center
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Real-time operations, analytics & smart route optimizations
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {kpiList.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <div key={idx} className="relative overflow-hidden glass p-6 rounded-3xl shadow-xl transition-all-300 hover:scale-[1.02]">
              <div className="absolute top-0 right-0 h-24 w-24 translate-x-4 -translate-y-4 rounded-full bg-slate-100/10" />
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{kpi.label}</p>
                  <p className="text-2xl font-black text-slate-900 dark:text-white mt-1.5">{kpi.value}</p>
                </div>
                <div className={`h-12 w-12 rounded-2xl bg-gradient-to-tr ${kpi.color} flex items-center justify-center shadow-md`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
              <p className="text-xs text-slate-400 mt-4">{kpi.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Core Counts Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        {[
          { label: 'Vehicles Available', val: data.kpis.availableVehicles, icon: Truck, color: 'text-blue-500' },
          { label: 'Vehicles On Trip', val: data.kpis.vehiclesOnTrip, icon: Compass, color: 'text-indigo-500' },
          { label: 'Vehicles In Shop', val: data.kpis.vehiclesInShop, icon: AlertTriangle, color: 'text-amber-500' },
          { label: 'Drivers Available', val: data.kpis.driversAvailable, icon: Users, color: 'text-emerald-500' },
          { label: 'Drivers On Trip', val: data.kpis.driversOnTrip, icon: Users, color: 'text-violet-500' },
          { label: 'Pending Trips', val: data.kpis.pendingTrips, icon: Calendar, color: 'text-purple-500' },
        ].map((c, i) => {
          const Icon = c.icon;
          return (
            <div key={i} className="glass p-4 rounded-2xl flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <Icon className={`h-5 w-5 ${c.color}`} />
                <span className="text-xl font-bold text-slate-900 dark:text-white">{c.val}</span>
              </div>
              <p className="text-[10px] uppercase font-bold tracking-wider text-slate-400 mt-4">{c.label}</p>
            </div>
          );
        })}
      </div>

      {/* GPS Route Mock Container & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* GPS Live tracking map mock */}
        <div className="lg:col-span-2 glass p-6 rounded-3xl shadow-xl flex flex-col justify-between min-h-[400px]">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Live Fleet GPS Route Simulation</h3>
              <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 text-emerald-500 animate-pulse">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Live Ready
              </span>
            </div>
            <p className="text-xs text-slate-500 mb-6">Simulated real-time dispatch tracking between terminals.</p>
          </div>

          <div className="relative flex-1 w-full bg-slate-100 dark:bg-slate-950 rounded-2xl overflow-hidden border border-slate-200/50 dark:border-slate-800/80 min-h-[220px]">
            {/* Visual simulation using SVG map lines */}
            <svg viewBox="0 0 800 400" className="absolute inset-0 w-full h-full stroke-slate-300 dark:stroke-slate-800 fill-none">
              {/* Route lines */}
              <path d="M 100,100 L 300,150 L 500,80 L 700,280" strokeWidth="2" strokeDasharray="5,5" />
              <path d="M 200,300 L 300,150 L 600,320" strokeWidth="2" strokeDasharray="3,3" />

              {/* Active Route highlighting */}
              <path d="M 100,100 L 300,150 L 500,80" stroke="#3b82f6" strokeWidth="4" strokeLinecap="round" />

              {/* Terminals */}
              <circle cx="100" cy="100" r="8" fill="#ef4444" />
              <circle cx="300" cy="150" r="8" fill="#10b981" />
              <circle cx="500" cy="80" r="8" fill="#f59e0b" />
              <circle cx="700" cy="280" r="8" fill="#3b82f6" />

              {/* Truck Pin (simulated movement) */}
              <g transform="translate(200, 125)">
                <circle cx="0" cy="0" r="14" fill="#3b82f6" fillOpacity="0.2" className="animate-ping" />
                <circle cx="0" cy="0" r="6" fill="#2563eb" />
              </g>
            </svg>

            {/* Float Info */}
            <div className="absolute bottom-4 left-4 glass bg-white/80 dark:bg-slate-900/80 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
              <p className="text-[10px] font-extrabold uppercase text-blue-500">TRIP-2026-002</p>
              <p className="text-xs font-semibold text-slate-800 dark:text-white">Active Cargo: LA to Seattle</p>
              <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Near Redding, CA
              </p>
            </div>
          </div>
        </div>

        {/* AI Recommendations Module */}
        <div className="glass p-6 rounded-3xl shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5 flex items-center gap-2">
              <Zap className="h-5 w-5 text-indigo-500" />
              AI Smart Optimization
            </h3>
            <p className="text-xs text-slate-500 mb-6">Automated scheduling suggestions to minimize cost.</p>
            
            <div className="space-y-4">
              <div className="p-3.5 rounded-2xl bg-indigo-50 dark:bg-indigo-950/20 border border-indigo-100 dark:border-indigo-900/30">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-indigo-600 dark:text-indigo-400">Driver Assignment</span>
                  <span className="text-[9px] font-extrabold uppercase bg-indigo-150 text-indigo-700 px-1.5 py-0.5 rounded dark:bg-indigo-900 dark:text-indigo-300">High Impact</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">Carlos Santana is available with a 98% safety score. Suggest assigning them to the premium Seattle route.</p>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50 dark:bg-amber-950/20 border border-amber-100 dark:border-amber-900/30">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-amber-600 dark:text-amber-400">Compliance Alert</span>
                  <span className="text-[9px] font-extrabold uppercase bg-amber-150 text-amber-700 px-1.5 py-0.5 rounded dark:bg-amber-900 dark:text-amber-300">Medium</span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-300">Vehicle TX-9901-L (Scania R500) Insurance expires within 30 days. Renew to avoid legal penalties.</p>
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-slate-800 pt-4 mt-6">
            <button className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700 text-white rounded-xl text-xs font-semibold transition-colors">
              Run Fleet Optimizations
            </button>
          </div>
        </div>
      </div>

      {/* Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue & Fuel Cost Trend */}
        <div className="glass p-6 rounded-3xl shadow-xl">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Trips Revenue vs Fuel Trend</h3>
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={recentTripsTrend}>
                <defs>
                  <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorFuel" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4}/>
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" className="dark:hidden" />
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" className="hidden dark:block" />
                <XAxis dataKey="day" stroke="#94a3b8" />
                <YAxis stroke="#94a3b8" />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="revenue" stroke="#3b82f6" fillOpacity={1} fill="url(#colorRev)" name="Revenue ($)" />
                <Area type="monotone" dataKey="fuel" stroke="#f59e0b" fillOpacity={1} fill="url(#colorFuel)" name="Fuel Cost ($)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expenses distribution */}
        <div className="glass p-6 rounded-3xl shadow-xl flex flex-col justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Financial Balance Breakdown</h3>
          <div className="h-80 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={financialDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {financialDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

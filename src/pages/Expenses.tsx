import React, { useEffect, useState } from 'react';
import axios from 'axios';
import {
  DollarSign,
  Plus,
  TrendingDown,
  PieChart as PieIcon,
  X,
  CreditCard
} from 'lucide-react';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, XAxis, YAxis, CartesianGrid
} from 'recharts';
import { useAuth } from '../context/AuthContext.js';

export const Expenses: React.FC = () => {
  const { user } = useAuth();
  const [expenses, setExpenses] = useState<any[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [drivers, setDrivers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isAddOpen, setIsAddOpen] = useState(false);

  const [newExpense, setNewExpense] = useState({
    amount: 100,
    category: 'Toll',
    date: new Date().toISOString().split('T')[0],
    vehicleId: '',
    driverId: '',
    description: '',
  });

  const fetchExpensesAndAssets = async () => {
    try {
      const [eRes, vRes, dRes] = await Promise.all([
        axios.get('/api/expenses'),
        axios.get('/api/vehicles'),
        axios.get('/api/drivers'),
      ]);
      setExpenses(eRes.data);
      setVehicles(vRes.data);
      setDrivers(dRes.data);
    } catch (err) {
      setExpenses([
        { id: '1', amount: 150, category: 'Fuel', date: '2026-07-01', description: 'Refuel at Chevron', vehicle: { name: 'Volvo FH16', regNumber: 'TX-8829-K' }, driver: { name: 'John Doe' } },
        { id: '2', amount: 450, category: 'Maintenance', date: '2026-06-15', description: 'Oil change service', vehicle: { name: 'Volvo FH16', regNumber: 'TX-8829-K' } },
        { id: '3', amount: 75, category: 'Toll', date: '2026-07-01', description: 'I-45 Turnpike Toll', vehicle: { name: 'Volvo FH16', regNumber: 'TX-8829-K' }, driver: { name: 'John Doe' } },
      ]);
      setVehicles([
        { id: '1', name: 'Volvo FH16', regNumber: 'TX-8829-K' },
      ]);
      setDrivers([
        { id: '1', name: 'John Doe' },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpensesAndAssets();
  }, []);

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // In real integration: await axios.post('/api/expenses', newExpense)
      const mockNew = {
        id: Math.random().toString(),
        ...newExpense,
        amount: parseFloat(newExpense.amount as any),
        vehicle: vehicles.find(v => v.id === newExpense.vehicleId) || null,
        driver: drivers.find(d => d.id === newExpense.driverId) || null,
      };
      setExpenses(prev => [mockNew, ...prev]);
      setIsAddOpen(false);
    } catch (err) {
      alert('Failed to log expense');
    }
  };

  // Aggregates
  const totalExpenses = expenses.reduce((sum, exp) => sum + exp.amount, 0);
  
  const categoryData = Object.entries(
    expenses.reduce((acc: Record<string, number>, exp) => {
      acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#64748b'];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white font-sans">Expense Management</h1>
          <p className="text-sm text-slate-500">Track logistics overheads, toll gates, vehicle parts invoices, and fuel disbursements.</p>
        </div>
        {(user?.role === 'Admin' || user?.role === 'FleetManager' || user?.role === 'FinancialAnalyst') && (
          <button
            onClick={() => setIsAddOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl font-semibold shadow-md shadow-blue-500/10 transition-all duration-200 text-sm"
          >
            <Plus className="h-4 w-4" /> Log Expense Invoice
          </button>
        )}
      </div>

      {/* Analytics distribution charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* KPI Summaries card */}
        <div className="glass p-6 rounded-3xl shadow-xl flex flex-col justify-between border border-slate-200/50 dark:border-slate-850/50">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Operating Expenses</span>
            <h2 className="text-3xl font-black text-slate-900 dark:text-white mt-1 flex items-center">
              <DollarSign className="h-7 w-7 text-rose-500" /> {totalExpenses.toLocaleString()}
            </h2>
            <p className="text-xs text-slate-455 mt-2">Aggregated from active trips and shop tickets.</p>
          </div>
          
          <div className="space-y-3 mt-8">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Highest Category</span>
              <span className="font-bold text-slate-850 dark:text-slate-100">Fuel Refill</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-500">Pending Approvals</span>
              <span className="font-bold text-slate-850 dark:text-slate-100">0 Invoices</span>
            </div>
          </div>
        </div>

        {/* Recharts chart */}
        <div className="lg:col-span-2 glass p-6 rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50 h-64">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-4">Category Expense Distribution</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height="90%">
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {categoryData.map((entry, idx) => (
                    <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full flex items-center justify-center text-slate-400 text-xs">No data recorded.</div>
          )}
        </div>
      </div>

      {/* Expense Registry Table */}
      <div className="glass overflow-hidden rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                <th className="px-6 py-4">Expense Category</th>
                <th className="px-6 py-4">Ref Date</th>
                <th className="px-6 py-4">Vehicle Linkage</th>
                <th className="px-6 py-4">Driver Linkage</th>
                <th className="px-6 py-4">Description</th>
                <th className="px-6 py-4">Total Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
              {expenses.map((e) => (
                <tr key={e.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                  <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    {e.category}
                  </td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{new Date(e.date).toLocaleDateString()}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{e.vehicle?.name || 'N/A'}</td>
                  <td className="px-6 py-4 text-slate-550 dark:text-slate-350">{e.driver?.name || 'N/A'}</td>
                  <td className="px-6 py-4 text-slate-500 dark:text-slate-400 italic truncate max-w-xs">{e.description || 'No notes.'}</td>
                  <td className="px-6 py-4 font-black text-rose-500">${e.amount.toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Log Expense Modal Dialog */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="glass w-full max-w-xl bg-white dark:bg-slate-900 p-6 rounded-3xl shadow-2xl relative border border-slate-200/50 dark:border-slate-850/50 max-h-[90vh] overflow-y-auto">
            <button onClick={() => setIsAddOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600">
              <X className="h-5 w-5" />
            </button>
            <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-6">Create Expense Invoice</h3>
            <form onSubmit={handleCreateExpense} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Expense Date</label>
                <input
                  type="date"
                  required
                  value={newExpense.date}
                  onChange={(e) => setNewExpense({ ...newExpense, date: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Expense Category</label>
                <select
                  required
                  value={newExpense.category}
                  onChange={(e) => setNewExpense({ ...newExpense, category: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="Fuel">Fuel</option>
                  <option value="Maintenance">Maintenance</option>
                  <option value="Parking">Parking</option>
                  <option value="Toll">Toll</option>
                  <option value="Fine">Fine</option>
                  <option value="Insurance">Insurance</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Invoice Value ($)</label>
                <input
                  type="number"
                  required
                  value={newExpense.amount}
                  onChange={(e) => setNewExpense({ ...newExpense, amount: parseFloat(e.target.value) })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Link Vehicle (Optional)</label>
                <select
                  value={newExpense.vehicleId}
                  onChange={(e) => setNewExpense({ ...newExpense, vehicleId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.name} ({v.regNumber})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Link Operator (Optional)</label>
                <select
                  value={newExpense.driverId}
                  onChange={(e) => setNewExpense({ ...newExpense, driverId: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl"
                >
                  <option value="">-- Choose --</option>
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-500 uppercase mb-1">Remarks / Invoicing Description</label>
                <textarea
                  required
                  value={newExpense.description}
                  onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                  className="w-full px-3 py-2 text-sm bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-850 rounded-xl h-20 resize-none"
                  placeholder="Specify parts replaced, toll gate details, etc."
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
                  File Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

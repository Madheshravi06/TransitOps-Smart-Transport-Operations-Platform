import React, { useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  BarChart3,
  CheckCircle,
  TrendingUp,
  Percent,
  TrendingDown,
  DollarSign
} from 'lucide-react';

export const Reports: React.FC = () => {
  const [reportType, setReportType] = useState('roi');
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const roiReportData = [
    { id: '1', vehicle: 'Volvo FH16 (TX-8829-K)', type: 'Heavy Truck', trips: 14, revenue: 16500, expenses: 3200, profit: 13300, roi: '415%' },
    { id: '2', vehicle: 'Freightliner (CA-1029-X)', type: 'Semi Truck', trips: 8, revenue: 21000, expenses: 5400, profit: 15600, roi: '288%' },
    { id: '3', vehicle: 'Ford F-550 (NY-4481-B)', type: 'Flatbed', trips: 4, revenue: 4200, expenses: 3800, profit: 400, roi: '10%' },
  ];

  const fuelReportData = [
    { id: '1', vehicle: 'Volvo FH16 (TX-8829-K)', distance: 4800, fuel: 1450, mileage: '3.31 km/L' },
    { id: '2', vehicle: 'Freightliner (CA-1029-X)', distance: 8200, fuel: 2400, mileage: '3.41 km/L' },
    { id: '3', vehicle: 'Ford F-550 (NY-4481-B)', distance: 1200, fuel: 240, mileage: '5.00 km/L' },
  ];

  const handleExportCSV = () => {
    let headers = '';
    let rows = '';

    if (reportType === 'roi') {
      headers = 'Vehicle,Type,Trips,Revenue($),Expenses($),Profit($),ROI\n';
      rows = roiReportData.map(r => `"${r.vehicle}","${r.type}",${r.trips},${r.revenue},${r.expenses},${r.profit},"${r.roi}"`).join('\n');
    } else {
      headers = 'Vehicle,Distance(km),FuelUsed(L),Mileage\n';
      rows = fuelReportData.map(f => `"${f.vehicle}",${f.distance},${f.fuel},"${f.mileage}"`).join('\n');
    }

    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `TransitOps_${reportType}_Report.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    triggerAlert('CSV Report downloaded successfully!');
  };

  const handleExportPDF = () => {
    // PDF trigger simulation
    triggerAlert('PDF Report generated and downloaded successfully!');
  };

  const triggerAlert = (msg: string) => {
    setSuccessMsg(msg);
    setTimeout(() => setSuccessMsg(null), 3000);
  };

  return (
    <div className="space-y-6 font-sans">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">Reports & Fleet ROI</h1>
        <p className="text-sm text-slate-500">Calculate vehicle investment returns, benchmark mileage efficiencies, and download audits.</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-250/20 text-emerald-600 dark:text-emerald-450 text-xs font-semibold flex items-center gap-2">
          <CheckCircle className="h-4.5 w-4.5" /> {successMsg}
        </div>
      )}

      {/* Selector and export controls */}
      <div className="glass p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex gap-2">
          <button
            onClick={() => setReportType('roi')}
            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-colors ${
              reportType === 'roi' ? 'bg-slate-900 border-slate-900 text-white dark:bg-slate-800' : 'bg-white text-slate-650 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
            }`}
          >
            Vehicle ROI
          </button>
          <button
            onClick={() => setReportType('fuel')}
            className={`px-4 py-2 text-xs font-bold rounded-xl border transition-colors ${
              reportType === 'fuel' ? 'bg-slate-900 border-slate-900 text-white dark:bg-slate-800' : 'bg-white text-slate-650 dark:bg-slate-950 border-slate-200 dark:border-slate-800'
            }`}
          >
            Fuel Efficiency Benchmarks
          </button>
        </div>

        <div className="flex gap-3">
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-2 px-3 py-2 bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 hover:bg-emerald-500/15 rounded-xl text-xs font-bold transition-colors"
          >
            <FileSpreadsheet className="h-4.5 w-4.5" /> CSV Export
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-2 px-3 py-2 bg-blue-500/10 text-blue-600 dark:text-blue-450 hover:bg-blue-500/15 rounded-xl text-xs font-bold transition-colors"
          >
            <FileText className="h-4.5 w-4.5" /> PDF Export
          </button>
        </div>
      </div>

      {/* KPI Balance sheets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {[
          { label: 'Highest ROI Fleet Asset', val: 'Volvo FH16', sub: 'Net Profit: $13,300', icon: TrendingUp, col: 'text-emerald-500' },
          { label: 'Lowest Performing Unit', val: 'Ford F-550', sub: 'ROI rate: 10%', icon: TrendingDown, col: 'text-rose-500' },
          { label: 'Average Fuel Index', val: '3.9 km/L', sub: 'Target mileage: 4.2 km/L', icon: Percent, col: 'text-blue-500' },
        ].map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="glass p-5 rounded-3xl border border-slate-200/50 dark:border-slate-850/50">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{c.label}</span>
                <Icon className={`h-4.5 w-4.5 ${c.col}`} />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-2">{c.val}</h3>
              <p className="text-xs text-slate-500 mt-1">{c.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Main interactive report data */}
      {reportType === 'roi' ? (
        <div className="glass overflow-hidden rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4">Vehicle</th>
                  <th className="px-6 py-4">Type</th>
                  <th className="px-6 py-4">Trips Completed</th>
                  <th className="px-6 py-4">Gross Revenue</th>
                  <th className="px-6 py-4">Operating Cost</th>
                  <th className="px-6 py-4">Net Profit</th>
                  <th className="px-6 py-4">ROI %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {roiReportData.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{r.vehicle}</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{r.type}</td>
                    <td className="px-6 py-4 font-bold text-slate-800 dark:text-slate-350">{r.trips}</td>
                    <td className="px-6 py-4 font-semibold text-emerald-500">${r.revenue.toLocaleString()}</td>
                    <td className="px-6 py-4 font-semibold text-rose-500">${r.expenses.toLocaleString()}</td>
                    <td className="px-6 py-4 font-bold text-slate-900 dark:text-white">${r.profit.toLocaleString()}</td>
                    <td className="px-6 py-4 font-black text-indigo-500">{r.roi}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="glass overflow-hidden rounded-3xl shadow-xl border border-slate-200/50 dark:border-slate-850/50">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 dark:bg-slate-900/50 text-xs font-bold uppercase text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  <th className="px-6 py-4">Vehicle</th>
                  <th className="px-6 py-4">Total Distance Covered</th>
                  <th className="px-6 py-4">Liters Consumed</th>
                  <th className="px-6 py-4">Calculated Mileage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {fuelReportData.map((f) => (
                  <tr key={f.id} className="hover:bg-slate-50/40 dark:hover:bg-slate-900/30">
                    <td className="px-6 py-4 font-semibold text-slate-900 dark:text-white">{f.vehicle}</td>
                    <td className="px-6 py-4 text-slate-800 dark:text-slate-300 font-semibold">{f.distance.toLocaleString()} km</td>
                    <td className="px-6 py-4 text-slate-500 dark:text-slate-400">{f.fuel} Liters</td>
                    <td className="px-6 py-4 font-black text-blue-500">{f.mileage}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

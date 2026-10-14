import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import {
  BarChart3,
  Download,
  Calendar,
  FileSpreadsheet,
  Printer,
  CheckCircle2,
  TrendingDown,
  TrendingUp,
  ShieldAlert,
  Flame,
  Mail,
  Lock,
} from 'lucide-react';
import {
  MOCK_DETECTION_RULES,
  TIME_SERIES_DATA,
  THREAT_DETECTION_TRENDS,
} from '../../data/mockData';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';

export const ReportsAnalyticsPage: React.FC = () => {
  const { alerts, incidents, evidenceItems, phishingAnalyses, addToast } = useSecurity();

  const [reportPeriod, setReportPeriod] = useState<'Q3 2026' | 'Last 30 Days' | 'Year to Date'>('Last 30 Days');

  const handleExportCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Alert ID,Title,Severity,Category,Timestamp,Analyst,Status\n';
    alerts.forEach((a) => {
      csvContent += `"${a.id}","${a.title.replace(/"/g, '""')}","${a.severity}","${a.category}","${a.timestamp}","${a.assignedAnalyst}","${a.status}"\n`;
    });

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `CyberShield_SOC_Report_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast({
      type: 'success',
      title: 'CSV Export Succeeded',
      message: 'Downloaded tabular security metrics report.',
    });
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <BarChart3 className="w-5 h-5 text-blue-400" />
            <span>Reports & Security Analytics</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Executive threat trends, SOC operational metrics, MTTR compliance, and detection rule audit logs.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <select
            value={reportPeriod}
            onChange={(e) => setReportPeriod(e.target.value as any)}
            className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 focus:outline-none"
          >
            <option value="Last 30 Days">Last 30 Days</option>
            <option value="Q3 2026">Q3 2026 Executive Review</option>
            <option value="Year to Date">Year to Date (2026)</option>
          </select>

          <button
            onClick={handleExportCSV}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-200 text-xs font-mono transition-colors"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-400" />
            <span>Export CSV</span>
          </button>

          <button
            onClick={handlePrintReport}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-mono font-medium transition-colors"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Executive PDF</span>
          </button>
        </div>
      </div>

      {/* SLA & MTTR KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Mean Time to Detect (MTTD)</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">4.2 mins</div>
          <span className="text-xs text-slate-500 font-mono">18% faster than SLA benchmark</span>
        </div>
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Mean Time to Contain (MTTC)</span>
          <div className="text-2xl font-bold font-mono text-blue-400 mt-1">42 mins</div>
          <span className="text-xs text-slate-500 font-mono">Host network isolation automated</span>
        </div>
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Evidence Integrity Score</span>
          <div className="text-2xl font-bold font-mono text-cyan-400 mt-1">100%</div>
          <span className="text-xs text-slate-500 font-mono">All hashes match baseline</span>
        </div>
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono text-slate-400 uppercase">Phishing Catch Rate</span>
          <div className="text-2xl font-bold font-mono text-purple-400 mt-1">98.4%</div>
          <span className="text-xs text-slate-500 font-mono">156 emails analyzed</span>
        </div>
      </div>

      {/* Analytics Chart: Threat Vectors Breakdown */}
      <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-100">Executive Incident Resolution Breakdown</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Cross-vector distribution of auto-mitigated vs analyst-contained events.
          </p>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={THREAT_DETECTION_TRENDS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
              <XAxis dataKey="category" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0D1220',
                  borderColor: '#374151',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#F3F4F6',
                }}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
              <Bar dataKey="blocked" name="Auto-Quarantined" fill="#3B82F6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="investigated" name="Analyst Remediation" fill="#F59E0B" radius={[4, 4, 0, 0]} />
              <Bar dataKey="critical" name="High-Severity Breaches" fill="#EF4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detection Rules Performance Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-lg p-5 space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-100">Detection Rule Operational Performance</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Audit of behavioral signatures, trigger frequencies, and false positive metrics.
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1220] text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-3.5">Rule ID</th>
                <th className="py-3 px-3.5">Rule Name</th>
                <th className="py-3 px-3.5">Category</th>
                <th className="py-3 px-3.5">Severity</th>
                <th className="py-3 px-3.5">Triggers (30d)</th>
                <th className="py-3 px-3.5">False Positive Rate</th>
                <th className="py-3 px-3.5">Health State</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#111827]">
              {MOCK_DETECTION_RULES.map((rule) => (
                <tr key={rule.id} className="hover:bg-slate-800/40">
                  <td className="py-3 px-3.5 font-mono text-blue-400 font-semibold">{rule.id}</td>
                  <td className="py-3 px-3.5 font-medium text-slate-200">{rule.name}</td>
                  <td className="py-3 px-3.5 text-slate-300 font-mono">{rule.category}</td>
                  <td className="py-3 px-3.5 font-mono uppercase text-slate-300">{rule.severity}</td>
                  <td className="py-3 px-3.5 font-mono font-bold text-slate-100">{rule.triggersCount}</td>
                  <td className="py-3 px-3.5 font-mono text-emerald-400">{rule.falsePositiveRate}</td>
                  <td className="py-3 px-3.5">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-emerald-950/60 text-emerald-300 border border-emerald-800/60">
                      OPTIMAL
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import React, { useState, useMemo } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { MetricCard } from '../common/MetricCard';
import { SeverityBadge } from '../common/SeverityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { AlertDetailDrawer } from './AlertDetailDrawer';
import {
  INITIAL_KPIS,
  TIME_SERIES_DATA,
  SEVERITY_DISTRIBUTION,
  THREAT_DETECTION_TRENDS,
  INCIDENT_STATUS_SUMMARY,
  MOCK_ACTIVITY_FEED,
} from '../../data/mockData';
import {
  ShieldAlert,
  AlertTriangle,
  Flame,
  Mail,
  Activity,
  FileSearch,
  Lock,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Clock,
  Sparkles,
  Info,
  CheckCircle,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
} from 'recharts';

export const OverviewDashboard: React.FC = () => {
  const {
    isDemoMode,
    firebaseConnected,
    alerts,
    setSelectedAlert,
    setActiveTab,
  } = useSecurity();

  // Time filter for events over time
  const [timeFilter, setTimeFilter] = useState<'24h' | '7d' | '30d'>('24h');

  // Table filters
  const [searchFilter, setSearchFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [sortField, setSortField] = useState<'timestamp' | 'severity' | 'id'>('timestamp');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Filter & sort alerts
  const filteredAlerts = useMemo(() => {
    return alerts
      .filter((alert) => {
        const matchesSearch =
          alert.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
          alert.id.toLowerCase().includes(searchFilter.toLowerCase()) ||
          alert.sourceIp.includes(searchFilter);
        const matchesSeverity = severityFilter === 'all' || alert.severity === severityFilter;
        const matchesCategory = categoryFilter === 'all' || alert.category === categoryFilter;
        return matchesSearch && matchesSeverity && matchesCategory;
      })
      .sort((a, b) => {
        if (sortField === 'timestamp') {
          return sortDirection === 'desc'
            ? b.timestamp.localeCompare(a.timestamp)
            : a.timestamp.localeCompare(b.timestamp);
        }
        if (sortField === 'id') {
          return sortDirection === 'desc' ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
        }
        return 0;
      });
  }, [alerts, searchFilter, severityFilter, categoryFilter, sortField, sortDirection]);

  const totalPages = Math.ceil(filteredAlerts.length / pageSize) || 1;
  const paginatedAlerts = filteredAlerts.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const totalAlertsCount = SEVERITY_DISTRIBUTION.reduce((acc, curr) => acc + curr.value, 0);

  return (
    <div className="space-y-6 pb-12">
      {/* Page Heading & Status Banner */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center space-x-3">
            <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              Security Operations Overview
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono border ${
                isDemoMode
                  ? 'bg-amber-950/40 text-amber-300 border-amber-800/60'
                  : 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60'
              }`}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
              {isDemoMode ? 'Synthetic Demonstration Telemetry' : 'Firestore Persisted Security Sources'}
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Monitor threats, investigate suspicious activity, and manage security incidents from one workspace.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setActiveTab('assistant')}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600/30 text-purple-300 border border-purple-500/30 text-xs font-medium transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-purple-400" />
            <span>Ask Security Assistant</span>
          </button>
        </div>
      </div>

      {/* 8 Compact Metric Cards in a Responsive Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5">
        <MetricCard
          icon={Activity}
          label="Total Security Events"
          value={INITIAL_KPIS.totalEvents}
          trend={{ value: '+14.2%', isUpward: true, isPositiveGood: false, comparisonText: 'vs yesterday' }}
          tooltipText="Aggregate count of ingested perimeter, host, authentication, and network telemetry events."
          accentColor="blue"
        />
        <MetricCard
          icon={ShieldAlert}
          label="Critical Alerts"
          value={INITIAL_KPIS.criticalAlerts}
          trend={{ value: '+2', isUpward: true, isPositiveGood: false, comparisonText: 'unacknowledged' }}
          tooltipText="Active alerts tagged with critical severity requiring immediate containment within SLA."
          accentColor="red"
        />
        <MetricCard
          icon={AlertTriangle}
          label="High-Severity Alerts"
          value={INITIAL_KPIS.highSeverityAlerts}
          trend={{ value: '-5%', isUpward: false, isPositiveGood: true, comparisonText: 'past 24h' }}
          tooltipText="Alerts representing probable compromise or unauthorized elevation of privilege."
          accentColor="amber"
        />
        <MetricCard
          icon={Flame}
          label="Open Incidents"
          value={INITIAL_KPIS.openIncidents}
          trend={{ value: '3 Active', isUpward: true, comparisonText: 'in containment' }}
          tooltipText="Active investigation cases currently managed across response stages."
          accentColor="purple"
        />
        <MetricCard
          icon={Mail}
          label="Phishing Analyses"
          value={INITIAL_KPIS.phishingAnalyses}
          trend={{ value: '+28', isUpward: true, comparisonText: 'this week' }}
          tooltipText="Emails and URLs analyzed by the AI PhishEngine heuristic model."
          accentColor="cyan"
        />
        <MetricCard
          icon={Mail}
          label="Suspicious Emails"
          value={INITIAL_KPIS.suspiciousEmails}
          trend={{ value: '14.7%', isUpward: true, isPositiveGood: false, comparisonText: 'flagged rate' }}
          tooltipText="Emails with risk score >= 70 or weaponized credential harvesting mechanics."
          accentColor="red"
        />
        <MetricCard
          icon={FileSearch}
          label="Active Investigations"
          value={INITIAL_KPIS.activeInvestigations}
          trend={{ value: '5 leads', isUpward: false, comparisonText: 'assigned' }}
          tooltipText="Formal digital forensics cases with ongoing disk, RAM, or network triage."
          accentColor="blue"
        />
        <MetricCard
          icon={Lock}
          label="Evidence Items"
          value={INITIAL_KPIS.evidenceItems}
          trend={{ value: '100%', isUpward: true, isPositiveGood: true, comparisonText: 'integrity verified' }}
          tooltipText="Cryptographically cataloged forensic artifacts stored with immutable SHA-256 hashes."
          accentColor="green"
        />
      </div>

      {/* Analytics Section — 2 Rows */}
      {/* Row 1: Security Events Over Time & Alert Severity Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left (2 cols): Security Events Over Time */}
        <div className="lg:col-span-2 bg-[#111827] border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <span>Security Events Over Time</span>
                <span className="text-[10px] font-mono px-1.5 py-0.2 bg-blue-950/60 text-blue-400 rounded border border-blue-800/40">
                  EVENT INGESTION
                </span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Volumetric rate comparing normal traffic, suspicious spikes, and critical alerts.
              </p>
            </div>

            {/* Time Filter Buttons */}
            <div className="flex items-center space-x-1 bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs font-mono">
              {(['24h', '7d', '30d'] as const).map((filter) => (
                <button
                  key={filter}
                  onClick={() => setTimeFilter(filter)}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    timeFilter === filter
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {filter}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={TIME_SERIES_DATA[timeFilter]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorNormal" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorSuspicious" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="colorCritical" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.6} />
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                <XAxis dataKey="time" stroke="#64748B" fontSize={11} tickLine={false} />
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
                <Area type="monotone" dataKey="normal" name="Normal Events" stroke="#3B82F6" fillOpacity={1} fill="url(#colorNormal)" strokeWidth={1.5} />
                <Area type="monotone" dataKey="suspicious" name="Suspicious Activity" stroke="#F59E0B" fillOpacity={1} fill="url(#colorSuspicious)" strokeWidth={2} />
                <Area type="monotone" dataKey="critical" name="Critical Alerts" stroke="#EF4444" fillOpacity={1} fill="url(#colorCritical)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right (1 col): Alert Severity Distribution */}
        <div className="bg-[#111827] border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center justify-between">
              <span>Alert Severity Distribution</span>
              <span className="text-xs font-mono text-slate-400">Total: {totalAlertsCount}</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Categorized threat impact tiers</p>
          </div>

          <div className="relative h-56 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={SEVERITY_DISTRIBUTION}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {SEVERITY_DISTRIBUTION.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#0D1220',
                    borderColor: '#374151',
                    borderRadius: '8px',
                    fontSize: '12px',
                    color: '#F3F4F6',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>

            {/* Center Total Counter */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-bold font-mono text-white">{totalAlertsCount}</span>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Alerts</span>
            </div>
          </div>

          {/* Legend Grid */}
          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-800/80 text-xs font-mono">
            {SEVERITY_DISTRIBUTION.map((item) => (
              <div key={item.name} className="flex items-center space-x-2">
                <span className="w-2.5 h-2.5 rounded-sm" style={{ backgroundColor: item.color }} />
                <span className="text-slate-300">{item.name}:</span>
                <span className="text-white font-bold ml-auto">{item.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Threat Detection Trends & Incident Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left (2 cols): Threat Detection Trends */}
        <div className="lg:col-span-2 bg-[#111827] border border-slate-800 rounded-lg p-5">
          <div className="mb-4">
            <h3 className="text-sm font-semibold text-slate-100 flex items-center justify-between">
              <span>Threat Detection Trends by Vector</span>
              <span className="text-[10px] font-mono text-cyan-400 bg-cyan-950/40 px-2 py-0.5 rounded border border-cyan-800/40">
                ACTIVE VECTORS
              </span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Correlated metrics for phishing, authentication, malware, and network anomalies.
            </p>
          </div>

          <div className="h-60 w-full">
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
                <Bar dataKey="blocked" name="Auto-Mitigated" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="investigated" name="Under Analysis" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                <Bar dataKey="critical" name="Critical Escalations" fill="#EF4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right (1 col): Incident Status */}
        <div className="bg-[#111827] border border-slate-800 rounded-lg p-5 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center justify-between">
              <span>Incident Response Lifecycle</span>
              <button
                onClick={() => setActiveTab('incident')}
                className="text-[11px] font-mono text-blue-400 hover:text-blue-300 underline"
              >
                View all cases
              </button>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Status of active and resolved incident cases</p>
          </div>

          <div className="my-3 space-y-3">
            {INCIDENT_STATUS_SUMMARY.map((item) => {
              const total = INCIDENT_STATUS_SUMMARY.reduce((acc, curr) => acc + curr.count, 0);
              const pct = Math.round((item.count / total) * 100);

              return (
                <div key={item.status} className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-300">{item.status}</span>
                    <span className="text-slate-400 font-semibold">
                      {item.count} <span className="text-slate-500 font-normal">({pct}%)</span>
                    </span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${pct}%`, backgroundColor: item.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="p-3 rounded-lg bg-slate-900 border border-slate-800 text-[11px] text-slate-400 flex items-center space-x-2">
            <Info className="w-4 h-4 text-blue-400 shrink-0" />
            <span>Mean Time to Contain (MTTC): <strong className="text-slate-200 font-mono">42 mins</strong></span>
          </div>
        </div>
      </div>

      {/* Recent Threat Alerts Full-Width Table */}
      <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <span>Recent Threat Alerts</span>
              <span className="text-xs font-mono text-slate-400">({filteredAlerts.length} matches)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live alert queue with detection categories and analyst triage actions.
            </p>
          </div>

          {/* Search & Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchFilter}
                onChange={(e) => {
                  setSearchFilter(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder="Filter by title, IP, ID..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700 font-mono w-48 sm:w-56"
              />
            </div>

            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono focus:outline-none"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono focus:outline-none"
            >
              <option value="all">All Categories</option>
              <option value="Malware">Malware</option>
              <option value="Phishing">Phishing</option>
              <option value="Authentication">Authentication</option>
              <option value="Exfiltration">Exfiltration</option>
              <option value="Privilege Escalation">Privilege Escalation</option>
            </select>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1220] text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-3.5 cursor-pointer hover:text-white" onClick={() => { setSortField('id'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc'); }}>
                  <div className="flex items-center space-x-1">
                    <span>Alert ID</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3.5">Title</th>
                <th className="py-3 px-3.5">Severity</th>
                <th className="py-3 px-3.5">Source IP</th>
                <th className="py-3 px-3.5">Category</th>
                <th className="py-3 px-3.5 cursor-pointer hover:text-white" onClick={() => { setSortField('timestamp'); setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc'); }}>
                  <div className="flex items-center space-x-1">
                    <span>Timestamp</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3.5">Analyst</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#111827]">
              {paginatedAlerts.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-slate-500 font-mono">
                    No alerts matching current filters.
                  </td>
                </tr>
              ) : (
                paginatedAlerts.map((alert) => (
                  <tr
                    key={alert.id}
                    onClick={() => setSelectedAlert(alert)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3.5 font-mono font-medium text-blue-400">{alert.id}</td>
                    <td className="py-3 px-3.5 font-medium text-slate-200 max-w-xs truncate">{alert.title}</td>
                    <td className="py-3 px-3.5">
                      <SeverityBadge severity={alert.severity} size="sm" />
                    </td>
                    <td className="py-3 px-3.5 font-mono text-slate-300">{alert.sourceIp}</td>
                    <td className="py-3 px-3.5 text-slate-300 font-medium">{alert.category}</td>
                    <td className="py-3 px-3.5 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      {alert.timestamp}
                    </td>
                    <td className="py-3 px-3.5 text-slate-300">{alert.assignedAnalyst}</td>
                    <td className="py-3 px-3.5">
                      <StatusBadge status={alert.status} />
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedAlert(alert);
                        }}
                        className="p-1 text-slate-400 hover:text-blue-400 transition-colors inline-flex items-center gap-1 text-[11px] font-mono font-medium"
                      >
                        <span>Details</span>
                        <ExternalLink className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Controls */}
        <div className="flex items-center justify-between mt-3 text-xs font-mono text-slate-400">
          <span>
            Showing {(currentPage - 1) * pageSize + 1} to{' '}
            {Math.min(currentPage * pageSize, filteredAlerts.length)} of {filteredAlerts.length} alerts
          </span>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded bg-slate-900 border border-slate-800 disabled:opacity-40 hover:bg-slate-800 text-slate-300"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span>
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded bg-slate-900 border border-slate-800 disabled:opacity-40 hover:bg-slate-800 text-slate-300"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Recent Activity Timeline */}
      <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-400" />
              <span>Recent Activity Timeline</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live telemetry feed across SOC incidents, evidence, and phishing triage.
            </p>
          </div>
          <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400 border border-slate-700">
            DEMO STREAM
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {MOCK_ACTIVITY_FEED.map((item, idx) => (
            <div
              key={item.id}
              className="p-3 rounded-lg bg-slate-900/90 border border-slate-800/80 flex flex-col justify-between space-y-2 hover:border-slate-700 transition-colors"
            >
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1">
                  <span className="text-blue-400 uppercase font-semibold">{item.type}</span>
                  <span>{item.timestamp}</span>
                </div>
                <h4 className="text-xs font-semibold text-slate-200 leading-snug">{item.title}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                  {item.description}
                </p>
              </div>
              {item.severity && (
                <div className="pt-1.5 border-t border-slate-800/60">
                  <SeverityBadge severity={item.severity} size="sm" />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Alert Detail Drawer */}
      <AlertDetailDrawer />
    </div>
  );
};

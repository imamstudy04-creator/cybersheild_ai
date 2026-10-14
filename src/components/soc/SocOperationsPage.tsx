import React, { useState, useMemo } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { SeverityBadge } from '../common/SeverityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { MOCK_DETECTION_RULES } from '../../data/mockData';
import { SecurityEvent, DetectionRule } from '../../types/cybersecurity';
import {
  Radio,
  Search,
  Filter,
  ShieldAlert,
  Server,
  Terminal,
  Activity,
  Sliders,
  CheckCircle,
  AlertTriangle,
  Flame,
  ArrowUpDown,
  X,
  User,
  Eye,
  Check,
} from 'lucide-react';

export const SocOperationsPage: React.FC = () => {
  const {
    securityEvents,
    alerts,
    updateAlertStatus,
    setSelectedAlert,
    setSelectedIncident,
    incidents,
    setActiveTab,
    addToast,
  } = useSecurity();

  // Search & Filters for Events
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState<SecurityEvent | null>(null);

  // Detection Rules state
  const [rules, setRules] = useState<DetectionRule[]>(MOCK_DETECTION_RULES);
  const [rulesModalOpen, setRulesModalOpen] = useState(false);
  const [selectedRule, setSelectedRule] = useState<DetectionRule | null>(null);

  // Toggle rule enabled
  const toggleRule = (ruleId: string) => {
    setRules((prev) =>
      prev.map((r) => {
        if (r.id === ruleId) {
          const updated = !r.enabled;
          addToast({
            type: updated ? 'success' : 'warning',
            title: `Detection Rule ${updated ? 'Enabled' : 'Disabled'}`,
            message: `${r.name} is now ${updated ? 'active' : 'inactive'}.`,
          });
          return { ...r, enabled: updated };
        }
        return r;
      })
    );
  };

  const filteredEvents = useMemo(() => {
    return securityEvents.filter((evt) => {
      const matchSearch =
        evt.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evt.sourceIp.includes(searchTerm) ||
        evt.destIp.includes(searchTerm) ||
        evt.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evt.hostAsset.toLowerCase().includes(searchTerm.toLowerCase()) ||
        evt.ruleTriggered.toLowerCase().includes(searchTerm.toLowerCase());
      const matchType = typeFilter === 'all' || evt.eventType === typeFilter;
      const matchSev = severityFilter === 'all' || evt.severity === severityFilter;
      return matchSearch && matchType && matchSev;
    });
  }, [securityEvents, searchTerm, typeFilter, severityFilter]);

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Radio className="w-5 h-5 text-blue-400 animate-pulse" />
            <span>SOC Operations & Security Monitoring</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time event analysis, detection rule configuration, and sensor telemetry ingestion.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <button
            onClick={() => setRulesModalOpen(true)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs font-mono text-slate-200 transition-colors"
          >
            <Sliders className="w-3.5 h-3.5 text-blue-400" />
            <span>Configure Detection Rules ({rules.filter((r) => r.enabled).length}/{rules.length})</span>
          </button>
        </div>
      </div>

      {/* SOC Ingestion KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Ingestion Velocity</span>
          <div className="text-2xl font-bold font-mono text-cyan-300 mt-1">4,820 EPS</div>
          <span className="text-xs text-slate-500 font-mono">Events per second peak</span>
        </div>
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Active Detection Rules</span>
          <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">
            {rules.filter((r) => r.enabled).length} Active
          </div>
          <span className="text-xs text-slate-500 font-mono">MITRE aligned logic</span>
        </div>
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Dropped / Filtered</span>
          <div className="text-2xl font-bold font-mono text-slate-300 mt-1">0.02%</div>
          <span className="text-xs text-slate-500 font-mono">Below 0.1% SLA baseline</span>
        </div>
        <div className="p-4 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Sensor Fleet Health</span>
          <div className="text-2xl font-bold font-mono text-blue-400 mt-1">100% OK</div>
          <span className="text-xs text-slate-500 font-mono">24 sensors connected</span>
        </div>
      </div>

      {/* Main Events Table & Controls */}
      <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <span>Security Event Stream</span>
              <span className="text-xs font-mono text-slate-400">({filteredEvents.length} events)</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Live normalized log records from host EDR, firewalls, DNS resolvers, and directory services.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search user, IP, rule..."
                className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-slate-700 font-mono w-48 sm:w-56"
              />
            </div>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono focus:outline-none"
            >
              <option value="all">All Event Types</option>
              <option value="Authentication">Authentication</option>
              <option value="Process">Process</option>
              <option value="File">File</option>
              <option value="Network">Network</option>
              <option value="DNS">DNS</option>
              <option value="Privilege">Privilege</option>
            </select>

            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono focus:outline-none"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>
        </div>

        {/* Events Table */}
        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1220] text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-3.5">Event ID</th>
                <th className="py-3 px-3.5">Timestamp</th>
                <th className="py-3 px-3.5">Type</th>
                <th className="py-3 px-3.5">Severity</th>
                <th className="py-3 px-3.5">Source & Dest IP</th>
                <th className="py-3 px-3.5">User & Asset</th>
                <th className="py-3 px-3.5">Rule Triggered</th>
                <th className="py-3 px-3.5">Action Taken</th>
                <th className="py-3 px-3.5 text-right">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#111827]">
              {filteredEvents.map((evt) => (
                <tr
                  key={evt.id}
                  onClick={() => setSelectedEvent(evt)}
                  className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-3.5 font-mono text-blue-400 font-medium">{evt.id}</td>
                  <td className="py-3 px-3.5 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                    {evt.timestamp}
                  </td>
                  <td className="py-3 px-3.5 font-mono text-slate-300">{evt.eventType}</td>
                  <td className="py-3 px-3.5">
                    <SeverityBadge severity={evt.severity} size="sm" />
                  </td>
                  <td className="py-3 px-3.5 font-mono text-xs">
                    <span className="text-slate-200">{evt.sourceIp}</span>
                    <span className="text-slate-500 mx-1">→</span>
                    <span className="text-slate-400">{evt.destIp}</span>
                  </td>
                  <td className="py-3 px-3.5 font-mono text-xs">
                    <span className="text-slate-200 block">{evt.userName}</span>
                    <span className="text-[11px] text-slate-400 block">{evt.hostAsset}</span>
                  </td>
                  <td className="py-3 px-3.5 font-mono text-cyan-300 font-medium max-w-xs truncate">
                    {evt.ruleTriggered}
                  </td>
                  <td className="py-3 px-3.5 font-mono">
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        evt.actionTaken === 'Blocked'
                          ? 'bg-red-950/60 text-red-300 border border-red-800/60'
                          : evt.actionTaken === 'Quarantined'
                          ? 'bg-amber-950/60 text-amber-300 border border-amber-800/60'
                          : evt.actionTaken === 'Alerted'
                          ? 'bg-purple-950/60 text-purple-300 border border-purple-800/60'
                          : 'bg-emerald-950/60 text-emerald-300 border border-emerald-800/60'
                      }`}
                    >
                      {evt.actionTaken}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedEvent(evt);
                      }}
                      className="p-1 text-slate-400 hover:text-blue-400 transition-colors inline-flex items-center gap-1 text-[11px] font-mono"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detection Rules Side Panel / Summary */}
      <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Sliders className="w-4 h-4 text-blue-400" />
              <span>Configured Detection Rules</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              SIEM and EDR behavioral signatures mapped to telemetry patterns.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">
            {rules.length} rules loaded
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {rules.map((rule) => (
            <div
              key={rule.id}
              className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="font-mono text-[11px] text-blue-400">{rule.id}</span>
                  <SeverityBadge severity={rule.severity} size="sm" />
                </div>
                <h4 className="text-xs font-bold text-slate-200 leading-snug">{rule.name}</h4>
                <p className="text-[11px] text-slate-400 mt-1 leading-relaxed line-clamp-2">
                  {rule.description}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-slate-800 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Triggers: <strong className="text-slate-200">{rule.triggersCount}</strong></span>
                <button
                  onClick={() => toggleRule(rule.id)}
                  className={`px-2 py-0.5 rounded text-[11px] border font-medium transition-colors ${
                    rule.enabled
                      ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800 hover:bg-emerald-900/60'
                      : 'bg-slate-800 text-slate-500 border-slate-700 hover:bg-slate-700'
                  }`}
                >
                  {rule.enabled ? 'Enabled' : 'Disabled'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Security Event Detail Drawer */}
      {selectedEvent && (
        <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
          <div className="w-full max-w-xl bg-[#0D1220] border-l border-slate-800 h-full flex flex-col shadow-2xl p-6 overflow-y-auto">
            <div className="flex items-start justify-between pb-4 border-b border-slate-800">
              <div>
                <span className="font-mono text-xs text-blue-400 font-semibold">{selectedEvent.id}</span>
                <h2 className="text-lg font-bold text-white mt-1">{selectedEvent.ruleTriggered}</h2>
                <div className="flex items-center space-x-2 mt-2">
                  <SeverityBadge severity={selectedEvent.severity} size="sm" />
                  <span className="text-xs font-mono text-slate-400">{selectedEvent.timestamp}</span>
                </div>
              </div>
              <button onClick={() => setSelectedEvent(null)} className="p-1.5 text-slate-400 hover:text-white rounded-lg">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                  <span className="text-slate-400 font-mono text-[11px]">Source IP & Port</span>
                  <p className="text-slate-100 font-mono font-bold mt-1">
                    {selectedEvent.sourceIp}:{selectedEvent.sourcePort || 'Any'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                  <span className="text-slate-400 font-mono text-[11px]">Destination IP & Port</span>
                  <p className="text-slate-100 font-mono font-bold mt-1">
                    {selectedEvent.destIp}:{selectedEvent.destPort || 'Any'}
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                  <span className="text-slate-400 font-mono text-[11px]">User Account</span>
                  <p className="text-slate-100 font-mono font-bold mt-1">{selectedEvent.userName}</p>
                </div>
                <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                  <span className="text-slate-400 font-mono text-[11px]">Host / Asset</span>
                  <p className="text-slate-100 font-mono font-bold mt-1">{selectedEvent.hostAsset}</p>
                </div>
              </div>

              <div>
                <h4 className="font-mono text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                  Raw Event Payload JSON
                </h4>
                <pre className="p-3.5 rounded-lg bg-black/70 border border-slate-800 font-mono text-cyan-300 text-xs overflow-x-auto">
                  {JSON.stringify(selectedEvent.rawPayload, null, 2)}
                </pre>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => {
                    setActiveTab('alerts');
                    setSelectedEvent(null);
                  }}
                  className="w-full py-2.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-medium text-xs transition-colors"
                >
                  Correlate with Active Alerts
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rules Config Modal */}
      {rulesModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="w-full max-w-2xl bg-[#111827] border border-slate-700 rounded-xl shadow-2xl p-6 flex flex-col max-h-[85vh]">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <h3 className="text-base font-bold text-white flex items-center gap-2">
                <Sliders className="w-4 h-4 text-blue-400" />
                <span>SOC Detection Engine Rules Manager</span>
              </h3>
              <button onClick={() => setRulesModalOpen(false)} className="p-1 text-slate-400 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="py-4 overflow-y-auto space-y-3 flex-1 text-xs">
              {rules.map((rule) => (
                <div key={rule.id} className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-slate-200">{rule.name}</span>
                    <button
                      onClick={() => toggleRule(rule.id)}
                      className={`px-2.5 py-1 rounded text-xs font-mono font-medium ${
                        rule.enabled ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {rule.enabled ? 'Active' : 'Disabled'}
                    </button>
                  </div>
                  <p className="text-slate-400 text-xs">{rule.description}</p>
                  <pre className="p-2 rounded bg-black/50 border border-slate-800 text-[10px] font-mono text-cyan-300 overflow-x-auto">
                    {rule.queryLogic}
                  </pre>
                </div>
              ))}
            </div>

            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setRulesModalOpen(false)}
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

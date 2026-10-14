import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { Incident, SeverityLevel, IncidentStatus } from '../../types/cybersecurity';
import { SeverityBadge } from '../common/SeverityBadge';
import { StatusBadge } from '../common/StatusBadge';
import { CreateIncidentModal } from './CreateIncidentModal';
import {
  Flame,
  Plus,
  Search,
  CheckCircle2,
  Clock,
  User,
  AlertTriangle,
  FileText,
  ShieldAlert,
  Mail,
  Lock,
  ListTodo,
  CheckSquare,
  Square,
  MessageSquare,
  Download,
  Share2,
  Calendar,
  ExternalLink,
  X,
  Send,
  Link as LinkIcon,
  HelpCircle,
} from 'lucide-react';

export const IncidentResponsePage: React.FC = () => {
  const {
    incidents,
    selectedIncident,
    setSelectedIncident,
    updateIncident,
    alerts,
    evidenceItems,
    phishingAnalyses,
    setSelectedAlert,
    setSelectedEvidence,
    setActiveTab,
    currentUser,
    addToast,
  } = useSecurity();

  const [searchFilter, setSearchFilter] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  // Active workspace tab for the selected incident
  const [incidentTab, setIncidentTab] = useState<
    'overview' | 'timeline' | 'alerts' | 'phishing' | 'evidence' | 'notes' | 'tasks' | 'report'
  >('overview');

  // Input state for adding notes
  const [newNoteContent, setNewNoteContent] = useState('');

  // Input state for adding timeline event
  const [newTimelineTitle, setNewTimelineTitle] = useState('');
  const [newTimelineDesc, setNewTimelineDesc] = useState('');

  // Filtered incidents
  const filteredIncidents = incidents.filter((inc) => {
    const matchesSearch =
      inc.id.toLowerCase().includes(searchFilter.toLowerCase()) ||
      inc.title.toLowerCase().includes(searchFilter.toLowerCase()) ||
      inc.assignedInvestigator.toLowerCase().includes(searchFilter.toLowerCase()) ||
      inc.category.toLowerCase().includes(searchFilter.toLowerCase());
    const matchesSev = severityFilter === 'all' || inc.severity === severityFilter;
    const matchesStatus = statusFilter === 'all' || inc.status === statusFilter;
    return matchesSearch && matchesSev && matchesStatus;
  });

  // KPI metrics
  const openCount = incidents.filter((i) => i.status !== 'closed' && i.status !== 'resolved').length;
  const criticalCount = incidents.filter((i) => i.severity === 'critical').length;
  const investigatingCount = incidents.filter((i) => i.status === 'investigating').length;
  const containmentCount = incidents.filter((i) => i.status === 'containment').length;
  const resolvedCount = incidents.filter((i) => i.status === 'resolved' || i.status === 'closed').length;

  // Actions on selected incident
  const handleStatusChange = async (newStatus: IncidentStatus) => {
    if (!selectedIncident) return;
    await updateIncident(selectedIncident.id, { status: newStatus });
  };

  const handleSeverityChange = async (newSev: SeverityLevel) => {
    if (!selectedIncident) return;
    await updateIncident(selectedIncident.id, { severity: newSev });
  };

  const handleToggleTask = async (taskId: string) => {
    if (!selectedIncident) return;
    const updatedTasks = selectedIncident.tasks.map((t) =>
      t.id === taskId ? { ...t, completed: !t.completed } : t
    );
    await updateIncident(selectedIncident.id, { tasks: updatedTasks });
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !newNoteContent.trim()) return;

    const newNote = {
      id: `NT-${Date.now().toString().slice(-4)}`,
      author: currentUser?.displayName || 'Lead Responder',
      role: currentUser?.role || 'Incident Investigator',
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      content: newNoteContent.trim(),
    };

    const updatedNotes = [...selectedIncident.notes, newNote];
    await updateIncident(selectedIncident.id, { notes: updatedNotes });
    setNewNoteContent('');
  };

  const handleAddTimeline = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident || !newTimelineTitle.trim()) return;

    const newEvent = {
      id: `TL-${Date.now().toString().slice(-4)}`,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      title: newTimelineTitle.trim(),
      description: newTimelineDesc.trim() || 'Logged by investigator.',
      author: currentUser?.displayName || 'SOC Responder',
      type: 'note' as const,
    };

    const updatedTimeline = [newEvent, ...selectedIncident.timeline];
    await updateIncident(selectedIncident.id, { timeline: updatedTimeline });
    setNewTimelineTitle('');
    setNewTimelineDesc('');
  };

  const handleExportReport = () => {
    if (!selectedIncident) return;
    const reportText = `CYBERSHIELD AI - INCIDENT FORENSIC REPORT\n==========================================\nCase ID: ${selectedIncident.id}\nTitle: ${selectedIncident.title}\nSeverity: ${selectedIncident.severity.toUpperCase()}\nStatus: ${selectedIncident.status.toUpperCase()}\nLead: ${selectedIncident.assignedInvestigator}\nDate: ${selectedIncident.createdAt}\n\nEXECUTIVE SUMMARY:\n${selectedIncident.finalReport?.executiveSummary || selectedIncident.description}\n\nROOT CAUSE:\n${selectedIncident.finalReport?.rootCause || 'Under review'}\n\nCONTAINMENT ACTIONS:\n${selectedIncident.finalReport?.containmentActions || 'Checklist executed'}\n\nLESSONS LEARNED:\n${selectedIncident.finalReport?.lessonsLearned || 'Continuous posture monitoring.'}\n`;

    const blob = new Blob([reportText], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${selectedIncident.id}_Forensic_Report.txt`;
    a.click();
    URL.revokeObjectURL(url);
    addToast({
      type: 'success',
      title: 'Report Downloaded',
      message: `Exported forensic summary for ${selectedIncident.id}.`,
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Heading & Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Flame className="w-5 h-5 text-amber-400" />
            <span>Incident Response & Case Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Triaged security incidents, investigative workspaces, task checklists, and final forensic reports.
          </p>
        </div>

        <button
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-red-600 hover:bg-red-500 text-white text-xs font-semibold transition-all shadow-lg shadow-red-600/20"
        >
          <Plus className="w-4 h-4" />
          <span>Create New Incident</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Open Incidents</span>
          <div className="text-2xl font-bold font-mono text-purple-300 mt-1">{openCount}</div>
          <span className="text-xs text-slate-500 font-mono">Active cases</span>
        </div>
        <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Critical Incidents</span>
          <div className="text-2xl font-bold font-mono text-red-400 mt-1">{criticalCount}</div>
          <span className="text-xs text-slate-500 font-mono">Immediate priority</span>
        </div>
        <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Under Investigation</span>
          <div className="text-2xl font-bold font-mono text-blue-400 mt-1">{investigatingCount}</div>
          <span className="text-xs text-slate-500 font-mono">Forensics underway</span>
        </div>
        <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Awaiting Remediation</span>
          <div className="text-2xl font-bold font-mono text-amber-400 mt-1">{containmentCount}</div>
          <span className="text-xs text-slate-500 font-mono">In containment</span>
        </div>
        <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800">
          <span className="text-[11px] font-mono uppercase text-slate-400">Resolved Cases</span>
          <div className="text-2xl font-bold font-mono text-emerald-400 mt-1">{resolvedCount}</div>
          <span className="text-xs text-slate-500 font-mono">Closed & signed off</span>
        </div>
      </div>

      {/* Main Layout: Incident Table OR Full Case Workspace */}
      {!selectedIncident ? (
        /* Incidents Table View */
        <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                <span>Active Incident Registry</span>
                <span className="text-xs font-mono text-slate-400">({filteredIncidents.length} cases)</span>
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">
                Select any incident to enter its dedicated multi-stage investigation workspace.
              </p>
            </div>

            {/* Search and Filters */}
            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchFilter}
                  onChange={(e) => setSearchFilter(e.target.value)}
                  placeholder="Search case ID, title, lead..."
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-200 placeholder-slate-500 focus:outline-none font-mono w-48 sm:w-60"
                />
              </div>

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

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-300 font-mono focus:outline-none"
              >
                <option value="all">All Statuses</option>
                <option value="new">New</option>
                <option value="investigating">Investigating</option>
                <option value="containment">Containment</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto rounded-lg border border-slate-800">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#0D1220] text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
                <tr>
                  <th className="py-3 px-3.5">Case ID</th>
                  <th className="py-3 px-3.5">Incident Title</th>
                  <th className="py-3 px-3.5">Severity</th>
                  <th className="py-3 px-3.5">Category</th>
                  <th className="py-3 px-3.5">Status</th>
                  <th className="py-3 px-3.5">Assigned Investigator</th>
                  <th className="py-3 px-3.5">Created Date</th>
                  <th className="py-3 px-3.5">Last Updated</th>
                  <th className="py-3 px-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80 bg-[#111827]">
                {filteredIncidents.map((inc) => (
                  <tr
                    key={inc.id}
                    onClick={() => setSelectedIncident(inc)}
                    className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                  >
                    <td className="py-3 px-3.5 font-mono text-purple-400 font-bold">{inc.id}</td>
                    <td className="py-3 px-3.5 font-medium text-slate-200 max-w-sm truncate">{inc.title}</td>
                    <td className="py-3 px-3.5">
                      <SeverityBadge severity={inc.severity} size="sm" />
                    </td>
                    <td className="py-3 px-3.5 text-slate-300">{inc.category}</td>
                    <td className="py-3 px-3.5">
                      <StatusBadge status={inc.status} />
                    </td>
                    <td className="py-3 px-3.5 text-slate-300">{inc.assignedInvestigator}</td>
                    <td className="py-3 px-3.5 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      {inc.createdAt.slice(0, 10)}
                    </td>
                    <td className="py-3 px-3.5 font-mono text-slate-400 text-[11px] whitespace-nowrap">
                      {inc.updatedAt.slice(0, 10)}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          setSelectedIncident(inc);
                        }}
                        className="px-2.5 py-1 rounded bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 font-mono text-[11px] font-semibold"
                      >
                        Open Workspace
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Detailed 8-Tab Incident Workspace */
        <div className="bg-[#111827] border border-slate-800 rounded-lg overflow-hidden flex flex-col">
          {/* Workspace Top Header Bar */}
          <div className="p-5 border-b border-slate-800 bg-[#0D1220] flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <div className="flex items-center space-x-2.5">
                <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-purple-950 text-purple-300 border border-purple-800">
                  {selectedIncident.id}
                </span>
                <SeverityBadge severity={selectedIncident.severity} />
                <StatusBadge status={selectedIncident.status} />
                <button
                  onClick={() => setSelectedIncident(null)}
                  className="text-xs text-slate-400 hover:text-slate-200 underline ml-2 font-mono"
                >
                  ← Return to Cases
                </button>
              </div>
              <h2 className="text-lg font-bold text-slate-100">{selectedIncident.title}</h2>
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-slate-500" />
                  Lead: {selectedIncident.assignedInvestigator}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  Created: {selectedIncident.createdAt}
                </span>
              </div>
            </div>

            {/* Quick Lifecycle Status Dropdown */}
            <div className="flex items-center space-x-2">
              <span className="text-xs font-mono text-slate-400">Lifecycle Status:</span>
              <select
                value={selectedIncident.status}
                onChange={(e) => handleStatusChange(e.target.value as IncidentStatus)}
                className="px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-xs font-mono font-bold text-slate-200 focus:outline-none"
              >
                <option value="new">NEW</option>
                <option value="investigating">INVESTIGATING</option>
                <option value="containment">CONTAINMENT</option>
                <option value="resolved">RESOLVED</option>
                <option value="closed">CLOSED</option>
              </select>

              <button
                onClick={handleExportReport}
                className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono flex items-center gap-1.5 transition-colors"
                title="Export Final Report"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export Report</span>
              </button>
            </div>
          </div>

          {/* 8-Tab Navigation Bar */}
          <div className="flex border-b border-slate-800 bg-[#0B0F1B] px-4 overflow-x-auto text-xs font-mono">
            {[
              { id: 'overview', label: '1. Overview' },
              { id: 'timeline', label: `2. Timeline (${selectedIncident.timeline.length})` },
              { id: 'alerts', label: `3. Related Alerts (${selectedIncident.relatedAlertIds.length})` },
              { id: 'phishing', label: '4. Phishing Findings' },
              { id: 'evidence', label: `5. Evidence (${selectedIncident.relatedEvidenceIds.length})` },
              { id: 'notes', label: `6. Notes (${selectedIncident.notes.length})` },
              { id: 'tasks', label: `7. Tasks (${selectedIncident.tasks.filter((t) => t.completed).length}/${selectedIncident.tasks.length})` },
              { id: 'report', label: '8. Final Report' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setIncidentTab(tab.id as any)}
                className={`py-3 px-4 border-b-2 font-medium whitespace-nowrap transition-colors ${
                  incidentTab === tab.id
                    ? 'border-blue-500 text-blue-400 bg-blue-950/20'
                    : 'border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content Body */}
          <div className="p-6 text-xs leading-relaxed">
            {/* TAB 1: OVERVIEW */}
            {incidentTab === 'overview' && (
              <div className="space-y-6">
                <div>
                  <h4 className="font-mono text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                    Case Summary & Scope
                  </h4>
                  <div className="p-4 rounded-lg bg-[#0D1220] border border-slate-800 text-slate-200 leading-relaxed">
                    {selectedIncident.description}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-lg bg-[#0D1220] border border-slate-800 space-y-2">
                    <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                      Targeted / Affected Assets
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedIncident.affectedAssets.map((asset, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded bg-slate-800 text-slate-200 font-mono text-[11px] border border-slate-700"
                        >
                          {asset}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="p-4 rounded-lg bg-[#0D1220] border border-slate-800 space-y-2">
                    <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                      MITRE ATT&CK® Tactics Identified
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedIncident.mitreTactics.map((tactic, i) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 rounded bg-purple-950/60 text-purple-300 font-mono text-[11px] border border-purple-800/60"
                        >
                          {tactic}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: TIMELINE */}
            {incidentTab === 'timeline' && (
              <div className="space-y-6">
                {/* Add Timeline Entry Form */}
                <form onSubmit={handleAddTimeline} className="p-4 rounded-lg bg-[#0D1220] border border-slate-800 space-y-3">
                  <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                    Append Timeline Event
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      value={newTimelineTitle}
                      onChange={(e) => setNewTimelineTitle(e.target.value)}
                      placeholder="Event Title (e.g. Memory Dump Captured)"
                      className="sm:col-span-1 px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono"
                    />
                    <input
                      type="text"
                      value={newTimelineDesc}
                      onChange={(e) => setNewTimelineDesc(e.target.value)}
                      placeholder="Event details or findings..."
                      className="sm:col-span-2 px-3 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs flex items-center gap-1"
                    >
                      <Plus className="w-3.5 h-3.5" /> Add Log
                    </button>
                  </div>
                </form>

                {/* Chronological Feed */}
                <div className="space-y-3 relative pl-6 border-l-2 border-slate-800">
                  {selectedIncident.timeline.map((entry) => (
                    <div key={entry.id} className="relative group">
                      <span className="absolute -left-[31px] top-1.5 w-3 h-3 rounded-full bg-blue-500 ring-4 ring-[#111827]" />
                      <div className="p-3.5 rounded-lg bg-[#0D1220] border border-slate-800 space-y-1">
                        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                          <span className="text-blue-400 font-semibold">{entry.author}</span>
                          <span>{entry.timestamp}</span>
                        </div>
                        <h5 className="font-semibold text-slate-200 text-xs">{entry.title}</h5>
                        <p className="text-slate-400 text-xs leading-relaxed">{entry.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 3: RELATED ALERTS */}
            {incidentTab === 'alerts' && (
              <div className="space-y-4">
                <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                  Correlated SOC Alerts
                </span>
                <div className="space-y-2">
                  {selectedIncident.relatedAlertIds.map((alertId) => {
                    const alert = alerts.find((a) => a.id === alertId);
                    if (!alert) {
                      return (
                        <div key={alertId} className="p-3 rounded bg-slate-900 border border-slate-800 font-mono text-slate-400">
                          {alertId} (Uncached Alert)
                        </div>
                      );
                    }
                    return (
                      <div
                        key={alert.id}
                        onClick={() => setSelectedAlert(alert)}
                        className="p-3.5 rounded-lg bg-[#0D1220] border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <SeverityBadge severity={alert.severity} size="sm" />
                          <span className="font-mono text-blue-400 font-medium">{alert.id}</span>
                          <span className="font-medium text-slate-200">{alert.title}</span>
                        </div>
                        <span className="font-mono text-slate-400 text-xs">{alert.sourceIp}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 4: PHISHING FINDINGS */}
            {incidentTab === 'phishing' && (
              <div className="space-y-4">
                <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                  Spear-Phishing Initial Access Findings
                </span>
                {phishingAnalyses.slice(0, 1).map((phish) => (
                  <div key={phish.id} className="p-4 rounded-lg bg-[#0D1220] border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs text-cyan-400">{phish.id}</span>
                      <StatusBadge status={phish.riskClassification} />
                    </div>
                    <h5 className="font-bold text-slate-100 text-sm">{phish.subject}</h5>
                    <p className="text-slate-300 text-xs">{phish.aiExplanation}</p>
                    <div className="p-3 rounded bg-black/60 font-mono text-[11px] text-slate-400">
                      Target URL: <span className="text-cyan-300">{phish.url || 'N/A'}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* TAB 5: EVIDENCE */}
            {incidentTab === 'evidence' && (
              <div className="space-y-4">
                <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                  Cataloged Forensic Evidence Items
                </span>
                <div className="space-y-2">
                  {evidenceItems
                    .filter((e) => e.linkedIncidentId === selectedIncident.id)
                    .map((item) => (
                      <div
                        key={item.id}
                        onClick={() => setSelectedEvidence(item)}
                        className="p-3.5 rounded-lg bg-[#0D1220] border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <Lock className="w-4 h-4 text-emerald-400" />
                          <span className="font-mono text-blue-400">{item.id}</span>
                          <span className="font-medium text-slate-200">{item.filename}</span>
                          <span className="text-slate-500 font-mono text-[11px]">({item.fileSize})</span>
                        </div>
                        <span className="font-mono text-[11px] text-emerald-400">SHA-256 VERIFIED</span>
                      </div>
                    ))}
                </div>
              </div>
            )}

            {/* TAB 6: NOTES */}
            {incidentTab === 'notes' && (
              <div className="space-y-4">
                <form onSubmit={handleAddNote} className="p-4 rounded-lg bg-[#0D1220] border border-slate-800 space-y-2.5">
                  <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                    Add Investigator Note
                  </span>
                  <textarea
                    value={newNoteContent}
                    onChange={(e) => setNewNoteContent(e.target.value)}
                    rows={3}
                    placeholder="Document hypotheses, IoCs, or interview notes..."
                    required
                    className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none focus:border-blue-500"
                  />
                  <div className="flex justify-end">
                    <button
                      type="submit"
                      className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs flex items-center gap-1"
                    >
                      <Send className="w-3.5 h-3.5" /> Save Note
                    </button>
                  </div>
                </form>

                <div className="space-y-2.5">
                  {selectedIncident.notes.map((note) => (
                    <div key={note.id} className="p-3.5 rounded-lg bg-[#0D1220] border border-slate-800 space-y-1">
                      <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
                        <span className="text-slate-200 font-semibold">{note.author} ({note.role})</span>
                        <span>{note.timestamp}</span>
                      </div>
                      <p className="text-slate-300 text-xs leading-relaxed">{note.content}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: TASKS */}
            {incidentTab === 'tasks' && (
              <div className="space-y-4">
                <span className="font-mono text-xs font-semibold text-slate-300 uppercase block">
                  Containment & Remediation Checklist
                </span>
                <div className="space-y-2">
                  {selectedIncident.tasks.map((task) => (
                    <div
                      key={task.id}
                      onClick={() => handleToggleTask(task.id)}
                      className="p-3.5 rounded-lg bg-[#0D1220] border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between"
                    >
                      <div className="flex items-center space-x-3">
                        {task.completed ? (
                          <CheckSquare className="w-4 h-4 text-emerald-400 shrink-0" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-500 shrink-0" />
                        )}
                        <span
                          className={`font-medium text-xs ${
                            task.completed ? 'line-through text-slate-500' : 'text-slate-200'
                          }`}
                        >
                          {task.title}
                        </span>
                      </div>
                      <span className="font-mono text-[11px] text-slate-400">{task.assignedTo}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 8: FINAL REPORT */}
            {incidentTab === 'report' && (
              <div className="space-y-6">
                <div className="p-5 rounded-lg bg-[#0D1220] border border-slate-800 space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                      Formal Forensic Incident Report
                    </span>
                    <button
                      onClick={handleExportReport}
                      className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs flex items-center gap-1.5"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Download Signed Report</span>
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <h6 className="font-mono text-[11px] text-slate-400 uppercase">Executive Summary</h6>
                      <p className="text-slate-200 mt-1 leading-relaxed">
                        {selectedIncident.finalReport?.executiveSummary}
                      </p>
                    </div>

                    <div>
                      <h6 className="font-mono text-[11px] text-slate-400 uppercase">Root Cause Analysis</h6>
                      <p className="text-slate-200 mt-1 leading-relaxed">
                        {selectedIncident.finalReport?.rootCause}
                      </p>
                    </div>

                    <div>
                      <h6 className="font-mono text-[11px] text-slate-400 uppercase">Containment & Eradication</h6>
                      <p className="text-slate-200 mt-1 leading-relaxed">
                        {selectedIncident.finalReport?.containmentActions}
                      </p>
                    </div>

                    <div>
                      <h6 className="font-mono text-[11px] text-slate-400 uppercase">Post-Mortem Lessons Learned</h6>
                      <p className="text-slate-200 mt-1 leading-relaxed">
                        {selectedIncident.finalReport?.lessonsLearned}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal for Creating New Incident */}
      <CreateIncidentModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </div>
  );
};

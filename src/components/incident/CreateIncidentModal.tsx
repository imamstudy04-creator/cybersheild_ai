import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { Incident, SeverityLevel, IncidentStatus } from '../../types/cybersecurity';
import { X, Flame, Plus } from 'lucide-react';

interface CreateIncidentModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CreateIncidentModal: React.FC<CreateIncidentModalProps> = ({ isOpen, onClose }) => {
  const { createIncident, alerts, currentUser } = useSecurity();

  const [title, setTitle] = useState('');
  const [severity, setSeverity] = useState<SeverityLevel>('high');
  const [category, setCategory] = useState('Malware / Intrusion');
  const [assignedInvestigator, setAssignedInvestigator] = useState(
    currentUser?.displayName || 'Lead Incident Responder'
  );
  const [description, setDescription] = useState('');
  const [affectedAssets, setAffectedAssets] = useState('FIN-WKS-042, HR-WKS-014');
  const [selectedAlertId, setSelectedAlertId] = useState('');

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const newCaseId = `INC-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`;

    const newIncident: Incident = {
      id: newCaseId,
      title,
      severity,
      category,
      status: 'new',
      assignedInvestigator,
      description,
      affectedAssets: affectedAssets.split(',').map((a) => a.trim()).filter(Boolean),
      createdAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      updatedAt: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      mitreTactics: ['Initial Access', 'Execution'],
      relatedAlertIds: selectedAlertId ? [selectedAlertId] : [],
      relatedEvidenceIds: [],
      relatedPhishingIds: [],
      tasks: [
        { id: 'TSK-1', title: 'Verify host network isolation state', completed: false, assignedTo: assignedInvestigator },
        { id: 'TSK-2', title: 'Collect live volatile RAM dump', completed: false, assignedTo: assignedInvestigator },
        { id: 'TSK-3', title: 'Perform lateral movement audit across Domain Controllers', completed: false, assignedTo: assignedInvestigator }
      ],
      timeline: [
        {
          id: 'TL-1',
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
          title: 'Case Initialized',
          description: `Incident opened under ${severity.toUpperCase()} severity by ${currentUser?.displayName || 'SOC Analyst'}.`,
          author: currentUser?.displayName || 'SOC Analyst',
          type: 'status_change',
        },
      ],
      notes: [
        {
          id: 'NT-1',
          author: currentUser?.displayName || 'SOC Analyst',
          role: 'Lead Responder',
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
          content: 'Incident case generated from SOC dashboard intake.',
        },
      ],
      finalReport: {
        executiveSummary: `Investigation initiated regarding ${title}. Active containment ongoing.`,
        rootCause: 'Under active forensic analysis.',
        containmentActions: 'Pending completion of remediation checklist.',
        lessonsLearned: 'Pending post-incident review.',
        completedAt: 'In Progress',
        leadInvestigator: assignedInvestigator,
      },
    };

    await createIncident(newIncident);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#111827] border border-slate-700 rounded-xl shadow-2xl p-6 flex flex-col max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 rounded-lg bg-red-950/60 border border-red-800 text-red-400">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Create Security Incident Case</h2>
              <p className="text-xs text-slate-400">Declare a new incident investigation workspace</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-white rounded-lg">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="py-4 space-y-4 text-xs">
          <div>
            <label className="block text-slate-300 font-mono mb-1">Incident Title *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Domain Controller Pass-the-Hash Lateral Movement"
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-mono mb-1">Severity *</label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value as SeverityLevel)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none"
              >
                <option value="critical">Critical</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-mono mb-1">Category</label>
              <input
                type="text"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                placeholder="e.g. Ransomware, APT, Phishing"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-300 font-mono mb-1">Assigned Investigator</label>
              <input
                type="text"
                value={assignedInvestigator}
                onChange={(e) => setAssignedInvestigator(e.target.value)}
                placeholder="Analyst Name"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-mono mb-1">Link Initial SOC Alert</label>
              <select
                value={selectedAlertId}
                onChange={(e) => setSelectedAlertId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none"
              >
                <option value="">None (Standalone)</option>
                {alerts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.title.slice(0, 32)}...
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-300 font-mono mb-1">Affected Assets (comma-separated)</label>
            <input
              type="text"
              value={affectedAssets}
              onChange={(e) => setAffectedAssets(e.target.value)}
              placeholder="e.g. DC-01, FIN-WKS-042, Exchange Tenant"
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-mono mb-1">Case Description & Scope *</label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="Detail the threat scenario, scope of compromise, observed IOCs, and initial triage conclusions..."
              required
              className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 font-mono focus:outline-none focus:border-red-500"
            />
          </div>

          <div className="pt-3 border-t border-slate-800 flex justify-end space-x-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-mono text-xs"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-500 text-white font-medium text-xs flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Initialize Incident</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

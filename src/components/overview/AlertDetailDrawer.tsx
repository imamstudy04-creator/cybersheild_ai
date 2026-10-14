import React from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { SeverityBadge } from '../common/SeverityBadge';
import { StatusBadge } from '../common/StatusBadge';
import {
  X,
  ShieldAlert,
  Server,
  User,
  Clock,
  ArrowRight,
  ExternalLink,
  CheckCircle,
  FileText,
  Terminal,
  Activity,
  Flame,
} from 'lucide-react';

export const AlertDetailDrawer: React.FC = () => {
  const {
    selectedAlert,
    setSelectedAlert,
    updateAlertStatus,
    setSelectedIncident,
    incidents,
    setActiveTab,
  } = useSecurity();

  if (!selectedAlert) return null;

  const linkedIncident = selectedAlert.linkedIncidentId
    ? incidents.find((i) => i.id === selectedAlert.linkedIncidentId)
    : null;

  const handleLinkToIncident = () => {
    if (linkedIncident) {
      setSelectedIncident(linkedIncident);
      setActiveTab('incident');
      setSelectedAlert(null);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/60 backdrop-blur-xs flex justify-end animate-in fade-in duration-200">
      <div className="w-full max-w-2xl bg-[#0D1220] border-l border-slate-800 h-full flex flex-col shadow-2xl overflow-y-auto">
        {/* Drawer Header */}
        <div className="p-6 border-b border-slate-800 bg-[#111827] sticky top-0 z-10 flex items-start justify-between">
          <div className="space-y-1.5 flex-1 pr-4">
            <div className="flex items-center space-x-2.5">
              <span className="text-xs font-mono font-semibold text-blue-400 bg-blue-950/60 px-2 py-0.5 rounded border border-blue-900/60">
                {selectedAlert.id}
              </span>
              <SeverityBadge severity={selectedAlert.severity} />
              <StatusBadge status={selectedAlert.status} />
            </div>
            <h2 className="text-lg font-bold text-slate-100 leading-snug">
              {selectedAlert.title}
            </h2>
            <div className="flex items-center space-x-4 text-xs font-mono text-slate-400">
              <span className="flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-slate-500" />
                {selectedAlert.timestamp}
              </span>
              <span className="flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-slate-500" />
                {selectedAlert.assignedAnalyst}
              </span>
            </div>
          </div>

          <button
            onClick={() => setSelectedAlert(null)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Body Content */}
        <div className="p-6 space-y-6 flex-1 text-xs">
          {/* Quick Action Buttons */}
          <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-mono text-slate-400 mr-2 uppercase tracking-wider">
              Analyst Actions:
            </span>
            <button
              onClick={() => updateAlertStatus(selectedAlert.id, 'acknowledged')}
              disabled={selectedAlert.status === 'acknowledged'}
              className="px-3 py-1.5 rounded bg-blue-600/20 text-blue-300 hover:bg-blue-600/30 border border-blue-500/30 font-medium transition-colors disabled:opacity-40"
            >
              Acknowledge
            </button>
            <button
              onClick={() => updateAlertStatus(selectedAlert.id, 'investigating')}
              disabled={selectedAlert.status === 'investigating'}
              className="px-3 py-1.5 rounded bg-purple-600/20 text-purple-300 hover:bg-purple-600/30 border border-purple-500/30 font-medium transition-colors disabled:opacity-40"
            >
              Mark Investigating
            </button>
            <button
              onClick={() => updateAlertStatus(selectedAlert.id, 'resolved')}
              disabled={selectedAlert.status === 'resolved'}
              className="px-3 py-1.5 rounded bg-emerald-600/20 text-emerald-300 hover:bg-emerald-600/30 border border-emerald-500/30 font-medium transition-colors disabled:opacity-40"
            >
              Resolve Alert
            </button>
          </div>

          {/* Description */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
              Detection Description
            </h3>
            <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800 text-slate-200 leading-relaxed">
              {selectedAlert.description}
            </div>
          </div>

          {/* Asset & Network Indicators */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
              Network & Asset Context
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                <span className="text-[11px] text-slate-400 font-mono block">Source IP</span>
                <span className="text-sm font-mono font-bold text-slate-100">{selectedAlert.sourceIp}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                <span className="text-[11px] text-slate-400 font-mono block">Destination IP</span>
                <span className="text-sm font-mono font-bold text-slate-100">{selectedAlert.destIp}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                <span className="text-[11px] text-slate-400 font-mono block">Affected Asset</span>
                <span className="text-xs font-mono font-bold text-slate-200">{selectedAlert.affectedAsset}</span>
              </div>
              <div className="p-3 rounded-lg bg-[#111827] border border-slate-800">
                <span className="text-[11px] text-slate-400 font-mono block">Detection Rule</span>
                <span className="text-xs font-mono font-semibold text-cyan-300 truncate block">
                  {selectedAlert.detectionRule}
                </span>
              </div>
            </div>
          </div>

          {/* MITRE ATT&CK Mapping */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
              MITRE ATT&CK® Framework
            </h3>
            <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-purple-300 block">
                  {selectedAlert.mitreTactic}
                </span>
                <span className="text-[11px] font-mono text-slate-400">
                  {selectedAlert.mitreTechniqueId}
                </span>
              </div>
              <span className="px-2 py-1 rounded bg-purple-950/80 border border-purple-800 text-[11px] font-mono text-purple-300">
                {selectedAlert.confidenceScore}% Confidence
              </span>
            </div>
          </div>

          {/* Recommended Investigation Steps */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
              Recommended Investigation Steps
            </h3>
            <div className="p-3.5 rounded-lg bg-[#111827] border border-slate-800 space-y-2.5">
              {selectedAlert.recommendedSteps.map((step, idx) => (
                <div key={idx} className="flex items-start space-x-2.5 text-slate-300">
                  <span className="w-5 h-5 rounded-full bg-blue-950 text-blue-400 border border-blue-800 flex items-center justify-center text-[10px] font-mono font-bold shrink-0 mt-0.5">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Linked Incident Case */}
          {selectedAlert.linkedIncidentId && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono">
                Linked Incident Case
              </h3>
              <div
                onClick={handleLinkToIncident}
                className="p-3.5 rounded-lg bg-amber-950/20 border border-amber-800/60 hover:bg-amber-900/30 cursor-pointer transition-all flex items-center justify-between group"
              >
                <div className="flex items-center space-x-3">
                  <Flame className="w-5 h-5 text-amber-400" />
                  <div>
                    <span className="font-mono text-xs font-bold text-amber-300">
                      {selectedAlert.linkedIncidentId}
                    </span>
                    <p className="text-xs text-slate-200 font-medium">
                      {linkedIncident?.title || 'Open Investigation Case'}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-amber-400 group-hover:translate-x-1 transition-transform" />
              </div>
            </div>
          )}

          {/* Raw Telemetry JSON */}
          {selectedAlert.rawTelemetry && (
            <div className="space-y-2">
              <h3 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-slate-400" /> Raw Sensor Telemetry
              </h3>
              <pre className="p-3.5 rounded-lg bg-black/60 border border-slate-800 text-[11px] font-mono text-cyan-300 overflow-x-auto max-h-48">
                {JSON.stringify(selectedAlert.rawTelemetry, null, 2)}
              </pre>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

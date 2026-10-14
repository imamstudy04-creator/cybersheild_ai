import React, { useState } from 'react';
import { useSecurity, NavTab } from '../../context/SecurityContext';
import { Search, X, ShieldAlert, Flame, FileSearch, ArrowRight, Mail } from 'lucide-react';
import { SeverityBadge } from '../common/SeverityBadge';

export const GlobalSearchModal: React.FC = () => {
  const {
    isSearchModalOpen,
    setIsSearchModalOpen,
    alerts,
    incidents,
    evidenceItems,
    phishingAnalyses,
    setSelectedAlert,
    setSelectedIncident,
    setSelectedEvidence,
    setActiveTab,
  } = useSecurity();

  const [term, setTerm] = useState('');

  if (!isSearchModalOpen) return null;

  const lower = term.toLowerCase().trim();

  const matchedAlerts = lower
    ? alerts.filter(
        (a) =>
          a.id.toLowerCase().includes(lower) ||
          a.title.toLowerCase().includes(lower) ||
          a.sourceIp.includes(lower) ||
          a.category.toLowerCase().includes(lower)
      )
    : [];

  const matchedIncidents = lower
    ? incidents.filter(
        (i) =>
          i.id.toLowerCase().includes(lower) ||
          i.title.toLowerCase().includes(lower) ||
          i.category.toLowerCase().includes(lower) ||
          i.affectedAssets.some((asset) => asset.toLowerCase().includes(lower))
      )
    : [];

  const matchedEvidence = lower
    ? evidenceItems.filter(
        (e) =>
          e.id.toLowerCase().includes(lower) ||
          e.filename.toLowerCase().includes(lower) ||
          e.sha256Hash.toLowerCase().includes(lower)
      )
    : [];

  const matchedPhishing = lower
    ? phishingAnalyses.filter(
        (p) =>
          p.id.toLowerCase().includes(lower) ||
          p.sender.toLowerCase().includes(lower) ||
          p.subject.toLowerCase().includes(lower)
      )
    : [];

  const handleSelectAlert = (a: any) => {
    setSelectedAlert(a);
    setActiveTab('alerts');
    setIsSearchModalOpen(false);
  };

  const handleSelectIncident = (i: any) => {
    setSelectedIncident(i);
    setActiveTab('incident');
    setIsSearchModalOpen(false);
  };

  const handleSelectEvidence = (e: any) => {
    setSelectedEvidence(e);
    setActiveTab('evidence');
    setIsSearchModalOpen(false);
  };

  const handleSelectPhishing = (p: any) => {
    setActiveTab('phishing');
    setIsSearchModalOpen(false);
  };

  const quickNav = (tab: NavTab) => {
    setActiveTab(tab);
    setIsSearchModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-20 px-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-150">
      <div className="w-full max-w-2xl bg-[#111827] border border-slate-700 rounded-xl shadow-2xl overflow-hidden flex flex-col">
        {/* Search Input Bar */}
        <div className="flex items-center px-4 py-3.5 border-b border-slate-800">
          <Search className="w-5 h-5 text-slate-400 shrink-0 mr-3" />
          <input
            type="text"
            value={term}
            onChange={(e) => setTerm(e.target.value)}
            placeholder="Search alerts, IPs, incidents, evidence hash, phishing..."
            className="flex-1 bg-transparent text-sm text-slate-100 placeholder-slate-500 focus:outline-none font-mono"
            autoFocus
          />
          {term && (
            <button onClick={() => setTerm('')} className="text-slate-400 hover:text-slate-200 mr-2">
              <X className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => setIsSearchModalOpen(false)}
            className="text-xs font-mono text-slate-400 px-2 py-1 bg-slate-800 rounded border border-slate-700 hover:bg-slate-700"
          >
            ESC
          </button>
        </div>

        {/* Results Area */}
        <div className="max-h-96 overflow-y-auto p-3 space-y-4">
          {!term ? (
            <div>
              <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider px-2 mb-2">
                Quick Navigation
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { label: 'SOC Operations', tab: 'soc' as NavTab, icon: ShieldAlert },
                  { label: 'AI Phishing Desk', tab: 'phishing' as NavTab, icon: Mail },
                  { label: 'Incident Response', tab: 'incident' as NavTab, icon: Flame },
                  { label: 'Evidence Vault', tab: 'evidence' as NavTab, icon: FileSearch },
                  { label: 'AI Assistant', tab: 'assistant' as NavTab, icon: ArrowRight },
                  { label: 'Executive Reports', tab: 'reports' as NavTab, icon: ArrowRight },
                ].map((item) => (
                  <button
                    key={item.tab}
                    onClick={() => quickNav(item.tab)}
                    className="flex items-center space-x-2 p-2.5 rounded-lg bg-slate-900 border border-slate-800 hover:border-blue-500/40 hover:bg-blue-950/20 text-xs text-slate-300 transition-all text-left"
                  >
                    <item.icon className="w-4 h-4 text-blue-400" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <>
              {matchedAlerts.length === 0 &&
                matchedIncidents.length === 0 &&
                matchedEvidence.length === 0 &&
                matchedPhishing.length === 0 && (
                  <div className="text-center py-8 text-slate-500 text-xs font-mono">
                    No security assets matching "{term}"
                  </div>
                )}

              {matchedAlerts.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                    <ShieldAlert className="w-3.5 h-3.5 text-red-400" /> Alerts ({matchedAlerts.length})
                  </div>
                  <div className="space-y-1">
                    {matchedAlerts.map((a) => (
                      <div
                        key={a.id}
                        onClick={() => handleSelectAlert(a)}
                        className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center space-x-3">
                          <SeverityBadge severity={a.severity} size="sm" />
                          <span className="font-mono text-slate-400">{a.id}</span>
                          <span className="text-slate-200 font-medium">{a.title}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500">{a.sourceIp}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchedIncidents.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-amber-400" /> Incidents ({matchedIncidents.length})
                  </div>
                  <div className="space-y-1">
                    {matchedIncidents.map((inc) => (
                      <div
                        key={inc.id}
                        onClick={() => handleSelectIncident(inc)}
                        className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center space-x-3">
                          <SeverityBadge severity={inc.severity} size="sm" />
                          <span className="font-mono text-slate-400">{inc.id}</span>
                          <span className="text-slate-200 font-medium truncate max-w-sm">{inc.title}</span>
                        </div>
                        <span className="text-xs text-blue-400 font-mono">{inc.status.toUpperCase()}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {matchedEvidence.length > 0 && (
                <div>
                  <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase tracking-wider px-2 mb-1.5 flex items-center gap-1.5">
                    <FileSearch className="w-3.5 h-3.5 text-blue-400" /> Forensic Evidence ({matchedEvidence.length})
                  </div>
                  <div className="space-y-1">
                    {matchedEvidence.map((ev) => (
                      <div
                        key={ev.id}
                        onClick={() => handleSelectEvidence(ev)}
                        className="p-2.5 rounded-lg bg-slate-900/80 border border-slate-800 hover:border-slate-700 cursor-pointer flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="font-mono text-slate-400">{ev.id}</span>
                          <span className="text-slate-200 font-medium">{ev.filename}</span>
                        </div>
                        <span className="font-mono text-[11px] text-slate-500 truncate max-w-xs">{ev.sha256Hash}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
};

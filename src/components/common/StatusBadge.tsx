import React from 'react';
import { IncidentStatus, AlertStatus, VerificationStatus, PhishingClassification } from '../../types/cybersecurity';

type AnyStatus = IncidentStatus | AlertStatus | VerificationStatus | PhishingClassification | string;

interface StatusBadgeProps {
  status: AnyStatus;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const normalized = status.toLowerCase();

  const getStyle = () => {
    switch (normalized) {
      // Incident & Alert statuses
      case 'new':
      case 'open':
        return 'bg-purple-950/40 text-purple-300 border-purple-800/60';
      case 'investigating':
        return 'bg-blue-950/40 text-blue-300 border-blue-800/60';
      case 'acknowledged':
        return 'bg-cyan-950/40 text-cyan-300 border-cyan-800/60';
      case 'containment':
        return 'bg-amber-950/40 text-amber-300 border-amber-800/60';
      case 'resolved':
      case 'closed':
      case 'verified':
      case 'safe':
        return 'bg-emerald-950/40 text-emerald-300 border-emerald-800/60';
      case 'dismissed':
      case 'pending':
        return 'bg-slate-900/60 text-slate-400 border-slate-700/60';
      case 'malicious':
      case 'mismatch':
        return 'bg-red-950/40 text-red-300 border-red-800/60';
      case 'suspicious':
      case 'inconclusive':
        return 'bg-orange-950/40 text-orange-300 border-orange-800/60';
      default:
        return 'bg-slate-900/60 text-slate-400 border-slate-700/60';
    }
  };

  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium border uppercase tracking-wider ${getStyle()}`}
    >
      <span className="w-1.5 h-1.5 rounded-full mr-1.5 bg-current opacity-80" />
      {status}
    </span>
  );
};

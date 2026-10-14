import React from 'react';
import { SeverityLevel } from '../../types/cybersecurity';
import { AlertCircle, AlertTriangle, Info, ShieldAlert } from 'lucide-react';

interface SeverityBadgeProps {
  severity: SeverityLevel;
  size?: 'sm' | 'md' | 'lg';
  showIcon?: boolean;
}

export const SeverityBadge: React.FC<SeverityBadgeProps> = ({
  severity,
  size = 'md',
  showIcon = true,
}) => {
  const config = {
    critical: {
      bg: 'bg-red-950/40 text-red-400 border-red-800/60 hover:bg-red-900/40',
      dot: 'bg-red-500',
      icon: ShieldAlert,
      label: 'Critical',
    },
    high: {
      bg: 'bg-orange-950/40 text-orange-400 border-orange-800/60 hover:bg-orange-900/40',
      dot: 'bg-orange-500',
      icon: AlertCircle,
      label: 'High',
    },
    medium: {
      bg: 'bg-amber-950/40 text-amber-300 border-amber-800/60 hover:bg-amber-900/40',
      dot: 'bg-amber-500',
      icon: AlertTriangle,
      label: 'Medium',
    },
    low: {
      bg: 'bg-blue-950/40 text-blue-300 border-blue-800/60 hover:bg-blue-900/40',
      dot: 'bg-blue-400',
      icon: Info,
      label: 'Low',
    },
    info: {
      bg: 'bg-slate-900/60 text-slate-300 border-slate-700/60 hover:bg-slate-800/50',
      dot: 'bg-slate-400',
      icon: Info,
      label: 'Info',
    },
  }[severity] || {
    bg: 'bg-slate-900 text-slate-300 border-slate-700',
    dot: 'bg-slate-400',
    icon: Info,
    label: severity,
  };

  const IconComponent = config.icon;

  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5 gap-1',
    md: 'text-xs px-2.5 py-1 gap-1.5',
    lg: 'text-sm px-3 py-1.5 gap-2',
  }[size];

  return (
    <span
      className={`inline-flex items-center font-mono font-medium rounded border uppercase tracking-wider transition-colors ${sizeClasses} ${config.bg}`}
    >
      {showIcon && <IconComponent className={size === 'sm' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />}
      <span>{config.label}</span>
    </span>
  );
};

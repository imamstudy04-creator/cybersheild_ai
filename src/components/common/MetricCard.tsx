import React, { useState } from 'react';
import { LucideIcon, ArrowUpRight, ArrowDownRight, HelpCircle } from 'lucide-react';

interface MetricCardProps {
  icon: LucideIcon;
  label: string;
  value: string | number;
  trend?: {
    value: string;
    isUpward: boolean;
    isPositiveGood?: boolean;
    comparisonText: string;
  };
  tooltipText: string;
  accentColor?: 'blue' | 'red' | 'amber' | 'cyan' | 'purple' | 'green' | 'slate';
  isSampleData?: boolean;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  icon: Icon,
  label,
  value,
  trend,
  tooltipText,
  accentColor = 'blue',
  isSampleData = true,
}) => {
  const [showTooltip, setShowTooltip] = useState(false);

  const colorStyles = {
    blue: {
      iconBg: 'bg-blue-950/60 text-blue-400 border-blue-900/50',
      value: 'text-slate-100',
      borderGlow: 'hover:border-blue-500/30',
    },
    red: {
      iconBg: 'bg-red-950/60 text-red-400 border-red-900/50',
      value: 'text-red-300',
      borderGlow: 'hover:border-red-500/30',
    },
    amber: {
      iconBg: 'bg-amber-950/60 text-amber-400 border-amber-900/50',
      value: 'text-amber-200',
      borderGlow: 'hover:border-amber-500/30',
    },
    cyan: {
      iconBg: 'bg-cyan-950/60 text-cyan-400 border-cyan-900/50',
      value: 'text-cyan-200',
      borderGlow: 'hover:border-cyan-500/30',
    },
    purple: {
      iconBg: 'bg-purple-950/60 text-purple-400 border-purple-900/50',
      value: 'text-purple-200',
      borderGlow: 'hover:border-purple-500/30',
    },
    green: {
      iconBg: 'bg-emerald-950/60 text-emerald-400 border-emerald-900/50',
      value: 'text-emerald-200',
      borderGlow: 'hover:border-emerald-500/30',
    },
    slate: {
      iconBg: 'bg-slate-900 text-slate-400 border-slate-800',
      value: 'text-slate-100',
      borderGlow: 'hover:border-slate-700',
    },
  }[accentColor];

  return (
    <div
      className={`relative bg-[#111827] border border-slate-800/80 rounded-lg p-4 transition-all duration-200 ${colorStyles.borderGlow} flex flex-col justify-between`}
    >
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <div className="flex items-center space-x-2">
            <div className={`p-2 rounded-md border ${colorStyles.iconBg}`}>
              <Icon className="w-4 h-4" />
            </div>
            <span className="text-xs font-medium text-slate-400 uppercase tracking-wider">
              {label}
            </span>
          </div>
          <div className="relative">
            <button
              onMouseEnter={() => setShowTooltip(true)}
              onMouseLeave={() => setShowTooltip(false)}
              className="text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Metric information"
            >
              <HelpCircle className="w-3.5 h-3.5" />
            </button>
            {showTooltip && (
              <div className="absolute right-0 top-6 z-30 w-52 p-2.5 text-xs bg-slate-900 border border-slate-700 rounded-md shadow-xl text-slate-300 pointer-events-none leading-relaxed">
                {tooltipText}
                {isSampleData && (
                  <div className="mt-1 pt-1 border-t border-slate-800 text-[10px] text-slate-500 uppercase tracking-wider font-mono">
                    Sample synthetic baseline
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-baseline justify-between mt-1">
          <div className={`text-2xl font-bold font-mono tracking-tight ${colorStyles.value}`}>
            {typeof value === 'number' ? value.toLocaleString() : value}
          </div>
        </div>
      </div>

      <div className="mt-3 pt-2.5 border-t border-slate-800/60 flex items-center justify-between text-xs">
        {trend ? (
          <div className="flex items-center space-x-1.5">
            <span
              className={`inline-flex items-center font-mono font-medium ${
                trend.isPositiveGood ?? !trend.isUpward
                  ? trend.isUpward
                    ? 'text-red-400'
                    : 'text-emerald-400'
                  : trend.isUpward
                  ? 'text-emerald-400'
                  : 'text-red-400'
              }`}
            >
              {trend.isUpward ? (
                <ArrowUpRight className="w-3 h-3 mr-0.5" />
              ) : (
                <ArrowDownRight className="w-3 h-3 mr-0.5" />
              )}
              {trend.value}
            </span>
            <span className="text-slate-500 truncate">{trend.comparisonText}</span>
          </div>
        ) : (
          <span className="text-slate-500 font-mono text-[11px]">Real-time index</span>
        )}

        {isSampleData && (
          <span className="text-[10px] uppercase font-mono px-1.5 py-0.5 bg-slate-800/80 text-slate-400 rounded border border-slate-700/50">
            DEMO
          </span>
        )}
      </div>
    </div>
  );
};

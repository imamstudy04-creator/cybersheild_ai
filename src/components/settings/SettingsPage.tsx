import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { Settings, Database, ShieldCheck, Bell, Save, RefreshCw } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const {
    isDemoMode,
    setIsDemoMode,
    firebaseConnected,
    currentUser,
    reloadData,
    addToast,
  } = useSecurity();

  const [alertThreshold, setAlertThreshold] = useState(75);
  const [retentionDays, setRetentionDays] = useState(90);
  const [webhookUrl, setWebhookUrl] = useState('https://hooks.slack.com/services/T00/B00/cybershield-soc');
  const [autoContainmentEnabled, setAutoContainmentEnabled] = useState(true);

  const handleSave = () => {
    addToast({
      type: 'success',
      title: 'Settings Saved',
      message: 'Operational thresholds and webhook configuration committed.',
    });
  };

  return (
    <div className="space-y-6 pb-12 max-w-4xl">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-blue-400" />
            <span>Platform Settings & Operational Thresholds</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Configure backend database persistence, detection thresholds, and automated containment rules.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold font-mono transition-all"
        >
          <Save className="w-3.5 h-3.5" />
          <span>Save Changes</span>
        </button>
      </div>

      {/* Backend & Firebase Status Card */}
      <div className="p-5 rounded-lg bg-[#111827] border border-slate-800 space-y-4 text-xs">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center space-x-2.5">
            <Database className="w-4 h-4 text-emerald-400" />
            <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
              Firebase Firestore Backend
            </span>
          </div>
          <span
            className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
              firebaseConnected
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60'
                : 'bg-amber-950/60 text-amber-300 border-amber-800/60'
            }`}
          >
            {firebaseConnected ? 'CONNECTED & PROVISIONED' : 'INITIALIZING'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-mono text-[11px] block">Current Working Mode</span>
            <div className="flex items-center space-x-3 mt-1">
              <button
                onClick={() => setIsDemoMode(true)}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium border transition-colors ${
                  isDemoMode
                    ? 'bg-amber-600/20 text-amber-300 border-amber-500/50'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                Demo Simulation Data
              </button>
              <button
                onClick={() => setIsDemoMode(false)}
                className={`px-3 py-1.5 rounded text-xs font-mono font-medium border transition-colors ${
                  !isDemoMode
                    ? 'bg-emerald-600/20 text-emerald-300 border-emerald-500/50'
                    : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                Live Firestore Persistence
              </button>
            </div>
          </div>

          <div className="p-3.5 rounded bg-slate-900 border border-slate-800 space-y-1">
            <span className="text-slate-400 font-mono text-[11px] block">Active Authenticated User</span>
            <p className="text-slate-200 font-mono text-xs font-bold">{currentUser?.email}</p>
            <span className="text-[10px] text-slate-500 font-mono">{currentUser?.role}</span>
          </div>
        </div>
      </div>

      {/* Detection & Response Thresholds */}
      <div className="p-5 rounded-lg bg-[#111827] border border-slate-800 space-y-4 text-xs">
        <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider block border-b border-slate-800 pb-2">
          Automated Triage & Escalation Parameters
        </span>

        <div className="space-y-4">
          <div>
            <div className="flex justify-between font-mono text-slate-300 mb-1">
              <span>Phishing Risk Auto-Quarantine Threshold:</span>
              <strong className="text-cyan-400">{alertThreshold} / 100</strong>
            </div>
            <input
              type="range"
              min="50"
              max="95"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(Number(e.target.value))}
              className="w-full accent-cyan-400"
            />
            <span className="text-[11px] text-slate-500">
              Emails exceeding this risk score will automatically trigger tenant-wide mailbox quarantine.
            </span>
          </div>

          <div>
            <div className="flex justify-between font-mono text-slate-300 mb-1">
              <span>Security Event Log Retention:</span>
              <strong className="text-blue-400">{retentionDays} Days</strong>
            </div>
            <input
              type="range"
              min="30"
              max="365"
              step="30"
              value={retentionDays}
              onChange={(e) => setRetentionDays(Number(e.target.value))}
              className="w-full accent-blue-500"
            />
          </div>

          <div>
            <label className="block text-slate-300 font-mono text-[11px] mb-1">
              SOC Critical Incident Slack / Webhook URL
            </label>
            <input
              type="text"
              value={webhookUrl}
              onChange={(e) => setWebhookUrl(e.target.value)}
              className="w-full px-3 py-2 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono focus:outline-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-between">
            <div>
              <span className="font-semibold text-slate-200 block">Automated EDR Host Network Isolation</span>
              <span className="text-slate-400 text-[11px]">
                Instantly isolate endpoints when critical Cobalt Strike or Mimikatz signatures trigger.
              </span>
            </div>
            <button
              onClick={() => setAutoContainmentEnabled(!autoContainmentEnabled)}
              className={`px-3 py-1.5 rounded text-xs font-mono font-bold ${
                autoContainmentEnabled ? 'bg-emerald-600 text-white' : 'bg-slate-800 text-slate-400'
              }`}
            >
              {autoContainmentEnabled ? 'ENABLED' : 'MANUAL APPROVAL ONLY'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

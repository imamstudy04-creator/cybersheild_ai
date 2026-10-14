import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { Cpu, CheckCircle2, AlertCircle, RefreshCw, Sliders, ExternalLink } from 'lucide-react';

interface IntegrationTool {
  id: string;
  name: string;
  category: 'SIEM / Log Aggregation' | 'Endpoint EDR' | 'Email Security Gateway' | 'Threat Intelligence';
  status: 'connected' | 'disconnected' | 'syncing';
  eventsProcessed: string;
  lastSync: string;
  description: string;
}

export const IntegrationsPage: React.FC = () => {
  const { addToast } = useSecurity();

  const [integrations, setIntegrations] = useState<IntegrationTool[]>([
    {
      id: 'int-1',
      name: 'Splunk Enterprise & Cloud',
      category: 'SIEM / Log Aggregation',
      status: 'connected',
      eventsProcessed: '18.4M events / day',
      lastSync: '1 min ago',
      description: 'Primary SIEM forwarder streaming Windows Event logs, Sysmon, and Linux auditd telemetry.',
    },
    {
      id: 'int-2',
      name: 'CrowdStrike Falcon Insight EDR',
      category: 'Endpoint EDR',
      status: 'connected',
      eventsProcessed: '4,210 sensors active',
      lastSync: 'Live streaming',
      description: 'Host telemetry provider with automated network containment API hooks.',
    },
    {
      id: 'int-3',
      name: 'Microsoft Defender for Endpoint',
      category: 'Endpoint EDR',
      status: 'connected',
      eventsProcessed: '1,840 sensors active',
      lastSync: '3 mins ago',
      description: 'Secondary endpoint security feed covering remote Windows 11 fleet.',
    },
    {
      id: 'int-4',
      name: 'Proofpoint Email Protection',
      category: 'Email Security Gateway',
      status: 'connected',
      eventsProcessed: '84,200 emails / day',
      lastSync: 'Live hook',
      description: 'Mailflow API integration providing inbound attachment sandboxing and spear-phishing quarantine.',
    },
    {
      id: 'int-5',
      name: 'VirusTotal Intelligence API',
      category: 'Threat Intelligence',
      status: 'connected',
      eventsProcessed: '12,400 queries / mo',
      lastSync: '5 mins ago',
      description: 'Automated file hash and domain reputation lookups across 70+ antivirus engines.',
    },
    {
      id: 'int-6',
      name: 'AlienVault OTX (Open Threat Exchange)',
      category: 'Threat Intelligence',
      status: 'connected',
      eventsProcessed: '98,000 pulses',
      lastSync: '12 mins ago',
      description: 'Community-driven threat intelligence pulse receiver mapping active malware campaigns.',
    },
  ]);

  const toggleStatus = (id: string) => {
    setIntegrations((prev) =>
      prev.map((item) => {
        if (item.id === id) {
          const next = item.status === 'connected' ? 'disconnected' : 'connected';
          addToast({
            type: next === 'connected' ? 'success' : 'warning',
            title: 'Integration Status Changed',
            message: `${item.name} is now ${next}.`,
          });
          return { ...item, status: next };
        }
        return item;
      })
    );
  };

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Cpu className="w-5 h-5 text-blue-400" />
            <span>Security Tool Integrations</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Connect SIEMs, Endpoint EDR agents, Email Gateways, and Threat Intelligence feeds.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-900/60 px-3 py-1.5 rounded-lg">
          <CheckCircle2 className="w-4 h-4" />
          <span>6 of 6 Core Integrations Healthy</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {integrations.map((tool) => (
          <div
            key={tool.id}
            className="p-5 rounded-lg bg-[#111827] border border-slate-800 hover:border-slate-700 transition-colors flex flex-col justify-between space-y-4"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-mono uppercase text-slate-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-800">
                  {tool.category}
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 text-xs font-mono font-medium ${
                    tool.status === 'connected' ? 'text-emerald-400' : 'text-slate-500'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full ${
                      tool.status === 'connected' ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600'
                    }`}
                  />
                  {tool.status.toUpperCase()}
                </span>
              </div>
              <h3 className="text-sm font-bold text-slate-100">{tool.name}</h3>
              <p className="text-xs text-slate-400 mt-1 leading-relaxed">{tool.description}</p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 space-y-2 text-xs font-mono">
              <div className="flex justify-between text-slate-400">
                <span>Volume:</span>
                <span className="text-slate-200 font-semibold">{tool.eventsProcessed}</span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Sync State:</span>
                <span className="text-slate-300">{tool.lastSync}</span>
              </div>
              <button
                onClick={() => toggleStatus(tool.id)}
                className={`w-full py-1.5 rounded text-xs font-mono font-medium transition-colors border ${
                  tool.status === 'connected'
                    ? 'bg-slate-900 hover:bg-slate-800 text-slate-300 border-slate-700'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white border-transparent'
                }`}
              >
                {tool.status === 'connected' ? 'Disconnect Feed' : 'Connect Integration'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { Users, UserPlus, Shield, CheckCircle2, Lock, Key } from 'lucide-react';

interface AnalystMember {
  id: string;
  name: string;
  email: string;
  role: string;
  tier: 'Tier 1 Analyst' | 'Tier 2 Responder' | 'Tier 3 Forensics Lead' | 'SOC Commander';
  status: 'Active' | 'On Call' | 'Offline';
  mfaStatus: 'FIDO2 Hardware Key' | 'TOTP Authenticator';
  lastSeen: string;
}

export const UserManagementPage: React.FC = () => {
  const { currentUser } = useSecurity();

  const [analysts] = useState<AnalystMember[]>([
    {
      id: 'USR-001',
      name: currentUser?.displayName || 'Chief Cyber Architect',
      email: currentUser?.email || '240171601114@crescent.education',
      role: 'Lead Threat Hunter & SOC Commander',
      tier: 'SOC Commander',
      status: 'Active',
      mfaStatus: 'FIDO2 Hardware Key',
      lastSeen: 'Active Now',
    },
    {
      id: 'USR-002',
      name: 'Sarah Chen',
      email: 's.chen@cybershield.corp',
      role: 'Lead Incident Responder',
      tier: 'Tier 2 Responder',
      status: 'Active',
      mfaStatus: 'FIDO2 Hardware Key',
      lastSeen: '12m ago',
    },
    {
      id: 'USR-003',
      name: 'Elena Rostova',
      email: 'e.rostova@cybershield.corp',
      role: 'Principal Digital Forensics Specialist',
      tier: 'Tier 3 Forensics Lead',
      status: 'On Call',
      mfaStatus: 'FIDO2 Hardware Key',
      lastSeen: '35m ago',
    },
    {
      id: 'USR-004',
      name: 'Marcus Vance',
      email: 'm.vance@cybershield.corp',
      role: 'Security Operations Analyst',
      tier: 'Tier 1 Analyst',
      status: 'Active',
      mfaStatus: 'TOTP Authenticator',
      lastSeen: '1h ago',
    },
    {
      id: 'USR-005',
      name: 'Alex Morgan',
      email: 'a.morgan@cybershield.corp',
      role: 'Malware Reverse Engineer',
      tier: 'Tier 3 Forensics Lead',
      status: 'Offline',
      mfaStatus: 'FIDO2 Hardware Key',
      lastSeen: 'Yesterday',
    },
  ]);

  return (
    <div className="space-y-6 pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Users className="w-5 h-5 text-blue-400" />
            <span>User & Analyst Access Management</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Role-Based Access Control (RBAC), FIDO2 MFA enforcement, and active analyst roster.
          </p>
        </div>
      </div>

      <div className="bg-[#111827] border border-slate-800 rounded-lg p-5">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-100">Authorized SOC Operators</h3>
          <p className="text-xs text-slate-400 mt-0.5">
            All analysts must pass Hardware-backed WebAuthn MFA to access live incident workspaces.
          </p>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1220] text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-3.5">Analyst</th>
                <th className="py-3 px-3.5">Assigned Role</th>
                <th className="py-3 px-3.5">Tier Clearance</th>
                <th className="py-3 px-3.5">MFA Verification</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5 text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#111827]">
              {analysts.map((analyst) => (
                <tr key={analyst.id} className="hover:bg-slate-800/40">
                  <td className="py-3 px-3.5">
                    <div className="flex items-center space-x-2.5">
                      <div className="w-7 h-7 rounded-full bg-blue-600/30 text-blue-300 font-bold flex items-center justify-center font-mono text-xs">
                        {analyst.name.charAt(0)}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-200">{analyst.name}</div>
                        <div className="font-mono text-slate-500 text-[11px]">{analyst.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-3.5 text-slate-300">{analyst.role}</td>
                  <td className="py-3 px-3.5">
                    <span className="px-2 py-0.5 rounded text-[11px] font-mono bg-purple-950/60 text-purple-300 border border-purple-800/60">
                      {analyst.tier}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 font-mono text-slate-300 flex items-center gap-1.5 mt-2">
                    <Key className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{analyst.mfaStatus}</span>
                  </td>
                  <td className="py-3 px-3.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-mono ${
                        analyst.status === 'Active'
                          ? 'bg-emerald-950/40 text-emerald-300'
                          : analyst.status === 'On Call'
                          ? 'bg-amber-950/40 text-amber-300'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-current" />
                      {analyst.status}
                    </span>
                  </td>
                  <td className="py-3 px-3.5 text-right font-mono text-slate-400">{analyst.lastSeen}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

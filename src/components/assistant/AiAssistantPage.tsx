import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import {
  Sparkles,
  Send,
  Copy,
  Check,
  RotateCcw,
  Bot,
  User,
  ShieldAlert,
  Flame,
  FileSearch,
  Info,
  Clock,
  Terminal,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  timestamp: string;
  text: string;
  groundedContext?: string;
}

export const AiAssistantPage: React.FC = () => {
  const { alerts, incidents, evidenceItems, phishingAnalyses, currentUser, addToast } = useSecurity();

  const [selectedCaseContext, setSelectedCaseContext] = useState<string>('INC-2026-041');
  const [selectedAlertContext, setSelectedAlertContext] = useState<string>('ALT-8921');
  const [inputText, setInputText] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'assistant',
      timestamp: 'Just now',
      text: `Hello Lead Analyst. I am your **CyberShield AI Security Co-Pilot**. I am grounded in your SOC telemetry, active incidents, and forensic evidence vault.\n\nSelect an alert or incident context below or ask any investigative question to begin.`,
    },
  ]);

  const suggestedQuestions = [
    'Explain this security alert.',
    'Summarize the selected incident.',
    'What evidence is still missing?',
    'Explain the suspicious indicators in this email.',
    'Suggest the next defensive investigation steps.',
    'Draft an incident report.',
  ];

  const handleSend = (textToSend?: string) => {
    const query = textToSend || inputText;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      sender: 'user',
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      text: query,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');

    // Generate accurate, grounded response based on the actual mock/live security context
    setTimeout(() => {
      const activeInc = incidents.find((i) => i.id === selectedCaseContext) || incidents[0];
      const activeAlt = alerts.find((a) => a.id === selectedAlertContext) || alerts[0];
      const responseText = synthesizeAiResponse(query, activeInc, activeAlt);

      const aiMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        sender: 'assistant',
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        text: responseText,
        groundedContext: `Grounding Sources: ${activeInc?.id} & ${activeAlt?.id}`,
      };
      setMessages((prev) => [...prev, aiMsg]);
    }, 600);
  };

  const synthesizeAiResponse = (prompt: string, incident: any, alert: any): string => {
    const lower = prompt.toLowerCase();

    if (lower.includes('explain this security alert') || lower.includes('alert')) {
      return `### Alert Analysis: ${alert.id} (${alert.severity.toUpperCase()})\n\n**Title**: ${alert.title}\n**Threat Category**: ${alert.category}\n**Source IP**: \`${alert.sourceIp}\` → **Dest IP**: \`${alert.destIp}\`\n\n#### MITRE ATT&CK Classification:\n- **Tactic**: ${alert.mitreTactic}\n- **Technique**: ${alert.mitreTechniqueId}\n- **Detection Rule**: \`${alert.detectionRule}\` (Confidence: ${alert.confidenceScore}%)\n\n#### Technical Assessment:\n${alert.description}\n\n#### Immediate Defensive Actions:\n${alert.recommendedSteps.map((s: string, i: number) => `${i + 1}. ${s}`).join('\n')}`;
    }

    if (lower.includes('summarize the selected incident') || lower.includes('incident') || lower.includes('case')) {
      return `### Incident Executive Summary: ${incident.id}\n\n**Case Title**: ${incident.title}\n**Severity**: ${incident.severity.toUpperCase()} | **Current Phase**: ${incident.status.toUpperCase()}\n**Lead Investigator**: ${incident.assignedInvestigator}\n\n#### Situation Overview:\n${incident.description}\n\n#### Affected Assets:\n${incident.affectedAssets.map((a: string) => `- \`${a}\``).join('\n')}\n\n#### Active Containment Checklist:\n${incident.tasks.map((t: any) => `- [${t.completed ? 'x' : ' '}] **${t.title}** (${t.assignedTo})`).join('\n')}\n\n#### Chronology:\nEarliest detection at **${incident.createdAt}**. Last updated at **${incident.updatedAt}**.`;
    }

    if (lower.includes('what evidence is still missing') || lower.includes('missing')) {
      return `### Evidence Gap Analysis for ${incident.id}\n\nBased on the **Cobalt Strike / C2** intrusion profile, the following critical forensic artifacts are currently missing from the Evidence Vault:\n\n1. **Workstation Disk Forensic Image (Bit-Stream)**: While RAM dump \`EVD-0041\` is secured, a full disk image of \`${incident.affectedAssets[0] || 'FIN-WKS-042'}\` has not been registered.\n2. **Targeted Mailbox MBOX/EML Export**: The raw MIME RFC822 file for the phishing lure has not yet been deposited.\n3. **Domain Controller Kerberos Audit Logs**: Event IDs 4768 and 4769 covering the 2-hour window prior to host isolation should be exported for pass-the-ticket verification.\n4. **Perimeter Firewall Flow Export**: NetFlow/IPFIX logs capturing all egress TCP 443 traffic during the beaconing interval.\n\n> Recommendation: Dispatch digital forensics team to capture the disk image before scheduled power cycle.`;
    }

    if (lower.includes('explain the suspicious indicators') || lower.includes('email') || lower.includes('phishing')) {
      return `### AI Phishing Indicator Breakdown\n\nAnalyzing the primary spear-phishing telemetry in this case:\n\n- **Domain Impersonation**: Sender domain \`login-m365-auth-verify.net\` was registered 48 hours prior to delivery (high abuse risk).\n- **Authentication Failures**: Both **SPF** (SoftFail) and **DKIM** (Fail) signatures failed domain validation.\n- **AiTM Reverse Proxy Mechanic**: Target link routes through an Evilginx2 reverse-proxy configuration engineered to intercept TOTP session cookies.\n- **Psychological Coercion**: The email imposes a strict **24-hour expiration ultimatum** to bypass employee rational skepticism.`;
    }

    if (lower.includes('next defensive investigation steps') || lower.includes('investigation steps') || lower.includes('next steps')) {
      return `### Prescribed Defensive Playbook for ${incident.id}\n\n1. **Validate Host Quarantine**: Ensure CrowdStrike Falcon network containment rule on \`${incident.affectedAssets[0] || 'FIN-WKS-042'}\` remains locked.\n2. **Kerberos Ticket Invalidation**: Execute KRBTGT double password reset in Active Directory to prevent Golden Ticket persistence.\n3. **Global Egress Block**: Push firewall drop rules for foreign IP \`185.220.101.5\` and sinkhole domain \`*.tunnel-c2.darksync[.]biz\`.\n4. **Credential Audit**: Force immediate Entra ID session revocation and FIDO2 MFA token re-registration for compromised finance users.\n5. **Threat Intel Broadcast**: Submit SHA-256 IOCs to AlienVault OTX and internal MISP instances.`;
    }

    if (lower.includes('draft an incident report') || lower.includes('report')) {
      return `### Formal Incident Report Draft: ${incident.id}\n\n**Classification**: High-Confidence Targeted Intrusion (APT)\n**Lead**: ${incident.assignedInvestigator}\n\n#### 1. Executive Summary\nOn ${incident.createdAt}, CyberShield AI SOC detected and mitigated a spear-phishing led command-and-control breach within the Finance subnet. Host isolation was executed within 45 minutes of payload launch.\n\n#### 2. Root Cause\nSpear-phishing email delivered an ISO archive containing a weaponized .LNK file executing an obfuscated PowerShell loader.\n\n#### 3. Containment & Remediation\n- Network isolation of affected host.\n- Tenant-wide email purge of matching Message-IDs.\n- Process memory captured and stored in Evidence Vault under SHA-256 verification.\n\n#### 4. Recommendations\n- Block newly registered domains (<14 days) at perimeter email gateway.\n- Restrict execution of ISO/VHD mounts on unmanaged endpoints via Group Policy.`;
    }

    return `### Security Assessment for Query: "${prompt}"\n\nBased on your active investigation (**${incident.title}**) and latest alert (**${alert.title}**):\n\n- **Detection State**: Threat is currently tagged as **${incident.status.toUpperCase()}**.\n- **Key Asset at Risk**: \`${alert.affectedAsset}\`.\n- **Observed Vector**: Initial access via Spear-phishing with lateral movement risk via Active Directory Kerberos protocol.\n\nFeel free to ask for deeper telemetry dumps, MITRE mapping, or playbooks.`;
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    addToast({
      type: 'success',
      title: 'Copied to Clipboard',
      message: 'Markdown advice copied.',
    });
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-purple-400" />
            <span>AI Security Assistant</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Grounded investigation reasoning, alert triage guidance, evidence gap analysis, and incident report drafting.
          </p>
        </div>

        {/* Clear AI indicator */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-purple-950/40 border border-purple-900/60 text-xs font-mono text-purple-300">
          <Info className="w-4 h-4 text-purple-400 shrink-0" />
          <span>AI telemetry assistance. Verify outputs before executing remediation.</span>
        </div>
      </div>

      {/* Main Grid: Sidebar Context Picker & Chat Area */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Context & Recent Investigations (4 cols) */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-4 rounded-lg bg-[#111827] border border-slate-800 space-y-3.5 text-xs">
            <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider block">
              Investigation Grounding Context
            </span>
            <p className="text-slate-400 text-[11px] leading-relaxed">
              The assistant dynamically references this incident and alert telemetry to ground its answers.
            </p>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Active Incident Context
              </label>
              <select
                value={selectedCaseContext}
                onChange={(e) => setSelectedCaseContext(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none"
              >
                {incidents.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.id} — {i.title.slice(0, 30)}...
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Active SOC Alert Context
              </label>
              <select
                value={selectedAlertContext}
                onChange={(e) => setSelectedAlertContext(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-slate-900 border border-slate-800 text-slate-200 font-mono text-xs focus:outline-none"
              >
                {alerts.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.id} — {a.title.slice(0, 30)}...
                  </option>
                ))}
              </select>
            </div>

            <div className="pt-2 border-t border-slate-800 text-[11px] text-slate-400 space-y-1 font-mono">
              <div>Evidence Items Available: <span className="text-slate-200">{evidenceItems.length} items</span></div>
              <div>Phishing Scans Indexed: <span className="text-slate-200">{phishingAnalyses.length} reports</span></div>
            </div>
          </div>

          {/* Quick Prompts Panel */}
          <div className="p-4 rounded-lg bg-[#111827] border border-slate-800 space-y-2 text-xs">
            <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider block">
              Suggested Investigation Queries
            </span>
            <div className="space-y-1.5">
              {suggestedQuestions.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="w-full text-left p-2 rounded bg-slate-900 hover:bg-purple-950/30 hover:border-purple-500/40 border border-slate-800 text-slate-300 text-xs transition-all flex items-center justify-between"
                >
                  <span className="truncate mr-2">{q}</span>
                  <Sparkles className="w-3 h-3 text-purple-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column: Chat Conversation Stream (8 cols) */}
        <div className="lg:col-span-8 bg-[#111827] border border-slate-800 rounded-lg flex flex-col h-[650px] shadow-2xl">
          {/* Chat Stream Header */}
          <div className="p-4 border-b border-slate-800 bg-[#0D1220] flex items-center justify-between">
            <div className="flex items-center space-x-2.5">
              <div className="w-8 h-8 rounded-lg bg-purple-600/20 border border-purple-500/30 flex items-center justify-center text-purple-400">
                <Bot className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-xs font-bold text-slate-200">CyberShield AI Security Co-Pilot</h3>
                <span className="text-[10px] font-mono text-emerald-400 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" /> Grounded in SOC Telemetry
                </span>
              </div>
            </div>

            <button
              onClick={() =>
                setMessages([
                  {
                    id: 'msg-reset',
                    sender: 'assistant',
                    timestamp: 'Just now',
                    text: 'Session memory cleared. Ready for next query.',
                  },
                ])
              }
              className="p-1.5 text-slate-400 hover:text-slate-200 rounded font-mono text-xs flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Clear
            </button>
          </div>

          {/* Messages View */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex items-start space-x-3 ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                {msg.sender === 'assistant' && (
                  <div className="w-7 h-7 rounded-md bg-purple-600/30 border border-purple-500/40 flex items-center justify-center text-purple-300 shrink-0 mt-0.5">
                    <Sparkles className="w-3.5 h-3.5" />
                  </div>
                )}

                <div
                  className={`max-w-xl p-4 rounded-xl text-xs space-y-2 leading-relaxed ${
                    msg.sender === 'user'
                      ? 'bg-blue-600 text-white font-medium rounded-tr-none'
                      : 'bg-[#0D1220] border border-slate-800 text-slate-200 rounded-tl-none'
                  }`}
                >
                  <div className="flex items-center justify-between text-[10px] font-mono opacity-70 pb-1 border-b border-white/10">
                    <span>{msg.sender === 'user' ? currentUser?.displayName || 'Analyst' : 'CyberShield Assistant'}</span>
                    <span>{msg.timestamp}</span>
                  </div>

                  {/* Render content with basic markdown line parser */}
                  <div className="space-y-1.5 whitespace-pre-wrap font-sans">
                    {msg.text}
                  </div>

                  {msg.groundedContext && (
                    <div className="text-[10px] font-mono text-purple-400 pt-1 border-t border-slate-800/80">
                      {msg.groundedContext}
                    </div>
                  )}

                  {msg.sender === 'assistant' && (
                    <div className="pt-2 flex justify-end">
                      <button
                        onClick={() => handleCopy(msg.text, msg.id)}
                        className="text-[11px] font-mono text-slate-400 hover:text-slate-200 flex items-center gap-1"
                      >
                        {copiedId === msg.id ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" /> Copied
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" /> Copy
                          </>
                        )}
                      </button>
                    </div>
                  )}
                </div>

                {msg.sender === 'user' && (
                  <div className="w-7 h-7 rounded-md bg-blue-700 flex items-center justify-center text-white shrink-0 mt-0.5 text-xs font-bold">
                    {currentUser?.displayName?.charAt(0) || 'U'}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Chat Input Bar */}
          <div className="p-3 border-t border-slate-800 bg-[#0D1220]">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center space-x-2"
            >
              <input
                type="text"
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="Ask about alerts, evidence gaps, IOC correlation, or containment steps..."
                className="flex-1 px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-purple-500"
              />
              <button
                type="submit"
                className="p-2 rounded-lg bg-purple-600 hover:bg-purple-500 text-white transition-colors"
                title="Send query"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

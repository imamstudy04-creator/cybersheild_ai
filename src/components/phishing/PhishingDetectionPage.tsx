import React, { useState } from 'react';
import { useSecurity } from '../../context/SecurityContext';
import { PhishingAnalysis } from '../../types/cybersecurity';
import { SecurityService } from '../../services/securityService';
import { SeverityBadge } from '../common/SeverityBadge';
import { StatusBadge } from '../common/StatusBadge';
import {
  MailSearch,
  Send,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Flame,
  ExternalLink,
  Save,
  RotateCcw,
  Sparkles,
  Info,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Copy,
} from 'lucide-react';

export const PhishingDetectionPage: React.FC = () => {
  const {
    phishingAnalyses,
    addPhishingAnalysis,
    addToast,
    isDemoMode,
  } = useSecurity();

  // Form inputs
  const [sender, setSender] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [headers, setHeaders] = useState('');
  const [url, setUrl] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Current analysis output
  const [currentResult, setCurrentResult] = useState<PhishingAnalysis | null>(
    phishingAnalyses[0] || null
  );

  // Sample Presets
  const samplePresets = [
    {
      label: 'M365 Credential Harvest (Critical)',
      sender: 'notification-security@login-m365-auth-verify.net',
      subject: 'URGENT: Microsoft 365 Password Expiration in 24 Hours',
      body: 'Dear Valued Employee,\n\nYour organization email password is set to expire in 24 hours pursuant to corporate cybersecurity policy. Failure to verify will result in immediate termination of email access.\n\nPlease authenticate immediately to keep your current password:\nhttps://login-m365-auth-verify.net/auth/session/token?u=9482\n\nIT Support Operations Desk\nCorporate Information Security',
      headers: 'Received: from mail.login-m365-auth-verify.net (194.36.189.24)\nAuthentication-Results: spf=softfail smtp.mailfrom=notification-security@login-m365-auth-verify.net; dkim=fail; dmarc=reject',
      url: 'https://login-m365-auth-verify.net/auth/session/token?u=9482',
    },
    {
      label: 'Executive Wire Transfer CFO Impersonation (High)',
      sender: 'richard.hendricks.ceo@finance-corp-direct.co',
      subject: 'CONFIDENTIAL: Urgent Acquisition Wire Settlement Required Today',
      body: 'Hi Sarah,\n\nI am currently stepping into a partner board review with minimal cellular reception. We need to expedite the closing escrow wire of $142,500 for the acquisition NDA we signed last Tuesday.\n\nPlease process through the overseas settlement portal immediately:\nhttp://wire-settlement-gateway.biz/escrow/transfer?tx=8812\n\nSend me the swift confirmation as soon as finished.\n\nBest,\nRichard Hendricks\nChief Executive Officer',
      headers: 'Received: from gateway.finance-corp-direct.co (85.204.116.12)\nAuthentication-Results: spf=fail; dkim=none; dmarc=quarantine',
      url: 'http://wire-settlement-gateway.biz/escrow/transfer?tx=8812',
    },
    {
      label: 'Legitimate IT Maintenance (Safe Baseline)',
      sender: 'it-alerts@service.corp.internal',
      subject: 'Scheduled Maintenance: GitLab CI/CD Runners Sunday 02:00 UTC',
      body: 'Hi Team,\n\nPlease be advised that our internal GitLab CI/CD runner cluster will undergo scheduled kernel security patching this Sunday between 02:00 and 04:00 UTC. Pipeline jobs queued during this window will automatically resume.\n\nDocumentation: https://wiki.corp.internal/ops/maintenance-october',
      headers: 'Received: from 10.0.0.25 (corp mail relay)\nAuthentication-Results: spf=pass; dkim=pass; dmarc=pass',
      url: 'https://wiki.corp.internal/ops/maintenance-october',
    },
  ];

  const loadSample = (preset: typeof samplePresets[0]) => {
    setSender(preset.sender);
    setSubject(preset.subject);
    setBody(preset.body);
    setHeaders(preset.headers);
    setUrl(preset.url);
    addToast({
      type: 'info',
      title: 'Sample Email Loaded',
      message: `Populated form with "${preset.label}".`,
    });
  };

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sender.trim() || !body.trim()) {
      addToast({
        type: 'warning',
        title: 'Missing Required Fields',
        message: 'Sender email and email body content are required for analysis.',
      });
      return;
    }

    setIsAnalyzing(true);
    // Simulate realistic heuristic inference delay
    setTimeout(async () => {
      const result = SecurityService.analyzeEmailContent({
        sender,
        subject,
        body,
        headers,
        url,
      });
      setCurrentResult(result);
      await addPhishingAnalysis(result);
      setIsAnalyzing(false);
    }, 700);
  };

  const clearForm = () => {
    setSender('');
    setSubject('');
    setBody('');
    setHeaders('');
    setUrl('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Page Heading */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2.5">
            <MailSearch className="w-5 h-5 text-cyan-400" />
            <span>AI Phishing Analysis</span>
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Investigate suspicious emails and URLs using evidence-based analysis.
          </p>
        </div>

        {/* Warning Banner: Do not open URLs */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-red-950/40 border border-red-900/60 text-xs font-mono text-red-300">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>Security Sandbox Active: Hyperlinks and attachments will not execute</span>
        </div>
      </div>

      {/* Main Analysis Form & Output Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Form & Presets (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          {/* Sample Preset Buttons */}
          <div className="p-4 rounded-lg bg-[#111827] border border-slate-800 space-y-2.5">
            <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
              Load Synthetic Sample Email
            </span>
            <div className="space-y-1.5">
              {samplePresets.map((preset, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => loadSample(preset)}
                  className="w-full text-left p-2.5 rounded bg-slate-900/90 border border-slate-800 hover:border-cyan-500/40 hover:bg-cyan-950/15 text-xs text-slate-200 transition-all flex items-center justify-between"
                >
                  <span className="font-medium truncate mr-2">{preset.label}</span>
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleAnalyze} className="p-5 rounded-lg bg-[#111827] border border-slate-800 space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <span className="font-mono text-xs font-bold text-slate-200 uppercase tracking-wider">
                Submission Parameters
              </span>
              <button
                type="button"
                onClick={clearForm}
                className="text-[11px] font-mono text-slate-400 hover:text-slate-200 flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Sender Email Address <span className="text-red-400">*</span>
              </label>
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="e.g. security-update@company-auth-login.com"
                required
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Email Subject
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Urgent Action: Account Terminated in 24 Hours"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Target / Embedded URL (Optional)
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="e.g. https://login-m365-auth-verify.net/auth/token"
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Email Body Text <span className="text-red-400">*</span>
              </label>
              <textarea
                value={body}
                onChange={(e) => setBody(e.target.value)}
                rows={5}
                placeholder="Paste the full suspicious email message body..."
                required
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500 leading-relaxed"
              />
            </div>

            <div>
              <label className="block text-slate-300 font-mono text-[11px] mb-1">
                Email Transport Headers (Optional, SPF / DKIM / DMARC)
              </label>
              <textarea
                value={headers}
                onChange={(e) => setHeaders(e.target.value)}
                rows={3}
                placeholder="Paste raw email RFC822 headers (Received, Authentication-Results)..."
                className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-cyan-500 leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={isAnalyzing}
              className="w-full py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-semibold text-xs flex items-center justify-center space-x-2 transition-all shadow-lg shadow-cyan-600/20 disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  <span>Evaluating Risk Indicators...</span>
                </>
              ) : (
                <>
                  <Send className="w-3.5 h-3.5" />
                  <span>Run Evidence-Based AI Analysis</span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Right Column: Analysis Result Panel (7 cols) */}
        <div className="lg:col-span-7">
          {currentResult ? (
            <div className="p-6 rounded-lg bg-[#111827] border border-slate-800 space-y-6 text-xs">
              {/* Result Header & Score Gauge */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs text-blue-400 font-semibold">{currentResult.id}</span>
                    <StatusBadge status={currentResult.riskClassification} />
                    <span className="text-[11px] font-mono text-slate-400">
                      {currentResult.confidence}% Heuristic Confidence
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-slate-100 mt-1">
                    {currentResult.subject || 'Analyzed Message'}
                  </h3>
                  <p className="text-[11px] font-mono text-slate-400 mt-0.5 truncate">
                    From: {currentResult.sender}
                  </p>
                </div>

                {/* Score Gauge */}
                <div className="flex items-center space-x-3 bg-slate-900 p-3 rounded-lg border border-slate-800">
                  <div className="text-right">
                    <span className="text-[10px] font-mono text-slate-400 block uppercase">Calculated Risk</span>
                    <span
                      className={`text-2xl font-bold font-mono ${
                        currentResult.riskScore >= 70
                          ? 'text-red-400'
                          : currentResult.riskScore >= 35
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }`}
                    >
                      {currentResult.riskScore}/100
                    </span>
                  </div>
                  <div
                    className={`w-12 h-12 rounded-full border-4 flex items-center justify-center font-mono font-bold text-xs ${
                      currentResult.riskScore >= 70
                        ? 'border-red-500 text-red-400 bg-red-950/20'
                        : currentResult.riskScore >= 35
                        ? 'border-amber-500 text-amber-400 bg-amber-950/20'
                        : 'border-emerald-500 text-emerald-400 bg-emerald-950/20'
                    }`}
                  >
                    {currentResult.riskClassification.slice(0, 3).toUpperCase()}
                  </div>
                </div>
              </div>

              {/* Disclaimer Badge */}
              <div className="p-3 rounded-lg bg-blue-950/30 border border-blue-900/50 flex items-start space-x-2.5 text-slate-300">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div className="text-[11px] leading-relaxed">
                  <strong className="text-blue-300">Methodology Note:</strong> This assessment is synthesized by the AI PhishEngine heuristic model evaluating domain age, cryptographic header alignment, and linguistic coercion. Independent reputation validation should be conducted prior to mailbox remediation.
                </div>
              </div>

              {/* AI Generated Explanation */}
              <div className="space-y-1.5">
                <h4 className="font-mono text-xs font-semibold text-slate-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                  <span>AI Investigation Synthesis</span>
                </h4>
                <div className="p-3.5 rounded-lg bg-slate-900/90 border border-slate-800 text-slate-200 leading-relaxed">
                  {currentResult.aiExplanation}
                </div>
              </div>

              {/* Suspicious Indicators Checklist */}
              {currentResult.indicators.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-mono text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Flagged Suspicious Indicators ({currentResult.indicators.length})
                  </h4>
                  <div className="space-y-2">
                    {currentResult.indicators.map((ind, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-lg bg-slate-900/80 border border-slate-800 flex items-start justify-between gap-3"
                      >
                        <div className="space-y-1">
                          <span className="font-semibold text-slate-200 font-mono text-xs block">
                            {ind.category}
                          </span>
                          <p className="text-slate-400 text-xs leading-relaxed">{ind.detail}</p>
                        </div>
                        <SeverityBadge severity={ind.severity} size="sm" />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Domain & URL Observations */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <span className="font-mono text-[11px] font-semibold text-slate-300 uppercase block">
                    Domain & Sender Observations
                  </span>
                  <ul className="space-y-1.5 text-slate-400 text-xs">
                    {currentResult.senderObservations.map((obs, i) => (
                      <li key={i} className="flex items-start space-x-1.5">
                        <span className="text-cyan-400">•</span>
                        <span>{obs}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-lg bg-slate-900/80 border border-slate-800 space-y-2">
                  <span className="font-mono text-[11px] font-semibold text-slate-300 uppercase block">
                    Target URL Observations
                  </span>
                  <ul className="space-y-1.5 text-slate-400 text-xs">
                    {currentResult.urlObservations.map((obs, i) => (
                      <li key={i} className="flex items-start space-x-1.5">
                        <span className="text-cyan-400">•</span>
                        <span>{obs}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Recommended Defensive Actions */}
              <div className="space-y-2">
                <h4 className="font-mono text-xs font-semibold text-slate-300 uppercase tracking-wider">
                  Recommended Defensive Actions
                </h4>
                <div className="p-3.5 rounded-lg bg-slate-900 border border-slate-800 space-y-2">
                  {currentResult.recommendedActions.map((action, i) => (
                    <div key={i} className="flex items-start space-x-2 text-slate-300">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] rounded-lg bg-[#111827] border border-slate-800 flex flex-col items-center justify-center p-8 text-center text-slate-500 font-mono text-xs">
              <MailSearch className="w-10 h-10 text-slate-600 mb-3" />
              <span>Select a sample email preset or submit an email to review evidence-based analysis.</span>
            </div>
          )}
        </div>
      </div>

      {/* Analysis History Table */}
      <div className="p-5 rounded-lg bg-[#111827] border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span>Analysis History</span>
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Historical submissions with classifications and verified IOCs.
            </p>
          </div>
          <span className="text-xs font-mono text-slate-400">{phishingAnalyses.length} recorded</span>
        </div>

        <div className="overflow-x-auto rounded-lg border border-slate-800">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#0D1220] text-slate-400 font-mono text-[11px] uppercase border-b border-slate-800">
              <tr>
                <th className="py-3 px-3.5">Analysis ID</th>
                <th className="py-3 px-3.5">Submission Time</th>
                <th className="py-3 px-3.5">Sender</th>
                <th className="py-3 px-3.5">Subject</th>
                <th className="py-3 px-3.5">Risk Score</th>
                <th className="py-3 px-3.5">Classification</th>
                <th className="py-3 px-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/80 bg-[#111827]">
              {phishingAnalyses.map((item) => (
                <tr
                  key={item.id}
                  onClick={() => setCurrentResult(item)}
                  className="hover:bg-slate-800/40 cursor-pointer transition-colors"
                >
                  <td className="py-3 px-3.5 font-mono text-cyan-400 font-medium">{item.id}</td>
                  <td className="py-3 px-3.5 font-mono text-slate-400 text-[11px]">{item.timestamp}</td>
                  <td className="py-3 px-3.5 font-mono text-slate-300 max-w-xs truncate">{item.sender}</td>
                  <td className="py-3 px-3.5 font-medium text-slate-200 max-w-xs truncate">{item.subject}</td>
                  <td className="py-3 px-3.5 font-mono font-bold">
                    <span
                      className={
                        item.riskScore >= 70
                          ? 'text-red-400'
                          : item.riskScore >= 35
                          ? 'text-amber-400'
                          : 'text-emerald-400'
                      }
                    >
                      {item.riskScore} / 100
                    </span>
                  </td>
                  <td className="py-3 px-3.5">
                    <StatusBadge status={item.riskClassification} />
                  </td>
                  <td className="py-3 px-3.5 text-right">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setCurrentResult(item);
                      }}
                      className="text-xs font-mono text-blue-400 hover:underline"
                    >
                      View Report
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

import {
  Alert,
  SecurityEvent,
  Incident,
  EvidenceItem,
  PhishingAnalysis,
  DetectionRule,
  ActivityFeedItem,
} from '../types/cybersecurity';

export const INITIAL_KPIS = {
  totalEvents: 24891,
  criticalAlerts: 12,
  highSeverityAlerts: 38,
  openIncidents: 7,
  phishingAnalyses: 156,
  suspiciousEmails: 23,
  activeInvestigations: 5,
  evidenceItems: 84,
};

export const TIME_SERIES_DATA = {
  '24h': [
    { time: '00:00', normal: 1100, suspicious: 42, critical: 1 },
    { time: '02:00', normal: 940, suspicious: 38, critical: 0 },
    { time: '04:00', normal: 820, suspicious: 29, critical: 2 },
    { time: '06:00', normal: 1050, suspicious: 51, critical: 1 },
    { time: '08:00', normal: 1680, suspicious: 88, critical: 3 },
    { time: '10:00', normal: 2120, suspicious: 112, critical: 4 },
    { time: '12:00', normal: 1950, suspicious: 94, critical: 2 },
    { time: '14:00', normal: 2300, suspicious: 130, critical: 5 },
    { time: '16:00', normal: 2050, suspicious: 104, critical: 3 },
    { time: '18:00', normal: 1540, suspicious: 62, critical: 1 },
    { time: '20:00', normal: 1310, suspicious: 48, critical: 0 },
    { time: '22:00', normal: 1180, suspicious: 45, critical: 1 },
  ],
  '7d': [
    { time: 'Mon', normal: 8900, suspicious: 420, critical: 14 },
    { time: 'Tue', normal: 9400, suspicious: 480, critical: 19 },
    { time: 'Wed', normal: 9100, suspicious: 390, critical: 11 },
    { time: 'Thu', normal: 10200, suspicious: 560, critical: 22 },
    { time: 'Fri', normal: 9800, suspicious: 510, critical: 16 },
    { time: 'Sat', normal: 4200, suspicious: 180, critical: 6 },
    { time: 'Sun', normal: 3800, suspicious: 140, critical: 4 },
  ],
  '30d': [
    { time: 'Week 1', normal: 42000, suspicious: 1900, critical: 62 },
    { time: 'Week 2', normal: 44500, suspicious: 2100, critical: 71 },
    { time: 'Week 3', normal: 41200, suspicious: 1850, critical: 58 },
    { time: 'Week 4', normal: 46800, suspicious: 2350, critical: 84 },
  ],
};

export const SEVERITY_DISTRIBUTION = [
  { name: 'Critical', value: 12, color: '#EF4444' },
  { name: 'High', value: 38, color: '#F97316' },
  { name: 'Medium', value: 94, color: '#F59E0B' },
  { name: 'Low', value: 182, color: '#3B82F6' },
];

export const THREAT_DETECTION_TRENDS = [
  { category: 'Phishing', blocked: 84, investigated: 23, critical: 6 },
  { category: 'Authentication', blocked: 142, investigated: 45, critical: 14 },
  { category: 'Malware', blocked: 67, investigated: 19, critical: 8 },
  { category: 'Network Anomaly', blocked: 115, investigated: 32, critical: 5 },
];

export const INCIDENT_STATUS_SUMMARY = [
  { status: 'New', count: 2, color: '#8B5CF6' },
  { status: 'Investigating', count: 3, color: '#3B82F6' },
  { status: 'Containment', count: 1, color: '#F59E0B' },
  { status: 'Resolved', count: 5, color: '#10B981' },
  { status: 'Closed', count: 14, color: '#64748B' },
];

export const MOCK_ALERTS: Alert[] = [
  {
    id: 'ALT-8921',
    title: 'Suspicious PowerShell C2 Beaconing Detected',
    severity: 'critical',
    sourceIp: '192.168.10.45',
    destIp: '185.220.101.5',
    category: 'Malware',
    timestamp: '2026-10-13 22:14:02 UTC',
    assignedAnalyst: 'Alex Morgan',
    status: 'investigating',
    description: 'High-frequency periodic HTTPS beaconing pattern observed matching known Cobalt Strike profile to foreign VPS.',
    mitreTactic: 'Command and Control',
    mitreTechniqueId: 'T1071.001 (Web Protocols)',
    affectedAsset: 'FIN-WKS-042 (Finance Host)',
    confidenceScore: 96,
    detectionRule: 'CobaltStrike.MalleableC2.JitterPattern',
    recommendedSteps: [
      'Isolate workstation FIN-WKS-042 from internal subnet immediately',
      'Collect process memory dump using memory forensic collector',
      'Revoke Kerberos TGT and invalidate AD session tickets for user a.morales',
      'Block destination IP 185.220.101.5 at edge firewall and perimeter proxy'
    ],
    rawTelemetry: {
      pid: 4812,
      processName: 'powershell.exe -enc SQBFAFgAIAAoAE4AZQB3...',
      parentProcess: 'explorer.exe (PID 1120)',
      sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      user: 'CORP\\a.morales',
      beaconIntervalSeconds: 45,
      jitterPercentage: 15
    },
    linkedIncidentId: 'INC-2026-041'
  },
  {
    id: 'ALT-8919',
    title: 'Executive Credential Harvesting Phish Campaign',
    severity: 'critical',
    sourceIp: '194.36.189.24',
    destIp: '10.0.4.12',
    category: 'Phishing',
    timestamp: '2026-10-13 21:52:18 UTC',
    assignedAnalyst: 'Sarah Chen',
    status: 'open',
    description: 'Spear-phishing email targeting VP of Finance impersonating Microsoft 365 tenant authentication login portal with lookalike domain.',
    mitreTactic: 'Initial Access',
    mitreTechniqueId: 'T1566.002 (Spearphishing Link)',
    affectedAsset: 'Exchange Online / Tenant Mailbox',
    confidenceScore: 98,
    detectionRule: 'PhishDetect.ExecutiveTargeting.LookalikeDomain',
    recommendedSteps: [
      'Quarantine recipient inbox message and search for identical message-id across mailflow',
      'Add credential phishing domain login-m365-auth-verify[.]net to global blocklist',
      'Initiate emergency MFA token refresh for user e.vance@company.com'
    ],
    rawTelemetry: {
      sender: 'notification-security@login-m365-auth-verify.net',
      recipient: 'e.vance@company.com',
      spfResult: 'SoftFail',
      dkimResult: 'Fail',
      dmarcResult: 'Reject',
      embeddedUrl: 'https://login-m365-auth-verify.net/auth/session/token?u=9482'
    },
    linkedIncidentId: 'INC-2026-041'
  },
  {
    id: 'ALT-8914',
    title: 'Repeated Kerberos Pre-Authentication Failures (Brute Force)',
    severity: 'high',
    sourceIp: '10.20.1.180',
    destIp: '10.20.0.10',
    category: 'Authentication',
    timestamp: '2026-10-13 21:30:45 UTC',
    assignedAnalyst: 'Marcus Vance',
    status: 'acknowledged',
    description: 'Over 140 Kerberos pre-authentication failure events (0x18) within 90 seconds against Domain Controller DC-01.',
    mitreTactic: 'Credential Access',
    mitreTechniqueId: 'T1110.003 (Password Spraying)',
    affectedAsset: 'DC-01 (Active Directory Primary DC)',
    confidenceScore: 89,
    detectionRule: 'ActiveDirectory.Kerberos.SprayThreshold',
    recommendedSteps: [
      'Identify offending source host 10.20.1.180 and inspect active connections',
      'Verify if any sprayed accounts logged in successfully afterwards',
      'Check threat intelligence for compromised service accounts'
    ],
    rawTelemetry: {
      domainController: 'DC-01.corp.internal',
      failureCode: '0x18',
      targetedAccountsCount: 42,
      sourceHost: 'DEV-LINUX-BUILD04'
    },
    linkedIncidentId: 'INC-2026-039'
  },
  {
    id: 'ALT-8908',
    title: 'Abnormal High-Volume DNS Tunneling / Exfiltration Query Pattern',
    severity: 'high',
    sourceIp: '172.16.50.88',
    destIp: '1.1.1.1',
    category: 'Exfiltration',
    timestamp: '2026-10-13 20:44:11 UTC',
    assignedAnalyst: 'Alex Morgan',
    status: 'investigating',
    description: 'Unusual rate of TXT and NULL record DNS queries to subdomain *.tunnel-c2.darksync[.]biz with high Shannon entropy.',
    mitreTactic: 'Exfiltration',
    mitreTechniqueId: 'T1048.003 (Exfiltration Over Alternative Protocol)',
    affectedAsset: 'ENG-LAB-019',
    confidenceScore: 92,
    detectionRule: 'Network.DNS.EntropyExfiltration',
    recommendedSteps: [
      'Sinkhole domain tunnel-c2.darksync[.]biz in internal resolvers',
      'Capture pcap on host egress interface for packet analysis',
      'Check running services on ENG-LAB-019 for unauthorized tunneling software'
    ],
    rawTelemetry: {
      queryCount: 3840,
      averageQueryLength: 184,
      entropyScore: 4.88,
      destinationServer: '1.1.1.1:53'
    }
  },
  {
    id: 'ALT-8899',
    title: 'Suspicious LSASS Process Memory Injection Attempt',
    severity: 'critical',
    sourceIp: '192.168.10.82',
    destIp: '192.168.10.82',
    category: 'Privilege Escalation',
    timestamp: '2026-10-13 19:15:33 UTC',
    assignedAnalyst: 'Elena Rostova',
    status: 'open',
    description: 'EDR blocked OpenProcess with PROCESS_VM_READ permissions directed at lsass.exe by unverified binary setup_updater.exe.',
    mitreTactic: 'Credential Access',
    mitreTechniqueId: 'T1003.001 (LSASS Memory)',
    affectedAsset: 'HR-WKS-014',
    confidenceScore: 97,
    detectionRule: 'EDR.MemoryAccess.LsassDumpAttempt',
    recommendedSteps: [
      'EDR policy automatically killed process setup_updater.exe',
      'Quarantine endpoint HR-WKS-014 pending forensic inspection',
      'Retrieve dropped binary from C:\\Users\\Public\\Downloads\\setup_updater.exe for hash analysis'
    ],
    rawTelemetry: {
      targetProcess: 'lsass.exe',
      sourceProcess: 'C:\\Users\\Public\\Downloads\\setup_updater.exe',
      callerPID: 7724,
      targetPID: 688,
      blocked: true
    }
  },
  {
    id: 'ALT-8891',
    title: 'Impossible Travel Geolocation Velocity Anomaly',
    severity: 'medium',
    sourceIp: '85.204.116.12',
    destIp: 'Cloud Identity IdP',
    category: 'Authentication',
    timestamp: '2026-10-13 18:30:19 UTC',
    assignedAnalyst: 'Sarah Chen',
    status: 'acknowledged',
    description: 'User r.sterling authenticated from Frankfurt (DE) 14 minutes after previous successful login from New York (US).',
    mitreTactic: 'Defense Evasion',
    mitreTechniqueId: 'T1078 (Valid Accounts)',
    affectedAsset: 'Okta / IdP Cloud Session',
    confidenceScore: 84,
    detectionRule: 'CloudIdP.Velocity.ImpossibleTravel',
    recommendedSteps: [
      'Prompt user with out-of-band notification to confirm physical location',
      'Review whether commercial VPN or corporate egress proxy was utilized',
      'Terminate active session in Frankfurt if unconfirmed'
    ]
  },
  {
    id: 'ALT-8884',
    title: 'Outbound Port 445 / SMB Traffic to External IP',
    severity: 'medium',
    sourceIp: '10.100.2.14',
    destIp: '198.51.100.77',
    category: 'Lateral Movement',
    timestamp: '2026-10-13 17:10:04 UTC',
    assignedAnalyst: 'Marcus Vance',
    status: 'resolved',
    description: 'Firewall dropped egress TCP packet on port 445 (Server Message Block) destined for external public IP address.',
    mitreTactic: 'Lateral Movement',
    mitreTechniqueId: 'T1021.002 (SMB/Windows Admin Shares)',
    affectedAsset: 'QA-SERVER-02',
    confidenceScore: 90,
    detectionRule: 'Firewall.Egress.SMBExternalBlocked',
    recommendedSteps: [
      'Confirm firewall egress filter blocked connection attempt',
      'Audit QA-SERVER-02 scheduled tasks for misconfigured network backups'
    ]
  },
  {
    id: 'ALT-8876',
    title: 'Potential Distributed Denial of Service (DDoS) Volumetric Spike',
    severity: 'low',
    sourceIp: 'Multi-Source Botnet',
    destIp: '203.0.113.10',
    category: 'DDoS',
    timestamp: '2026-10-13 15:42:50 UTC',
    assignedAnalyst: 'Alex Morgan',
    status: 'resolved',
    description: 'SYN flood peak reaching 420,000 pps mitigated automatically by Cloud Armor rate limiting rules.',
    mitreTactic: 'Impact',
    mitreTechniqueId: 'T1498 (Network Denial of Service)',
    affectedAsset: 'Edge API Gateway',
    confidenceScore: 99,
    detectionRule: 'CloudArmor.DDoS.SYNFloodRateLimit',
    recommendedSteps: [
      'Verify upstream CDN scrubbing scrubbing scrubbing rate',
      'Maintain monitoring on edge latency and origin health metrics'
    ]
  }
];

export const MOCK_SECURITY_EVENTS: SecurityEvent[] = [
  {
    id: 'EVT-109281',
    timestamp: '2026-10-13 22:42:15 UTC',
    eventType: 'Authentication',
    severity: 'critical',
    sourceIp: '194.26.29.11',
    destIp: '10.0.1.15',
    sourcePort: 54120,
    destPort: 443,
    userName: 'admin_sys',
    hostAsset: 'VPN-GATEWAY-01',
    ruleTriggered: 'Auth.BruteForce.SSH_VPN_Lockout',
    actionTaken: 'Blocked',
    rawPayload: { proto: 'tcp', failures: 34, userAgent: 'Go-http-client/1.1' }
  },
  {
    id: 'EVT-109280',
    timestamp: '2026-10-13 22:38:09 UTC',
    eventType: 'Process',
    severity: 'critical',
    sourceIp: '192.168.10.45',
    destIp: '185.220.101.5',
    sourcePort: 49811,
    destPort: 443,
    userName: 'CORP\\a.morales',
    hostAsset: 'FIN-WKS-042',
    ruleTriggered: 'CobaltStrike.MalleableC2.JitterPattern',
    actionTaken: 'Alerted',
    rawPayload: { process: 'powershell.exe', bytesSent: 1420, bytesRecv: 8900 }
  },
  {
    id: 'EVT-109279',
    timestamp: '2026-10-13 22:35:42 UTC',
    eventType: 'File',
    severity: 'high',
    sourceIp: '192.168.10.82',
    destIp: '192.168.10.82',
    userName: 'CORP\\e.vance',
    hostAsset: 'HR-WKS-014',
    ruleTriggered: 'EDR.SuspiciousFileDrop.TempDirectory',
    actionTaken: 'Quarantined',
    rawPayload: { filePath: 'C:\\Users\\Public\\setup_updater.exe', entropy: 7.91 }
  },
  {
    id: 'EVT-109278',
    timestamp: '2026-10-13 22:31:18 UTC',
    eventType: 'DNS',
    severity: 'high',
    sourceIp: '172.16.50.88',
    destIp: '1.1.1.1',
    sourcePort: 53210,
    destPort: 53,
    userName: 'system',
    hostAsset: 'ENG-LAB-019',
    ruleTriggered: 'Network.DNS.EntropyExfiltration',
    actionTaken: 'Alerted',
    rawPayload: { query: '7a9c8b01e4f2.tunnel-c2.darksync.biz', type: 'TXT' }
  },
  {
    id: 'EVT-109277',
    timestamp: '2026-10-13 22:25:01 UTC',
    eventType: 'Network',
    severity: 'medium',
    sourceIp: '10.20.1.180',
    destIp: '10.20.0.10',
    sourcePort: 49152,
    destPort: 88,
    userName: 'CORP\\scanner_svc',
    hostAsset: 'DEV-LINUX-BUILD04',
    ruleTriggered: 'ActiveDirectory.Kerberos.SprayThreshold',
    actionTaken: 'Alerted',
    rawPayload: { krbError: 'KRB_AP_ERR_BAD_INTEGRITY', cipher: 'AES256' }
  },
  {
    id: 'EVT-109276',
    timestamp: '2026-10-13 22:20:19 UTC',
    eventType: 'Privilege',
    severity: 'critical',
    sourceIp: '10.0.5.22',
    destIp: '10.0.5.22',
    userName: 'svc_backup',
    hostAsset: 'APP-CLUSTER-04',
    ruleTriggered: 'Linux.Sudoers.UnauthorizedEdit',
    actionTaken: 'Blocked',
    rawPayload: { file: '/etc/sudoers.d/backups', diff: 'svc_backup ALL=(ALL) NOPASSWD: ALL' }
  },
  {
    id: 'EVT-109275',
    timestamp: '2026-10-13 22:15:33 UTC',
    eventType: 'Authentication',
    severity: 'low',
    sourceIp: '10.0.2.14',
    destIp: '10.0.0.5',
    userName: 'k.patel',
    hostAsset: 'WKS-MKT-008',
    ruleTriggered: 'Auth.Success.StandardMFA',
    actionTaken: 'Allowed',
    rawPayload: { mfaMethod: 'FIDO2 WebAuthn', status: 'SUCCESS' }
  },
  {
    id: 'EVT-109274',
    timestamp: '2026-10-13 22:10:02 UTC',
    eventType: 'Network',
    severity: 'low',
    sourceIp: '10.0.3.50',
    destIp: '142.250.190.46',
    sourcePort: 51234,
    destPort: 443,
    userName: 'd.ross',
    hostAsset: 'ENG-LAPTOP-12',
    ruleTriggered: 'Egress.WebTraffic.StandardHTTPS',
    actionTaken: 'Allowed',
    rawPayload: { destDomain: 'github.com', category: 'Software Development' }
  }
];

export const MOCK_INCIDENTS: Incident[] = [
  {
    id: 'INC-2026-041',
    title: 'Finance Subnet Cobalt Strike C2 Breach via Spear-Phishing',
    severity: 'critical',
    category: 'Targeted Intrusion / APT',
    status: 'containment',
    assignedInvestigator: 'Sarah Chen (Lead Incident Responder)',
    description: 'An executive spear-phishing email delivered a weaponized LNK payload executing an obfuscated PowerShell loader, establishing command-and-control communication to an external bulletproof VPS. Workstation FIN-WKS-042 isolated; containment active.',
    affectedAssets: ['FIN-WKS-042', 'HR-WKS-014', 'Exchange Online Tenant Mailbox'],
    createdAt: '2026-10-13 14:20:00 UTC',
    updatedAt: '2026-10-13 22:30:00 UTC',
    mitreTactics: ['Initial Access (T1566.002)', 'Execution (T1059.001)', 'Command and Control (T1071.001)', 'Credential Access (T1003.001)'],
    relatedAlertIds: ['ALT-8921', 'ALT-8919', 'ALT-8899'],
    relatedEvidenceIds: ['EVD-0041', 'EVD-0042', 'EVD-0043'],
    relatedPhishingIds: ['PHISH-2026-118'],
    tasks: [
      { id: 'TSK-1', title: 'Network isolation of workstation FIN-WKS-042 via EDR console', completed: true, assignedTo: 'Alex Morgan' },
      { id: 'TSK-2', title: 'Collect live volatile memory dump (RAM) prior to host reboot', completed: true, assignedTo: 'Elena Rostova' },
      { id: 'TSK-3', title: 'Purge weaponized email campaign from all tenant inboxes', completed: true, assignedTo: 'Sarah Chen' },
      { id: 'TSK-4', title: 'Verify domain controller authentication logs for lateral movement', completed: false, assignedTo: 'Marcus Vance' },
      { id: 'TSK-5', title: 'Submit extracted C2 indicators to Threat Intelligence Platform & SIEM blocklist', completed: false, assignedTo: 'Sarah Chen' }
    ],
    timeline: [
      { id: 'TL-1', timestamp: '2026-10-13 14:15:22 UTC', title: 'Malicious Email Received', description: 'Sender "notification-security@login-m365-auth-verify.net" bypassed perimeter filtering.', author: 'Exchange Gateway', type: 'alert' },
      { id: 'TL-2', timestamp: '2026-10-13 14:18:40 UTC', title: 'User Click & Payload Drop', description: 'User clicked credential link and downloaded invoice_scan_q3.iso', author: 'EDR Agent', type: 'alert' },
      { id: 'TL-3', timestamp: '2026-10-13 14:20:00 UTC', title: 'Incident Declared (Severity: Critical)', description: 'Assigned to Sarah Chen. War room established.', author: 'SOC Lead', type: 'status_change' },
      { id: 'TL-4', timestamp: '2026-10-13 15:05:10 UTC', title: 'Host Network Isolated', description: 'Host FIN-WKS-042 isolated via CrowdStrike Falcon API.', author: 'Alex Morgan', type: 'containment' },
      { id: 'TL-5', timestamp: '2026-10-13 16:30:00 UTC', title: 'Forensic RAM Image Captured', description: 'Evidence item EVD-0041 created with SHA-256 validation.', author: 'Elena Rostova', type: 'evidence' }
    ],
    notes: [
      { id: 'NT-1', author: 'Sarah Chen', role: 'Lead IR', timestamp: '2026-10-13 15:30:00 UTC', content: 'Observed process injection into explorer.exe. Threat actor used named pipe \\\\.\\pipe\\msagent_772 for internal IPC.' },
      { id: 'NT-2', author: 'Elena Rostova', role: 'Forensics Specialist', timestamp: '2026-10-13 17:15:00 UTC', content: 'Extracted Cobalt Strike config: Watermark 42099182, malleable profile "jquery-c2", sleep time 45s with 15% jitter.' }
    ],
    finalReport: {
      executiveSummary: 'On October 13, 2026, CyberShield SOC detected and contained a targeted cyber intrusion targeting the Finance department within 45 minutes of initial execution. No confidential corporate records were exfiltrated.',
      rootCause: 'Executive spear-phishing email utilizing newly registered domain with lookalike brand styling and ISO container archive payload.',
      containmentActions: 'Endpoint network quarantine, tenant-wide email purge, C2 destination blocking, Kerberos golden ticket mitigation.',
      lessonsLearned: 'Tighten inbound email gateway filtering rules on recently registered domains (<14 days) and restrict execution of ISO/VHD mounts on unmanaged workstations.',
      completedAt: 'In Progress (Preliminary Phase)',
      leadInvestigator: 'Sarah Chen'
    }
  },
  {
    id: 'INC-2026-039',
    title: 'Distributed Kerberos Password Spraying on Domain Controllers',
    severity: 'high',
    category: 'Credential Access',
    status: 'investigating',
    assignedInvestigator: 'Marcus Vance',
    description: 'Systematic password spraying against 340 corporate Active Directory user accounts originating from compromised internal Linux build server DEV-LINUX-BUILD04.',
    affectedAssets: ['DC-01.corp.internal', 'DEV-LINUX-BUILD04'],
    createdAt: '2026-10-12 18:00:00 UTC',
    updatedAt: '2026-10-13 21:00:00 UTC',
    mitreTactics: ['Credential Access (T1110.003)', 'Discovery (T1087)'],
    relatedAlertIds: ['ALT-8914'],
    relatedEvidenceIds: ['EVD-0039'],
    relatedPhishingIds: [],
    tasks: [
      { id: 'TSK-39-1', title: 'Check DEV-LINUX-BUILD04 SSH auth logs for unauthorized access keys', completed: true, assignedTo: 'Marcus Vance' },
      { id: 'TSK-39-2', title: 'Enforce immediate password reset for 3 accounts with successful logins', completed: true, assignedTo: 'Marcus Vance' },
      { id: 'TSK-39-3', title: 'Audit CI/CD pipeline secrets and GitLab token permissions', completed: false, assignedTo: 'Alex Morgan' }
    ],
    timeline: [
      { id: 'TL-39-1', timestamp: '2026-10-12 18:00:00 UTC', title: 'Spray Attack Detected', description: '140 failed Kerberos pre-auth events flagged.', author: 'SIEM Agent', type: 'alert' }
    ],
    notes: [
      { id: 'NT-39-1', author: 'Marcus Vance', role: 'Security Analyst', timestamp: '2026-10-12 19:40:00 UTC', content: 'Identified rogue python script using Impacket kerbrute running under cron.' }
    ]
  },
  {
    id: 'INC-2026-037',
    title: 'Unauthorized Cloud Storage Bucket Permissions Modification',
    severity: 'medium',
    category: 'Cloud Security / Misconfiguration',
    status: 'resolved',
    assignedInvestigator: 'Elena Rostova',
    description: 'Cloud IAM audit flagged an allUsers read grant applied to storage bucket "corp-billing-archives-2026". Permissions reverted within 8 minutes.',
    affectedAssets: ['gs://corp-billing-archives-2026'],
    createdAt: '2026-10-11 09:12:00 UTC',
    updatedAt: '2026-10-11 10:05:00 UTC',
    mitreTactics: ['Defense Evasion (T1578)', 'Exfiltration (T1537)'],
    relatedAlertIds: [],
    relatedEvidenceIds: ['EVD-0036'],
    relatedPhishingIds: [],
    tasks: [],
    timeline: [],
    notes: []
  }
];

export const MOCK_EVIDENCE_ITEMS: EvidenceItem[] = [
  {
    id: 'EVD-0041',
    filename: 'memdump_FIN-WKS-042_20261013.raw',
    fileType: 'Volatile Memory (RAM)',
    fileSize: '16.4 GB',
    sha256Hash: '9a3f2b87c1042e9a5840dcf91e573bc8a23057e937d6e5a4859d0426189bc441',
    collectionTimestamp: '2026-10-13 16:30:15 UTC',
    collector: 'Elena Rostova',
    collectorEmail: 'e.rostova@cybershield.corp',
    linkedIncidentId: 'INC-2026-041',
    verificationStatus: 'verified',
    storageLocation: 'Secure Vault Bucket: gs://cybershield-evidence-secure/2026/INC-041/raw/',
    collectionNotes: 'Captured using WinPmem v4.0.3 x64 via live triage console. Process list contains hollowed explorer.exe instance.',
    chainOfCustody: [
      { timestamp: '2026-10-13 16:30:15 UTC', actor: 'Elena Rostova', action: 'Acquisition', location: 'FIN-WKS-042 (Direct Memory Dump)', notes: 'Acquisition completed successfully with zero page read errors.' },
      { timestamp: '2026-10-13 16:35:20 UTC', actor: 'Elena Rostova', action: 'Hash Generation', location: 'Triage Workstation SEC-WKS-01', notes: 'SHA-256 hash calculated: 9a3f2b...c441' },
      { timestamp: '2026-10-13 16:42:00 UTC', actor: 'Elena Rostova', action: 'Vault Deposit', location: 'CyberShield Encrypted Evidence Storage', notes: 'Enforced AES-256 GCM envelope encryption.' },
      { timestamp: '2026-10-13 19:10:00 UTC', actor: 'Sarah Chen', action: 'Integrity Verification', location: 'Forensic Lab Sandbox', notes: 'Computed SHA-256 matches initial collection baseline.' }
    ]
  },
  {
    id: 'EVD-0042',
    filename: 'network_capture_pcap_FIN-WKS-042.pcapng',
    fileType: 'Packet Capture (PCAP)',
    fileSize: '412.8 MB',
    sha256Hash: '4f88e1a6730590c25a8183cf9e30a7d9b5413f9c67e8912d8a01104e768192a0',
    collectionTimestamp: '2026-10-13 15:45:00 UTC',
    collector: 'Alex Morgan',
    collectorEmail: 'a.morgan@cybershield.corp',
    linkedIncidentId: 'INC-2026-041',
    verificationStatus: 'verified',
    storageLocation: 'Secure Vault Bucket: gs://cybershield-evidence-secure/2026/INC-041/pcap/',
    collectionNotes: 'Egress switch port mirror capture recording outbound beaconing packets to foreign IP 185.220.101.5.',
    chainOfCustody: [
      { timestamp: '2026-10-13 15:45:00 UTC', actor: 'Alex Morgan', action: 'Acquisition', location: 'Switch SPAN Port SW-CORE-02', notes: 'Filtered on IP 192.168.10.45.' },
      { timestamp: '2026-10-13 15:50:00 UTC', actor: 'Alex Morgan', action: 'Vault Deposit', location: 'Evidence Vault', notes: 'Stored with immutable append-only flag.' }
    ]
  },
  {
    id: 'EVD-0043',
    filename: 'dropped_payload_invoice_scan.iso',
    fileType: 'Disk Image / Archive',
    fileSize: '1.8 MB',
    sha256Hash: 'e7c2f019894e21a8d052a37b1274e6f4770142981b2ef0778c18742b65f12e89',
    collectionTimestamp: '2026-10-13 14:40:10 UTC',
    collector: 'Sarah Chen',
    collectorEmail: 's.chen@cybershield.corp',
    linkedIncidentId: 'INC-2026-041',
    verificationStatus: 'verified',
    storageLocation: 'Secure Vault Bucket: gs://cybershield-evidence-secure/2026/INC-041/samples/',
    collectionNotes: 'Weaponized ISO extracted from recipient email attachment quarantine. Contains disguised .LNK shortcut targeting PowerShell.',
    chainOfCustody: [
      { timestamp: '2026-10-13 14:40:10 UTC', actor: 'Sarah Chen', action: 'Acquisition', location: 'Exchange Quarantine API', notes: 'Extracted sample for reverse engineering.' }
    ]
  },
  {
    id: 'EVD-0039',
    filename: 'auth_log_DEV-LINUX-BUILD04.tar.gz',
    fileType: 'Compressed Audit Logs',
    fileSize: '89.2 MB',
    sha256Hash: '2b4c6e801934ef0812759acbb30091841e2479f67a80b12cd9e8011244fa1290',
    collectionTimestamp: '2026-10-12 19:15:00 UTC',
    collector: 'Marcus Vance',
    collectorEmail: 'm.vance@cybershield.corp',
    linkedIncidentId: 'INC-2026-039',
    verificationStatus: 'verified',
    storageLocation: 'gs://cybershield-evidence-secure/2026/INC-039/logs/',
    collectionNotes: 'Complete /var/log directory archive including auditd, secure, and journalctl exports.',
    chainOfCustody: [
      { timestamp: '2026-10-12 19:15:00 UTC', actor: 'Marcus Vance', action: 'Acquisition', location: 'DEV-LINUX-BUILD04', notes: 'Collected via read-only SSH bastion.' }
    ]
  },
  {
    id: 'EVD-0036',
    filename: 'gcp_cloudtrail_audit_records.json',
    fileType: 'Structured Cloud Logs',
    fileSize: '14.5 MB',
    sha256Hash: '5e812f94b1029c784918e0019234ba0918237e19273645fe810293847561a0bc',
    collectionTimestamp: '2026-10-11 09:40:00 UTC',
    collector: 'Elena Rostova',
    collectorEmail: 'e.rostova@cybershield.corp',
    linkedIncidentId: 'INC-2026-037',
    verificationStatus: 'verified',
    storageLocation: 'gs://cybershield-evidence-secure/2026/INC-037/cloud/',
    collectionNotes: 'Filtered Cloud Audit Logs recording storage.setIamPermissions RPC invocation.',
    chainOfCustody: [
      { timestamp: '2026-10-11 09:40:00 UTC', actor: 'Elena Rostova', action: 'Acquisition', location: 'Google Cloud Log Router', notes: 'Verified cryptographically signed export.' }
    ]
  }
];

export const MOCK_PHISHING_ANALYSES: PhishingAnalysis[] = [
  {
    id: 'PHISH-2026-118',
    sender: 'notification-security@login-m365-auth-verify.net',
    subject: 'URGENT: Microsoft 365 Password Expiration in 24 Hours',
    body: 'Dear Valued Employee,\n\nYour organization email password is set to expire in 24 hours pursuant to the corporate cybersecurity policy. Failure to verify will result in immediate termination of email access.\n\nPlease authenticate immediately to keep your current password:\nhttps://login-m365-auth-verify.net/auth/session/token?u=9482\n\nIT Support Operations Desk\nCorporate Information Security',
    headers: 'Received: from mail.login-m365-auth-verify.net (194.36.189.24)\nDKIM-Signature: v=1; a=rsa-sha256; d=login-m365-auth-verify.net; s=default;\nAuthentication-Results: spf=softfail (sender IP is 194.36.189.24) smtp.mailfrom=notification-security@login-m365-auth-verify.net; dkim=fail; dmarc=reject',
    url: 'https://login-m365-auth-verify.net/auth/session/token?u=9482',
    riskScore: 94,
    riskClassification: 'malicious',
    confidence: 99,
    indicators: [
      { category: 'Domain Typo-Squatting', detail: 'Lookalike domain registered 2 days ago imitating Microsoft 365 brand.', severity: 'critical' },
      { category: 'Authentication Failure', detail: 'SPF SoftFail, DKIM signature verification failed, DMARC policy rejected.', severity: 'critical' },
      { category: 'Psychological Coercion', detail: 'Extreme artificial urgency ("24 hours", "termination of email access").', severity: 'high' },
      { category: 'Credential Harvesting Link', detail: 'Embedded hyperlink redirects through reverse-proxy credential harvester.', severity: 'critical' }
    ],
    senderObservations: [
      'Domain login-m365-auth-verify.net was created on 2026-10-11 (Age: 48 hours)',
      'Registrar: NameCheap, Privacy protected via WithheldforPrivacy',
      'Origin Mail Server IP 194.36.189.24 located in Netherlands (known bulletproof hosting provider)'
    ],
    urlObservations: [
      'Target URL mimics standard Azure AD / Entra ID login screen',
      'Employs Evilginx2 reverse-proxy framework capable of intercepting session tokens and bypassing TOTP MFA',
      'Target endpoint contains obfuscated base64 user tracking parameter'
    ],
    urgencySignals: [
      'Urgency score: 9.8/10 (Threat of service disruption)',
      'Authority impersonation score: 9.5/10 (IT Support Operations Desk)'
    ],
    recommendedActions: [
      'Block domain login-m365-auth-verify.net across all secure email gateways',
      'Purge all delivered instances of Message-ID <20261013141522.9482@login-m365-auth-verify.net> across mailboxes',
      'Revoke active refresh tokens and initiate password reset for user e.vance@company.com',
      'Submit URL to Google Safe Browsing and Microsoft SmartScreen feeds'
    ],
    aiExplanation: 'This email is a high-confidence weaponized spear-phishing campaign specifically constructed for adversary-in-the-middle (AiTM) credential and session token theft. The domain is brand-new, fails standard email authentication headers, and utilizes urgent coercive language to compel immediate interaction.',
    timestamp: '2026-10-13 14:22:00 UTC',
    analyzedBy: 'CyberShield AI PhishEngine v4.2',
    linkedIncidentId: 'INC-2026-041'
  },
  {
    id: 'PHISH-2026-117',
    sender: 'billing-update@dhl-tracking-express-intl.cc',
    subject: 'Package Exception: Pending Customs Clearance Fee ($2.40)',
    body: 'Your international courier shipment #DHL-99214-US is currently held at regional customs due to unpaid duty taxes of $2.40. Please update your payment card details within 12 hours.\n\nVerify Tracking & Release Shipment:\nhttp://dhl-clearance-secure-pay.cc/pay/track?id=99214',
    url: 'http://dhl-clearance-secure-pay.cc/pay/track?id=99214',
    riskScore: 88,
    riskClassification: 'malicious',
    confidence: 96,
    indicators: [
      { category: 'Brand Impersonation', detail: 'Unauthorized use of DHL logistics trademark and visual styling.', severity: 'high' },
      { category: 'Financial Fraud', detail: 'Credit card exfiltration gateway disguised as micro-customs fee.', severity: 'critical' },
      { category: 'Insecure Transport', detail: 'HTTP plain-text link for alleged payment transaction.', severity: 'high' }
    ],
    senderObservations: ['Sender domain registered 5 days ago in Russia (.cc TLD)'],
    urlObservations: ['Unencrypted payment form designed to harvest CVV and billing address'],
    urgencySignals: ['12-hour deadline to prevent package destruction'],
    recommendedActions: ['Block domain *.dhl-tracking-express-intl.cc', 'Add IP to edge web filter blocklist'],
    aiExplanation: 'Commodity consumer smishing/phishing attack exploiting expected package deliveries to harvest banking details.',
    timestamp: '2026-10-13 11:05:00 UTC',
    analyzedBy: 'CyberShield AI PhishEngine v4.2'
  },
  {
    id: 'PHISH-2026-115',
    sender: 'it-alerts@service.corp.internal',
    subject: 'Scheduled Maintenance: Gitlab CI/CD Runners Sunday 02:00 UTC',
    body: 'Hi Team,\n\nPlease be advised that our internal GitLab CI/CD runner cluster will undergo scheduled kernel security patching this Sunday between 02:00 and 04:00 UTC. Pipeline jobs queued during this window will automatically resume.\n\nDocumentation: https://wiki.corp.internal/ops/maintenance-october',
    url: 'https://wiki.corp.internal/ops/maintenance-october',
    riskScore: 4,
    riskClassification: 'safe',
    confidence: 98,
    indicators: [
      { category: 'Authentication Pass', detail: 'Internal corporate domain with valid SPF and DKIM signatures.', severity: 'low' }
    ],
    senderObservations: ['Verified internal mail relay 10.0.0.25', 'Valid DMARC alignment'],
    urlObservations: ['Destination resolves to internal corporate knowledge base on private RFC1918 IP'],
    urgencySignals: ['No urgent deadlines or threats; informational tone'],
    recommendedActions: ['No defensive action necessary. Email is legitimate internal communication.'],
    aiExplanation: 'Legitimate internal operational notice with aligned cryptographic signatures and internal link destinations.',
    timestamp: '2026-10-12 16:30:00 UTC',
    analyzedBy: 'CyberShield AI PhishEngine v4.2'
  }
];

export const MOCK_DETECTION_RULES: DetectionRule[] = [
  {
    id: 'RULE-101',
    name: 'Cobalt Strike Malleable C2 Jitter Pattern',
    category: 'Malware / C2',
    severity: 'critical',
    enabled: true,
    triggersCount: 14,
    falsePositiveRate: '0.4%',
    description: 'Detects periodic outbound HTTPS communication with jitter variance between 10% and 25% characteristic of Cobalt Strike teamservers.',
    queryLogic: 'index=network proto=https | stats count, stdev(interval) by src_ip, dest_ip | where count > 20 AND stdev(interval) < 5'
  },
  {
    id: 'RULE-102',
    name: 'Active Directory Kerberos Password Spraying',
    category: 'Authentication',
    severity: 'high',
    enabled: true,
    triggersCount: 48,
    falsePositiveRate: '1.2%',
    description: 'Alerts when single workstation attempts Kerberos pre-authentication against more than 30 distinct user accounts in under 2 minutes.',
    queryLogic: 'EventID=4768 Status=0x18 | bucket _time span=2m | stats dc(TargetUserName) as targets by IpAddress | where targets > 30'
  },
  {
    id: 'RULE-103',
    name: 'Suspicious LSASS Process Memory Access',
    category: 'Privilege Escalation',
    severity: 'critical',
    enabled: true,
    triggersCount: 6,
    falsePositiveRate: '0.1%',
    description: 'Identifies non-system processes requesting PROCESS_VM_READ access masks on the Local Security Authority Subsystem Service (LSASS).',
    queryLogic: 'EventID=10 TargetImage="*\\lsass.exe" GrantedAccess="0x10" NOT SourceImage IN ("*\\MsMpEng.exe", "*\\csagent.exe")'
  },
  {
    id: 'RULE-104',
    name: 'DNS Tunneling Entropy Anomaly',
    category: 'Exfiltration',
    severity: 'high',
    enabled: true,
    triggersCount: 22,
    falsePositiveRate: '2.8%',
    description: 'Monitors DNS request streams for subdomains containing high Shannon entropy scores (>4.5) indicative of encoded data exfiltration.',
    queryLogic: 'index=dns query_type IN ("TXT", "NULL") | eval entropy=shannon(subdomain) | where entropy > 4.5'
  },
  {
    id: 'RULE-105',
    name: 'Impossible Travel Velocity Threshold',
    category: 'Identity',
    severity: 'medium',
    enabled: true,
    triggersCount: 31,
    falsePositiveRate: '4.5%',
    description: 'Flags user authentication events from geographic regions physically impossible to reach given time elapsed since prior login.',
    queryLogic: 'index=idp event=login_success | streamstats current=f window=1 last(lat) as prev_lat, last(lon) as prev_lon | where distance_km / time_diff_hrs > 900'
  }
];

export const MOCK_ACTIVITY_FEED: ActivityFeedItem[] = [
  {
    id: 'ACT-01',
    title: 'Suspicious C2 Beaconing Alert Created',
    description: 'Host FIN-WKS-042 triggered Cobalt Strike beaconing signature (ALT-8921).',
    timestamp: '15 mins ago',
    type: 'alert',
    severity: 'critical'
  },
  {
    id: 'ACT-02',
    title: 'AI Phishing Analysis Completed',
    description: 'Executive phishing email analyzed with 94/100 risk score. Quarantined.',
    timestamp: '32 mins ago',
    type: 'phishing',
    severity: 'critical'
  },
  {
    id: 'ACT-03',
    title: 'Incident INC-2026-041 Assigned',
    description: 'Lead responder Sarah Chen assigned to Finance Subnet intrusion case.',
    timestamp: '1 hour ago',
    type: 'incident',
    severity: 'high'
  },
  {
    id: 'ACT-04',
    title: 'Forensic RAM Evidence File Deposited',
    description: 'memdump_FIN-WKS-042_20261013.raw (16.4 GB) checked into vault.',
    timestamp: '2 hours ago',
    type: 'evidence',
    severity: 'medium'
  },
  {
    id: 'ACT-05',
    title: 'Evidence Integrity Hash Re-Verified',
    description: 'SHA-256 checksum matched baseline: 9a3f2b...c441 (Zero tampering detected).',
    timestamp: '3 hours ago',
    type: 'evidence',
    severity: 'low'
  }
];

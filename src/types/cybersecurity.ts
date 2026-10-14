/**
 * CyberShield AI — TypeScript Type Definitions
 */

export type SeverityLevel = 'critical' | 'high' | 'medium' | 'low' | 'info';

export type IncidentStatus = 'new' | 'investigating' | 'containment' | 'resolved' | 'closed';

export type AlertStatus = 'open' | 'investigating' | 'acknowledged' | 'resolved' | 'dismissed';

export type PhishingClassification = 'malicious' | 'suspicious' | 'safe' | 'inconclusive';

export type VerificationStatus = 'verified' | 'pending' | 'mismatch';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  role: string;
  organization?: string;
  lastLogin?: string;
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  eventType: 'Authentication' | 'Network' | 'File' | 'Process' | 'DNS' | 'Privilege';
  severity: SeverityLevel;
  sourceIp: string;
  destIp: string;
  sourcePort?: number;
  destPort?: number;
  userName: string;
  hostAsset: string;
  ruleTriggered: string;
  actionTaken: 'Blocked' | 'Alerted' | 'Allowed' | 'Quarantined';
  rawPayload: Record<string, any>;
}

export interface Alert {
  id: string;
  title: string;
  severity: SeverityLevel;
  sourceIp: string;
  destIp: string;
  category: 'Phishing' | 'Authentication' | 'Malware' | 'Lateral Movement' | 'Exfiltration' | 'DDoS' | 'Privilege Escalation';
  timestamp: string;
  assignedAnalyst: string;
  status: AlertStatus;
  description: string;
  mitreTactic: string;
  mitreTechniqueId: string;
  affectedAsset: string;
  confidenceScore: number;
  detectionRule: string;
  recommendedSteps: string[];
  rawTelemetry?: Record<string, any>;
  linkedIncidentId?: string;
  userId?: string;
}

export interface IncidentTask {
  id: string;
  title: string;
  completed: boolean;
  assignedTo: string;
  dueDate?: string;
}

export interface IncidentTimelineEntry {
  id: string;
  timestamp: string;
  title: string;
  description: string;
  author: string;
  type: 'alert' | 'evidence' | 'containment' | 'note' | 'status_change';
}

export interface IncidentNote {
  id: string;
  author: string;
  role: string;
  timestamp: string;
  content: string;
}

export interface Incident {
  id: string;
  title: string;
  severity: SeverityLevel;
  category: string;
  status: IncidentStatus;
  assignedInvestigator: string;
  description: string;
  affectedAssets: string[];
  createdAt: string;
  updatedAt: string;
  mitreTactics: string[];
  tasks: IncidentTask[];
  timeline: IncidentTimelineEntry[];
  notes: IncidentNote[];
  relatedAlertIds: string[];
  relatedEvidenceIds: string[];
  relatedPhishingIds: string[];
  finalReport?: {
    executiveSummary: string;
    rootCause: string;
    containmentActions: string;
    lessonsLearned: string;
    completedAt: string;
    leadInvestigator: string;
  };
  userId?: string;
}

export interface PhishingAnalysis {
  id: string;
  sender: string;
  subject: string;
  body: string;
  headers?: string;
  url?: string;
  riskScore: number; // 0 to 100
  riskClassification: PhishingClassification;
  confidence: number; // percentage
  indicators: {
    category: string;
    detail: string;
    severity: SeverityLevel;
  }[];
  senderObservations: string[];
  urlObservations: string[];
  urgencySignals: string[];
  recommendedActions: string[];
  aiExplanation: string;
  timestamp: string;
  analyzedBy?: string;
  linkedIncidentId?: string;
  userId?: string;
}

export interface CustodyRecord {
  timestamp: string;
  actor: string;
  action: string;
  location: string;
  notes: string;
}

export interface EvidenceItem {
  id: string;
  filename: string;
  fileType: string;
  fileSize: string;
  sha256Hash: string;
  collectionTimestamp: string;
  collector: string;
  collectorEmail: string;
  linkedIncidentId: string;
  verificationStatus: VerificationStatus;
  storageLocation: string;
  collectionNotes: string;
  chainOfCustody: CustodyRecord[];
  userId?: string;
}

export interface DetectionRule {
  id: string;
  name: string;
  category: string;
  severity: SeverityLevel;
  enabled: boolean;
  triggersCount: number;
  falsePositiveRate: string;
  description: string;
  queryLogic: string;
}

export interface ActivityFeedItem {
  id: string;
  title: string;
  description: string;
  timestamp: string;
  type: 'alert' | 'phishing' | 'incident' | 'evidence' | 'system';
  severity?: SeverityLevel;
}

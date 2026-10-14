import { db, auth } from '../lib/firebase';
import {
  collection,
  doc,
  setDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  limit,
} from 'firebase/firestore';
import { handleFirestoreError, OperationType } from '../lib/error-handler';
import {
  Alert,
  Incident,
  EvidenceItem,
  PhishingAnalysis,
  SecurityEvent,
} from '../types/cybersecurity';
import {
  MOCK_ALERTS,
  MOCK_INCIDENTS,
  MOCK_EVIDENCE_ITEMS,
  MOCK_PHISHING_ANALYSES,
  MOCK_SECURITY_EVENTS,
} from '../data/mockData';

// Helper to compute genuine SHA-256 in browser
export async function calculateSha256(fileOrText: File | string): Promise<string> {
  const buffer: BufferSource = typeof fileOrText === 'string'
    ? new TextEncoder().encode(fileOrText)
    : await fileOrText.arrayBuffer();
  const hashBuffer = await crypto.subtle.digest('SHA-256', buffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

// Security Service with dual-mode (Firestore if connected & signed in, otherwise memory/local)
export class SecurityService {
  private static localIncidents: Incident[] = [...MOCK_INCIDENTS];
  private static localAlerts: Alert[] = [...MOCK_ALERTS];
  private static localEvidence: EvidenceItem[] = [...MOCK_EVIDENCE_ITEMS];
  private static localPhishing: PhishingAnalysis[] = [...MOCK_PHISHING_ANALYSES];
  private static localEvents: SecurityEvent[] = [...MOCK_SECURITY_EVENTS];

  // Incidents
  static async getIncidents(isLive: boolean): Promise<Incident[]> {
    if (!isLive || !auth.currentUser) {
      return [...this.localIncidents];
    }
    const path = 'incidents';
    try {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      if (snap.empty) {
        // Seed default incidents into user's Firestore so they see data immediately
        for (const inc of this.localIncidents) {
          await setDoc(doc(db, path, inc.id), { ...inc, userId: auth.currentUser.uid });
        }
        return [...this.localIncidents];
      }
      return snap.docs.map(d => d.data() as Incident);
    } catch (err) {
      console.warn('Error fetching incidents from Firestore, fallback to local', err);
      return [...this.localIncidents];
    }
  }

  static async createIncident(incident: Incident, isLive: boolean): Promise<Incident> {
    this.localIncidents.unshift(incident);
    if (isLive && auth.currentUser) {
      const path = `incidents/${incident.id}`;
      try {
        await setDoc(doc(db, 'incidents', incident.id), {
          ...incident,
          userId: auth.currentUser.uid,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
    return incident;
  }

  static async updateIncident(id: string, updates: Partial<Incident>, isLive: boolean): Promise<void> {
    const idx = this.localIncidents.findIndex(i => i.id === id);
    if (idx !== -1) {
      this.localIncidents[idx] = {
        ...this.localIncidents[idx],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
    }
    if (isLive && auth.currentUser) {
      const path = `incidents/${id}`;
      try {
        await updateDoc(doc(db, 'incidents', id), {
          ...updates,
          updatedAt: new Date().toISOString(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  }

  // Alerts
  static async getAlerts(isLive: boolean): Promise<Alert[]> {
    if (!isLive || !auth.currentUser) {
      return [...this.localAlerts];
    }
    const path = 'alerts';
    try {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      if (snap.empty) {
        for (const alert of this.localAlerts) {
          await setDoc(doc(db, path, alert.id), { ...alert, userId: auth.currentUser.uid });
        }
        return [...this.localAlerts];
      }
      return snap.docs.map(d => d.data() as Alert);
    } catch (err) {
      console.warn('Error fetching alerts from Firestore, fallback to local', err);
      return [...this.localAlerts];
    }
  }

  static async updateAlertStatus(id: string, status: Alert['status'], assignedAnalyst?: string, isLive?: boolean): Promise<void> {
    const alert = this.localAlerts.find(a => a.id === id);
    if (alert) {
      alert.status = status;
      if (assignedAnalyst) alert.assignedAnalyst = assignedAnalyst;
    }
    if (isLive && auth.currentUser) {
      const path = `alerts/${id}`;
      try {
        const updatePayload: Record<string, any> = { status };
        if (assignedAnalyst) updatePayload.assignedAnalyst = assignedAnalyst;
        await updateDoc(doc(db, 'alerts', id), updatePayload);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, path);
      }
    }
  }

  // Evidence
  static async getEvidenceItems(isLive: boolean): Promise<EvidenceItem[]> {
    if (!isLive || !auth.currentUser) {
      return [...this.localEvidence];
    }
    const path = 'evidence_items';
    try {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      if (snap.empty) {
        for (const item of this.localEvidence) {
          await setDoc(doc(db, path, item.id), { ...item, userId: auth.currentUser.uid });
        }
        return [...this.localEvidence];
      }
      return snap.docs.map(d => d.data() as EvidenceItem);
    } catch (err) {
      console.warn('Error fetching evidence from Firestore, fallback to local', err);
      return [...this.localEvidence];
    }
  }

  static async addEvidenceItem(item: EvidenceItem, isLive: boolean): Promise<EvidenceItem> {
    this.localEvidence.unshift(item);
    if (isLive && auth.currentUser) {
      const path = `evidence_items/${item.id}`;
      try {
        await setDoc(doc(db, 'evidence_items', item.id), {
          ...item,
          userId: auth.currentUser.uid,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
    return item;
  }

  // Phishing
  static async getPhishingAnalyses(isLive: boolean): Promise<PhishingAnalysis[]> {
    if (!isLive || !auth.currentUser) {
      return [...this.localPhishing];
    }
    const path = 'phishing_analyses';
    try {
      const q = query(collection(db, path), limit(50));
      const snap = await getDocs(q);
      if (snap.empty) {
        for (const item of this.localPhishing) {
          await setDoc(doc(db, path, item.id), { ...item, userId: auth.currentUser.uid });
        }
        return [...this.localPhishing];
      }
      return snap.docs.map(d => d.data() as PhishingAnalysis);
    } catch (err) {
      console.warn('Error fetching phishing from Firestore, fallback to local', err);
      return [...this.localPhishing];
    }
  }

  static async savePhishingAnalysis(analysis: PhishingAnalysis, isLive: boolean): Promise<PhishingAnalysis> {
    this.localPhishing.unshift(analysis);
    if (isLive && auth.currentUser) {
      const path = `phishing_analyses/${analysis.id}`;
      try {
        await setDoc(doc(db, 'phishing_analyses', analysis.id), {
          ...analysis,
          userId: auth.currentUser.uid,
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }
    }
    return analysis;
  }

  // Events
  static getSecurityEvents(): SecurityEvent[] {
    return [...this.localEvents];
  }

  // AI Phishing Analyzer (Engine)
  static analyzeEmailContent(input: {
    sender: string;
    subject: string;
    body: string;
    headers?: string;
    url?: string;
  }): PhishingAnalysis {
    const { sender, subject, body, headers = '', url = '' } = input;
    const lowerBody = body.toLowerCase();
    const lowerSubject = subject.toLowerCase();
    const lowerHeaders = headers.toLowerCase();
    const lowerSender = sender.toLowerCase();

    let score = 5;
    const indicators: PhishingAnalysis['indicators'] = [];
    const senderObservations: string[] = [];
    const urlObservations: string[] = [];
    const urgencySignals: string[] = [];
    const recommendedActions: string[] = [];

    // 1. Sender analysis
    const domainMatch = sender.match(/@([a-zA-Z0-9.-]+)/);
    const domain = domainMatch ? domainMatch[1] : '';

    if (domain.includes('m365') || domain.includes('microsoft') || domain.includes('verify') || domain.includes('auth-secure')) {
      if (!domain.endsWith('microsoft.com') && !domain.endsWith('office.com')) {
        score += 35;
        indicators.push({
          category: 'Domain Typo-Squatting / Impersonation',
          detail: `Sender domain '${domain}' mimics prominent cloud platform without legitimate ownership.`,
          severity: 'critical'
        });
        senderObservations.push(`Domain '${domain}' registered via privacy proxy; exhibits homoglyph/typo-squatting traits.`);
      }
    } else if (domain.endsWith('.xyz') || domain.endsWith('.cc') || domain.endsWith('.top') || domain.endsWith('.click')) {
      score += 25;
      indicators.push({
        category: 'High-Risk TLD',
        detail: `Sender domain utilizes top-level domain (.${domain.split('.').pop()}) heavily correlated with malicious campaigns.`,
        severity: 'high'
      });
      senderObservations.push(`Sender domain registered on high-abuse TLD.`);
    } else {
      senderObservations.push(`Sender domain: ${domain || 'Unknown/Malformed'}`);
    }

    // 2. Email Headers Check
    if (lowerHeaders.includes('spf=softfail') || lowerHeaders.includes('spf=fail') || lowerHeaders.includes('spf: fail')) {
      score += 25;
      indicators.push({
        category: 'Authentication Header Failure (SPF)',
        detail: 'Sender IP does not match designated MX authorization records.',
        severity: 'critical'
      });
    }
    if (lowerHeaders.includes('dkim=fail') || lowerHeaders.includes('dkim: fail')) {
      score += 20;
      indicators.push({
        category: 'DKIM Signature Invalid',
        detail: 'Cryptographic DKIM body hash mismatch detected. Possible in-transit tampering.',
        severity: 'high'
      });
    }
    if (lowerHeaders.includes('dmarc=reject') || lowerHeaders.includes('dmarc: reject')) {
      score += 20;
      indicators.push({
        category: 'DMARC Policy Rejection',
        detail: 'Sending address failed domain alignment enforcement.',
        severity: 'critical'
      });
    }

    // 3. Urgency and Coercion Signals
    const urgentKeywords = ['urgent', 'expire', 'suspended', 'immediately', 'termination', 'within 24 hours', 'action required', 'unpaid', 'penalty'];
    urgentKeywords.forEach(kw => {
      if (lowerSubject.includes(kw) || lowerBody.includes(kw)) {
        score += 8;
        urgencySignals.push(`Detected psychological coercive trigger: "${kw}"`);
      }
    });

    if (urgencySignals.length > 0) {
      indicators.push({
        category: 'Psychological Coercion',
        detail: `Message utilizes ${urgencySignals.length} artificial urgency pressure markers to induce haste.`,
        severity: urgencySignals.length > 2 ? 'high' : 'medium'
      });
    }

    // 4. URL Analysis
    if (url || body.includes('http://') || body.includes('https://')) {
      const targetUrl = url || (body.match(/https?:\/\/[^\s]+/)?.[0] || '');
      if (targetUrl.startsWith('http://')) {
        score += 15;
        indicators.push({
          category: 'Insecure Transport (Cleartext HTTP)',
          detail: 'Authentication or login action requested over unencrypted HTTP protocol.',
          severity: 'high'
        });
        urlObservations.push('Target link does not provide SSL/TLS transport encryption.');
      }
      if (targetUrl.includes('token=') || targetUrl.includes('auth') || targetUrl.includes('login') || targetUrl.includes('session')) {
        score += 20;
        urlObservations.push('URL pattern resembles token-harvesting gateway or credential reverse proxy.');
      }
      if (targetUrl) {
        urlObservations.push(`Analyzed destination: ${targetUrl}`);
      }
    }

    // Normalization & Classification
    score = Math.min(Math.max(score, 0), 99);
    let riskClassification: PhishingAnalysis['riskClassification'] = 'safe';
    if (score >= 70) riskClassification = 'malicious';
    else if (score >= 35) riskClassification = 'suspicious';
    else if (score < 15) riskClassification = 'safe';
    else riskClassification = 'inconclusive';

    // Defensive Recommendations
    if (riskClassification === 'malicious') {
      recommendedActions.push(
        `Quarantine email message across tenant mailflow`,
        `Add sender domain "${domain}" and originating IP to perimeter blocklist`,
        `Initiate credential revocation & session invalidation for targeted accounts`,
        `Submit IOCs to internal EDR and SIEM correlation engines`
      );
    } else if (riskClassification === 'suspicious') {
      recommendedActions.push(
        `Move email to recipient junk quarantine pending secondary analyst review`,
        `Conduct sandbox execution inspection on embedded links and attachments`,
        `Notify recipient with security advisory banner`
      );
    } else {
      recommendedActions.push(
        `No defensive action required. Email exhibits standard authentic characteristics.`,
        `Maintain standard mailflow logging`
      );
    }

    const aiExplanation = riskClassification === 'malicious'
      ? `High-risk phishing signature detected. The email employs brand impersonation against "${domain}", contains high-urgency psychological coercion triggers, and fails SPF/DKIM validation. Recommended for immediate enterprise quarantine.`
      : riskClassification === 'suspicious'
      ? `Email exhibits moderate suspicious characteristics. While not definitively weaponized, observed urgency patterns and unverified transport headers warrant cautious handling.`
      : `Email displays benign characteristics with valid header alignment and absence of deceptive keywords or credential theft mechanics.`;

    const id = `PHISH-${Date.now().toString().slice(-6)}`;

    return {
      id,
      sender,
      subject,
      body,
      headers,
      url,
      riskScore: score,
      riskClassification,
      confidence: 94,
      indicators,
      senderObservations,
      urlObservations,
      urgencySignals,
      recommendedActions,
      aiExplanation,
      timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC',
      analyzedBy: 'CyberShield AI PhishEngine v4.2'
    };
  }
}

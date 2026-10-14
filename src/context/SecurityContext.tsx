import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  Alert,
  Incident,
  EvidenceItem,
  PhishingAnalysis,
  SecurityEvent,
  UserProfile,
} from '../types/cybersecurity';
import { SecurityService } from '../services/securityService';
import { auth, googleAuthProvider, testConnection } from '../lib/firebase';
import {
  signInWithPopup,
  signOut as fbSignOut,
  onAuthStateChanged,
  User as FirebaseUser,
} from 'firebase/auth';

export type NavTab =
  | 'overview'
  | 'soc'
  | 'events'
  | 'alerts'
  | 'phishing'
  | 'incident'
  | 'forensics'
  | 'evidence'
  | 'assistant'
  | 'reports'
  | 'integrations'
  | 'users'
  | 'settings';

export interface ToastMessage {
  id: string;
  type: 'success' | 'warning' | 'error' | 'info';
  title: string;
  message: string;
}

interface SecurityContextType {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  // Live vs Demo
  isDemoMode: boolean;
  setIsDemoMode: (val: boolean) => void;
  firebaseConnected: boolean;
  // Auth
  currentUser: UserProfile | null;
  rawFirebaseUser: FirebaseUser | null;
  signInWithGoogle: () => Promise<void>;
  signOut: () => Promise<void>;
  // Global filters
  dateRange: '24h' | '7d' | '30d' | '90d';
  setDateRange: (range: '24h' | '7d' | '30d' | '90d') => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (open: boolean) => void;
  // Data Collections
  alerts: Alert[];
  incidents: Incident[];
  evidenceItems: EvidenceItem[];
  phishingAnalyses: PhishingAnalysis[];
  securityEvents: SecurityEvent[];
  // Selected items for drawers/modals
  selectedAlert: Alert | null;
  setSelectedAlert: (alert: Alert | null) => void;
  selectedIncident: Incident | null;
  setSelectedIncident: (incident: Incident | null) => void;
  selectedEvidence: EvidenceItem | null;
  setSelectedEvidence: (evidence: EvidenceItem | null) => void;
  // Actions
  updateAlertStatus: (id: string, status: Alert['status'], assignedAnalyst?: string) => Promise<void>;
  createIncident: (incident: Incident) => Promise<void>;
  updateIncident: (id: string, updates: Partial<Incident>) => Promise<void>;
  addEvidenceItem: (item: EvidenceItem) => Promise<void>;
  addPhishingAnalysis: (analysis: PhishingAnalysis) => Promise<void>;
  // Notifications & Toasts
  notifications: Array<{ id: string; title: string; time: string; read: boolean; type: string }>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  toasts: ToastMessage[];
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  removeToast: (id: string) => void;
  // Refresh
  reloadData: () => Promise<void>;
  isLoading: boolean;
}

const SecurityContext = createContext<SecurityContextType | undefined>(undefined);

export const SecurityProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeTab, setActiveTab] = useState<NavTab>('overview');
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [firebaseConnected, setFirebaseConnected] = useState<boolean>(false);
  const [dateRange, setDateRange] = useState<'24h' | '7d' | '30d' | '90d'>('24h');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  // User state
  const [rawFirebaseUser, setRawFirebaseUser] = useState<FirebaseUser | null>(null);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>({
    uid: 'analyst-local-01',
    email: '240171601114@crescent.education',
    displayName: 'Chief Cyber Architect',
    role: 'Lead Threat Hunter & SOC Commander',
  });

  // Entities
  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [evidenceItems, setEvidenceItems] = useState<EvidenceItem[]>([]);
  const [phishingAnalyses, setPhishingAnalyses] = useState<PhishingAnalysis[]>([]);
  const [securityEvents, setSecurityEvents] = useState<SecurityEvent[]>([]);

  // Selected drawers
  const [selectedAlert, setSelectedAlert] = useState<Alert | null>(null);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [selectedEvidence, setSelectedEvidence] = useState<EvidenceItem | null>(null);

  // Notifications
  const [notifications, setNotifications] = useState([
    { id: 'notif-1', title: 'High-severity C2 Beaconing Alert in Finance Subnet', time: '10m ago', read: false, type: 'critical' },
    { id: 'notif-2', title: 'New Spear-Phishing campaign reported targeting C-level', time: '35m ago', read: false, type: 'warning' },
    { id: 'notif-3', title: 'Forensic RAM dump EVD-0041 verified against SHA-256 hash', time: '2h ago', read: true, type: 'info' },
    { id: 'notif-4', title: 'Pass-the-hash detection rule triggered on DC-01', time: '4h ago', read: true, type: 'warning' },
  ]);

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = (toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Keyboard shortcut listener for Command+K / Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsSearchModalOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Check Firebase connection
  useEffect(() => {
    testConnection().then((connected) => {
      setFirebaseConnected(connected);
    });

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setRawFirebaseUser(user);
      if (user) {
        setCurrentUser({
          uid: user.uid,
          email: user.email || 'analyst@cybershield.ai',
          displayName: user.displayName || user.email?.split('@')[0] || 'Security Analyst',
          photoURL: user.photoURL || undefined,
          role: 'SOC Principal Investigator',
          lastLogin: new Date().toISOString(),
        });
        setIsDemoMode(false);
        addToast({
          type: 'success',
          title: 'Authenticated with Google',
          message: `Signed in as ${user.email}. Live Firestore data persistence active.`,
        });
      }
    });

    return () => unsubscribe();
  }, []);

  // Fetch initial data
  const reloadData = async () => {
    setIsLoading(true);
    try {
      const [fetchedAlerts, fetchedIncidents, fetchedEvidence, fetchedPhish] = await Promise.all([
        SecurityService.getAlerts(!isDemoMode),
        SecurityService.getIncidents(!isDemoMode),
        SecurityService.getEvidenceItems(!isDemoMode),
        SecurityService.getPhishingAnalyses(!isDemoMode),
      ]);
      setAlerts(fetchedAlerts);
      setIncidents(fetchedIncidents);
      setEvidenceItems(fetchedEvidence);
      setPhishingAnalyses(fetchedPhish);
      setSecurityEvents(SecurityService.getSecurityEvents());
    } catch (err) {
      console.error('Failed to load security data', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    reloadData();
  }, [isDemoMode, rawFirebaseUser]);

  // Auth methods
  const signInWithGoogle = async () => {
    try {
      const res = await signInWithPopup(auth, googleAuthProvider);
      if (res.user) {
        setIsDemoMode(false);
      }
    } catch (error: any) {
      console.error('Sign-in error:', error);
      addToast({
        type: 'error',
        title: 'Authentication Failed',
        message: error.message || 'Could not complete Google Sign-In.',
      });
    }
  };

  const signOut = async () => {
    try {
      await fbSignOut(auth);
      setCurrentUser({
        uid: 'analyst-local-01',
        email: '240171601114@crescent.education',
        displayName: 'Chief Cyber Architect',
        role: 'Lead Threat Hunter & SOC Commander',
      });
      setIsDemoMode(true);
      addToast({
        type: 'info',
        title: 'Signed Out',
        message: 'Reverted to offline simulation mode.',
      });
    } catch (error: any) {
      console.error('Sign-out error:', error);
    }
  };

  // Actions
  const updateAlertStatus = async (id: string, status: Alert['status'], assignedAnalyst?: string) => {
    await SecurityService.updateAlertStatus(id, status, assignedAnalyst, !isDemoMode);
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status, ...(assignedAnalyst ? { assignedAnalyst } : {}) } : a))
    );
    if (selectedAlert && selectedAlert.id === id) {
      setSelectedAlert((prev) => (prev ? { ...prev, status, ...(assignedAnalyst ? { assignedAnalyst } : {}) } : null));
    }
    addToast({
      type: 'success',
      title: 'Alert Updated',
      message: `Alert ${id} status changed to ${status.toUpperCase()}.`,
    });
  };

  const createIncident = async (incident: Incident) => {
    await SecurityService.createIncident(incident, !isDemoMode);
    setIncidents((prev) => [incident, ...prev]);
    addToast({
      type: 'success',
      title: 'Incident Created',
      message: `Case ${incident.id} opened under ${incident.severity.toUpperCase()} severity.`,
    });
  };

  const updateIncident = async (id: string, updates: Partial<Incident>) => {
    await SecurityService.updateIncident(id, updates, !isDemoMode);
    setIncidents((prev) => prev.map((inc) => (inc.id === id ? { ...inc, ...updates } : inc)));
    if (selectedIncident && selectedIncident.id === id) {
      setSelectedIncident((prev) => (prev ? { ...prev, ...updates } : null));
    }
    addToast({
      type: 'info',
      title: 'Incident Updated',
      message: `Investigation case ${id} has been modified.`,
    });
  };

  const addEvidenceItem = async (item: EvidenceItem) => {
    await SecurityService.addEvidenceItem(item, !isDemoMode);
    setEvidenceItems((prev) => [item, ...prev]);
    addToast({
      type: 'success',
      title: 'Evidence Deposited',
      message: `${item.filename} added with verified SHA-256 checksum.`,
    });
  };

  const addPhishingAnalysis = async (analysis: PhishingAnalysis) => {
    await SecurityService.savePhishingAnalysis(analysis, !isDemoMode);
    setPhishingAnalyses((prev) => [analysis, ...prev]);
    addToast({
      type: analysis.riskClassification === 'malicious' ? 'warning' : 'success',
      title: 'Phishing Analysis Completed',
      message: `Analyzed message classified as ${analysis.riskClassification.toUpperCase()} (Score: ${analysis.riskScore}/100).`,
    });
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  return (
    <SecurityContext.Provider
      value={{
        activeTab,
        setActiveTab,
        isDemoMode,
        setIsDemoMode,
        firebaseConnected,
        currentUser,
        rawFirebaseUser,
        signInWithGoogle,
        signOut,
        dateRange,
        setDateRange,
        searchQuery,
        setSearchQuery,
        isSearchModalOpen,
        setIsSearchModalOpen,
        alerts,
        incidents,
        evidenceItems,
        phishingAnalyses,
        securityEvents,
        selectedAlert,
        setSelectedAlert,
        selectedIncident,
        setSelectedIncident,
        selectedEvidence,
        setSelectedEvidence,
        updateAlertStatus,
        createIncident,
        updateIncident,
        addEvidenceItem,
        addPhishingAnalysis,
        notifications,
        markNotificationRead,
        markAllNotificationsRead,
        toasts,
        addToast,
        removeToast,
        reloadData,
        isLoading,
      }}
    >
      {children}
    </SecurityContext.Provider>
  );
};

export const useSecurity = () => {
  const context = useContext(SecurityContext);
  if (!context) {
    throw new Error('useSecurity must be used within a SecurityProvider');
  }
  return context;
};

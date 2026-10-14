import React, { useState } from 'react';
import { useSecurity, NavTab } from '../../context/SecurityContext';
import {
  Search,
  Bell,
  Calendar,
  ShieldCheck,
  Database,
  ChevronRight,
  LogIn,
  LogOut,
  Sparkles,
  Command,
  SunMoon,
  Check,
} from 'lucide-react';

export const TopNav: React.FC = () => {
  const {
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
    setIsSearchModalOpen,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useSecurity();

  const [showNotifications, setShowNotifications] = useState(false);
  const [showDateSelector, setShowDateSelector] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const tabLabels: Record<NavTab, string> = {
    overview: 'Security Operations Overview',
    soc: 'SOC Operations & Event Monitoring',
    events: 'Security Event Stream',
    alerts: 'Threat Alerts & Detections',
    phishing: 'AI Phishing Analysis',
    incident: 'Incident Response & Case Management',
    forensics: 'Digital Forensics & Triage',
    evidence: 'Forensic Evidence Vault',
    assistant: 'AI Security Assistant',
    reports: 'Reports & Analytics',
    integrations: 'Security Tool Integrations',
    users: 'Analyst & Role Management',
    settings: 'Platform Settings & Thresholds',
  };

  return (
    <header className="sticky top-0 z-20 h-16 bg-[#080B14]/90 backdrop-blur-md border-b border-slate-800/80 px-6 flex items-center justify-between">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center space-x-2 text-xs">
        <span
          onClick={() => setActiveTab('overview')}
          className="text-slate-400 hover:text-slate-200 cursor-pointer transition-colors font-mono"
        >
          CyberShield AI
        </span>
        <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
        <span className="text-slate-100 font-semibold font-mono tracking-wide">
          {tabLabels[activeTab]}
        </span>
      </div>

      {/* Center / Right Controls */}
      <div className="flex items-center space-x-3.5">
        {/* Global Search Button */}
        <button
          onClick={() => setIsSearchModalOpen(true)}
          className="hidden md:flex items-center space-x-2.5 px-3 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 text-xs text-slate-400 hover:border-slate-700 hover:text-slate-200 transition-all w-64 justify-between"
        >
          <div className="flex items-center space-x-2">
            <Search className="w-3.5 h-3.5 text-slate-500" />
            <span>Search alerts, IOCs, IP...</span>
          </div>
          <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-800 rounded border border-slate-700">
            <Command className="w-2.5 h-2.5" /> K
          </kbd>
        </button>

        {/* Date Range Selector */}
        <div className="relative">
          <button
            onClick={() => setShowDateSelector(!showDateSelector)}
            className="flex items-center space-x-1.5 px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 hover:border-slate-700 transition-colors"
          >
            <Calendar className="w-3.5 h-3.5 text-slate-400" />
            <span>{dateRange.toUpperCase()}</span>
          </button>

          {showDateSelector && (
            <div className="absolute right-0 top-10 w-36 bg-[#111827] border border-slate-700 rounded-lg shadow-2xl p-1 z-40 text-xs font-mono">
              {(['24h', '7d', '30d', '90d'] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => {
                    setDateRange(r);
                    setShowDateSelector(false);
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded flex items-center justify-between ${
                    dateRange === r ? 'bg-blue-600/20 text-blue-400 font-bold' : 'text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  <span>Last {r.toUpperCase()}</span>
                  {dateRange === r && <Check className="w-3 h-3 text-blue-400" />}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Demo Mode / Live Badge */}
        <div className="flex items-center">
          <button
            onClick={() => setIsDemoMode(!isDemoMode)}
            className={`flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-mono border transition-all ${
              isDemoMode
                ? 'bg-amber-950/30 text-amber-300 border-amber-800/60 hover:bg-amber-900/40'
                : 'bg-emerald-950/30 text-emerald-300 border-emerald-800/60 hover:bg-emerald-900/40'
            }`}
            title={isDemoMode ? 'Click to enable live Firestore synchronization' : 'Click to toggle sample data'}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${isDemoMode ? 'bg-amber-400' : 'bg-emerald-400 animate-pulse'}`} />
            <span>{isDemoMode ? 'DEMO MODE' : 'LIVE FIREBASE'}</span>
          </button>
        </div>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="relative p-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-slate-700 transition-colors"
            aria-label="View notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 text-white rounded-full text-[10px] font-mono font-bold flex items-center justify-center ring-2 ring-[#080B14]">
                {unreadCount}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 top-11 w-80 bg-[#111827] border border-slate-700 rounded-lg shadow-2xl z-50 overflow-hidden">
              <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-200">Security Notifications</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllNotificationsRead}
                    className="text-[10px] font-mono text-blue-400 hover:underline"
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-72 overflow-y-auto divide-y divide-slate-800/60">
                {notifications.map((notif) => (
                  <div
                    key={notif.id}
                    onClick={() => markNotificationRead(notif.id)}
                    className={`p-3 text-xs cursor-pointer hover:bg-slate-800/60 transition-colors flex items-start space-x-2.5 ${
                      notif.read ? 'opacity-60' : 'bg-blue-950/15'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                        notif.type === 'critical'
                          ? 'bg-red-400'
                          : notif.type === 'warning'
                          ? 'bg-amber-400'
                          : 'bg-blue-400'
                      }`}
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-slate-200 leading-snug">{notif.title}</p>
                      <p className="text-[10px] text-slate-400 font-mono mt-1">{notif.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Auth CTA if not signed in with Google */}
        {!rawFirebaseUser && (
          <button
            onClick={signInWithGoogle}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-medium transition-all shadow-md shadow-blue-600/20"
          >
            <LogIn className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Google Sign-In</span>
          </button>
        )}
      </div>
    </header>
  );
};

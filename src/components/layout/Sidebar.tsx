import React, { useState } from 'react';
import { useSecurity, NavTab } from '../../context/SecurityContext';
import {
  Shield,
  LayoutDashboard,
  Radio,
  ListFilter,
  ShieldAlert,
  MailSearch,
  Flame,
  FileSearch,
  Lock,
  Sparkles,
  BarChart3,
  Cpu,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  LogIn,
  LogOut,
  UserCheck,
  Database,
  ExternalLink,
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const {
    activeTab,
    setActiveTab,
    currentUser,
    rawFirebaseUser,
    signInWithGoogle,
    signOut,
    isDemoMode,
    setIsDemoMode,
    firebaseConnected,
  } = useSecurity();

  const [collapsed, setCollapsed] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);

  const navItems: Array<{ id: NavTab; label: string; icon: React.ElementType; section?: string; badge?: string }> = [
    { section: 'CORE PLATFORM', id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'soc', label: 'SOC Operations', icon: Radio },
    { id: 'events', label: 'Security Events', icon: ListFilter },
    { id: 'alerts', label: 'Threat Alerts', icon: ShieldAlert, badge: '12' },
    { section: 'THREAT RESPONSE', id: 'phishing', label: 'Phishing Detection', icon: MailSearch },
    { id: 'incident', label: 'Incident Response', icon: Flame, badge: '7' },
    { id: 'forensics', label: 'Digital Forensics', icon: FileSearch },
    { id: 'evidence', label: 'Evidence Vault', icon: Lock },
    { section: 'INTELLIGENCE & ADMIN', id: 'assistant', label: 'AI Security Assistant', icon: Sparkles, badge: 'AI' },
    { id: 'reports', label: 'Reports & Analytics', icon: BarChart3 },
    { id: 'integrations', label: 'Integrations', icon: Cpu },
    { id: 'users', label: 'User Management', icon: Users },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 h-screen z-30 flex flex-col bg-[#0D1220] border-r border-slate-800 transition-all duration-300 ease-in-out ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="h-16 px-4 flex items-center justify-between border-b border-slate-800/80">
        <div
          onClick={() => setActiveTab('overview')}
          className="flex items-center space-x-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-lg shadow-blue-500/20 group-hover:shadow-blue-500/40 transition-shadow">
            <Shield className="w-5 h-5 text-white" />
          </div>
          {!collapsed && (
            <div className="flex flex-col">
              <span className="text-sm font-bold tracking-tight text-white flex items-center gap-1.5">
                CyberShield <span className="text-xs px-1.5 py-0.2 rounded bg-blue-500/20 text-blue-400 font-mono">AI</span>
              </span>
              <span className="text-[10px] text-slate-400 font-mono tracking-wider">UNIFIED SOC & DFIR</span>
            </div>
          )}
        </div>

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="p-1 rounded text-slate-400 hover:text-white hover:bg-slate-800/60 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Navigation List */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1">
        {navItems.map((item, index) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;

          return (
            <React.Fragment key={item.id}>
              {item.section && !collapsed && (
                <div className={`text-[10px] font-semibold text-slate-500 uppercase tracking-widest px-3 ${index > 0 ? 'pt-4 pb-1.5' : 'pb-1.5'}`}>
                  {item.section}
                </div>
              )}
              {item.section && collapsed && index > 0 && (
                <div className="my-2 border-t border-slate-800/60" />
              )}
              <button
                onClick={() => setActiveTab(item.id)}
                title={collapsed ? item.label : undefined}
                className={`w-full flex items-center rounded-md text-xs font-medium transition-all group relative ${
                  collapsed ? 'justify-center py-2.5 px-0' : 'justify-between px-3 py-2'
                } ${
                  isActive
                    ? 'bg-blue-600/15 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/50 border border-transparent'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon
                    className={`w-4 h-4 transition-colors ${
                      isActive ? 'text-blue-400' : 'text-slate-400 group-hover:text-slate-200'
                    }`}
                  />
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!collapsed && item.badge && (
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.2 rounded-full ${
                      item.badge === 'AI'
                        ? 'bg-purple-950 text-purple-300 border border-purple-800/60'
                        : 'bg-red-950/80 text-red-300 border border-red-800/60'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}

                {/* Active Indicator on edge */}
                {isActive && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-5 bg-blue-500 rounded-r-full" />
                )}
              </button>
            </React.Fragment>
          );
        })}
      </div>

      {/* Backend & Live Status */}
      {!collapsed && (
        <div className="px-3 py-2 mx-3 mb-2 rounded-lg bg-slate-900/80 border border-slate-800/80">
          <div className="flex items-center justify-between text-[11px]">
            <div className="flex items-center space-x-2">
              <span className={`w-2 h-2 rounded-full ${firebaseConnected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
              <span className="font-mono text-slate-300">
                {isDemoMode ? 'Demo Simulator' : 'Firebase Live'}
              </span>
            </div>
            <button
              onClick={() => setIsDemoMode(!isDemoMode)}
              className="text-[10px] font-mono text-blue-400 hover:text-blue-300 underline"
            >
              {isDemoMode ? 'Go Live' : 'Use Demo'}
            </button>
          </div>
          <div className="mt-1 text-[10px] text-slate-500 truncate">
            {isDemoMode ? 'Synthetic SOC dataset loaded' : 'Syncing with Firestore DB'}
          </div>
        </div>
      )}

      {/* User Profile Footer */}
      <div className="p-3 border-t border-slate-800/80 bg-[#0B0F1B] relative">
        <div
          onClick={() => setShowUserMenu(!showUserMenu)}
          className={`flex items-center rounded-lg p-2 cursor-pointer hover:bg-slate-800/60 transition-colors ${
            collapsed ? 'justify-center' : 'justify-between'
          }`}
        >
          <div className="flex items-center space-x-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-cyan-600 to-blue-600 flex items-center justify-center text-xs font-bold text-white shrink-0 overflow-hidden ring-1 ring-blue-500/30">
              {rawFirebaseUser?.photoURL ? (
                <img src={rawFirebaseUser.photoURL} alt="Avatar" className="w-full h-full object-cover" />
              ) : (
                <span>{currentUser?.displayName?.charAt(0) || 'U'}</span>
              )}
            </div>
            {!collapsed && (
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-slate-200 truncate">
                  {currentUser?.displayName || 'Analyst'}
                </p>
                <p className="text-[10px] text-slate-400 truncate font-mono">
                  {currentUser?.role || 'SOC Operator'}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* User Account Popover */}
        {showUserMenu && (
          <div className="absolute bottom-16 left-3 w-56 p-2 rounded-lg bg-[#111827] border border-slate-700 shadow-2xl z-50 text-xs">
            <div className="px-2 py-1.5 border-b border-slate-800 mb-1">
              <p className="text-xs font-medium text-slate-200">{currentUser?.displayName}</p>
              <p className="text-[10px] text-slate-400 truncate">{currentUser?.email}</p>
            </div>

            {rawFirebaseUser ? (
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  signOut();
                }}
                className="w-full flex items-center space-x-2 px-2 py-1.5 rounded text-red-400 hover:bg-red-950/40 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Sign Out of Firebase</span>
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowUserMenu(false);
                  signInWithGoogle();
                }}
                className="w-full flex items-center space-x-2 px-2 py-1.5 rounded text-blue-400 hover:bg-blue-950/40 transition-colors"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Sign In with Google</span>
              </button>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};

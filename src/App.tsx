/**
 * CyberShield AI — Unified Cybersecurity Dashboard
 * Security Operations Center (SOC) • AI Phishing Detection • Digital Forensics & Incident Response (DFIR)
 */

import React from 'react';
import { SecurityProvider, useSecurity } from './context/SecurityContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopNav } from './components/layout/TopNav';
import { GlobalSearchModal } from './components/layout/GlobalSearchModal';
import { ToastContainer } from './components/common/Toast';
import { OverviewDashboard } from './components/overview/OverviewDashboard';
import { SocOperationsPage } from './components/soc/SocOperationsPage';
import { PhishingDetectionPage } from './components/phishing/PhishingDetectionPage';
import { IncidentResponsePage } from './components/incident/IncidentResponsePage';
import { ForensicsEvidencePage } from './components/forensics/ForensicsEvidencePage';
import { AiAssistantPage } from './components/assistant/AiAssistantPage';
import { ReportsAnalyticsPage } from './components/reports/ReportsAnalyticsPage';
import { IntegrationsPage } from './components/integrations/IntegrationsPage';
import { UserManagementPage } from './components/users/UserManagementPage';
import { SettingsPage } from './components/settings/SettingsPage';

const AppContent: React.FC = () => {
  const { activeTab } = useSecurity();

  const renderActiveModule = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewDashboard />;
      case 'soc':
      case 'events':
      case 'alerts':
        return <SocOperationsPage />;
      case 'phishing':
        return <PhishingDetectionPage />;
      case 'incident':
        return <IncidentResponsePage />;
      case 'forensics':
      case 'evidence':
        return <ForensicsEvidencePage />;
      case 'assistant':
        return <AiAssistantPage />;
      case 'reports':
        return <ReportsAnalyticsPage />;
      case 'integrations':
        return <IntegrationsPage />;
      case 'users':
        return <UserManagementPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <OverviewDashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-[#080B14] text-slate-100 flex">
      {/* Fixed Collapsible Left Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pl-20 md:pl-64 transition-all duration-300">
        <TopNav />
        <main className="flex-1 px-4 sm:px-6 md:px-8 py-6 max-w-7xl w-full mx-auto">
          {renderActiveModule()}
        </main>
      </div>

      {/* Overlays */}
      <GlobalSearchModal />
      <ToastContainer />
    </div>
  );
};

export default function App() {
  return (
    <SecurityProvider>
      <AppContent />
    </SecurityProvider>
  );
}

import React, { useEffect, useState } from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { IQACProvider, useIQAC } from './context/IQACContext';
import { Sidebar, type SidebarMode } from './components/Sidebar';
import { TopBar } from './components/TopBar';
import { QuickActionModals } from './components/QuickActionModals';
import { ExamControllerPortal } from './components/ExamControllerPortal';
import { DashboardView } from './pages/DashboardView';
import {
  AQARView,
  IQACSetupView,
  NAACView,
  NBAView,
  QualityIndicatorsView,
  SSRView,
} from './pages/SetupAndAccreditationPages';
import {
  AcademicAuditView,
  COAssessmentView,
  DepartmentReportsView,
  FDPView,
  POAssessmentView,
  StudentFeedbackView,
} from './pages/AcademicQualityPages';
import {
  BestPracticesView,
  DistinctivenessView,
  ExtensionView,
  QualityInitiativesView,
  ResearchView,
} from './pages/ExcellenceAndInitiativesPages';
import {
  ATRView,
  DocumentRepositoryView,
  MeetingsView,
  NotificationsView,
  ReportsAnalyticsView,
  SettingsView,
} from './pages/GovernanceAndDocsPages';

const SIDEBAR_STORAGE_KEY = 'kaaryan_iqac_sidebar_mode';

function readStoredSidebarMode(): SidebarMode {
  try {
    const stored = window.localStorage.getItem(SIDEBAR_STORAGE_KEY);
    if (stored === 'expanded' || stored === 'collapsed' || stored === 'hidden') {
      return stored;
    }
  } catch {
    // Ignore storage access errors in restricted iframe contexts
  }
  return 'expanded';
}

const ToastStack: React.FC = () => {
  const { toasts, dismissToast } = useIQAC();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-900 text-white text-xs rounded-xl shadow-lg border border-slate-800"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            {t.tone === 'success' && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
            {t.tone === 'info' && <Info className="w-4 h-4 text-blue-400 shrink-0" />}
            {t.tone === 'warning' && <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />}
            <span className="truncate">{t.text}</span>
          </div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            aria-label="Dismiss notification"
            className="text-slate-400 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

interface IQACShellProps {
  workspace?: 'accreditation' | 'iqac' | 'exam-controller';
  onSwitchWorkspace?: (next: 'accreditation' | 'iqac' | 'exam-controller') => void;
}

const IQACShell: React.FC<IQACShellProps> = ({ workspace, onSwitchWorkspace }) => {
  const { activeModule, portalMode } = useIQAC();
  const [sidebarMode, setSidebarMode] = useState<SidebarMode>(readStoredSidebarMode);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quickAction, setQuickAction] = useState<'initiative' | 'meeting' | 'document' | null>(
    null
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(SIDEBAR_STORAGE_KEY, sidebarMode);
    } catch {
      // Ignore storage access errors in restricted iframe contexts
    }
  }, [sidebarMode]);

  const handleToggleDesktopSidebar = () => {
    setSidebarMode((prev) => {
      if (prev === 'expanded') return 'collapsed';
      if (prev === 'collapsed') return 'expanded';
      return 'expanded';
    });
  };

  const renderModule = () => {
    if (workspace === 'exam-controller' || portalMode === 'exam-controller') {
      return <ExamControllerPortal />;
    }

    switch (activeModule) {
      case 'dashboard':
        return <DashboardView onOpenQuickAction={setQuickAction} />;
      case 'iqac-setup':
        return <IQACSetupView />;
      case 'naac':
        return <NAACView />;
      case 'nba':
        return <NBAView />;
      case 'aqar':
        return <AQARView />;
      case 'ssr':
        return <SSRView />;
      case 'quality-indicators':
        return <QualityIndicatorsView />;
      case 'academic-audit':
        return <AcademicAuditView />;
      case 'department-reports':
        return <DepartmentReportsView />;
      case 'fdp':
        return <FDPView />;
      case 'student-feedback':
        return <StudentFeedbackView />;
      case 'co-assessment':
        return <COAssessmentView />;
      case 'po-assessment':
        return <POAssessmentView />;
      case 'best-practices':
        return <BestPracticesView />;
      case 'distinctiveness':
        return <DistinctivenessView />;
      case 'research':
        return <ResearchView />;
      case 'extension':
        return <ExtensionView />;
      case 'quality-initiatives':
        return <QualityInitiativesView onOpenNewModal={() => setQuickAction('initiative')} />;
      case 'meetings':
        return <MeetingsView onScheduleMeeting={() => setQuickAction('meeting')} />;
      case 'atr':
        return <ATRView />;
      case 'documents':
        return <DocumentRepositoryView onUploadDocument={() => setQuickAction('document')} />;
      case 'reports':
        return <ReportsAnalyticsView />;
      case 'notifications':
        return <NotificationsView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView onOpenQuickAction={setQuickAction} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F8FC] text-[#0F172A]">
      <Sidebar
        sidebarMode={sidebarMode}
        onChangeSidebarMode={setSidebarMode}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        workspace={workspace}
        onSwitchWorkspace={onSwitchWorkspace}
      />

      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out">
        <TopBar
          sidebarMode={sidebarMode}
          onToggleDesktopSidebar={handleToggleDesktopSidebar}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onQuickAction={setQuickAction}
        />

        <main
          className={`flex-1 px-4 sm:px-6 lg:px-8 py-6 w-full mx-auto transition-[max-width] duration-300 ease-in-out ${
            sidebarMode === 'hidden' ? 'max-w-none' : 'max-w-[1440px]'
          }`}
        >
          {renderModule()}
        </main>
      </div>

      <QuickActionModals
        activeAction={quickAction}
        onClose={() => setQuickAction(null)}
      />
      <ToastStack />
    </div>
  );
};

export const IQACApp: React.FC<IQACShellProps> = ({ workspace, onSwitchWorkspace }) => (
  <IQACProvider>
    <IQACShell workspace={workspace} onSwitchWorkspace={onSwitchWorkspace} />
  </IQACProvider>
);

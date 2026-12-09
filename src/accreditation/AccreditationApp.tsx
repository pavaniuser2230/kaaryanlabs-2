import React, { useEffect, useState } from 'react';
import { AlertTriangle, ArrowLeft, CheckCircle2, Info, X } from 'lucide-react';
import { AccreditationProvider, useAccreditation } from './context/AccreditationContext';
import { AccreditationSidebar } from './components/AccreditationSidebar';
import { AccreditationTopBar } from './components/AccreditationTopBar';
import { AccreditationModals } from './components/AccreditationModals';
import { AccreditationDashboardView } from './pages/AccreditationDashboardView';
import {
  AccreditationCriteriaView,
  AccreditationSetupView,
  NAACAccreditationView,
  NBAAccreditationView,
  NIRFRankingView,
  ReportSubmissionsView,
} from './pages/FrameworkPages';
import {
  AccQualityIndicatorsView,
  ComplianceTrackingView,
  CriteriaAssessmentView,
  DepartmentAccreditationView,
  DomainAssessmentView,
  EvidenceRepositoryView,
  InstitutionalDataView,
} from './pages/AssessmentDataPages';
import {
  AccNotificationsView,
  AccReportsAnalyticsView,
  AccSettingsView,
  AccreditationTimelineView,
  ActionPlanView,
  GapAnalysisView,
  PeerTeamVisitView,
} from './pages/PlanningAndGovernancePages';
import type { ERPWorkspace } from './types';

const ACC_SIDEBAR_STORAGE_KEY = 'kaaryan_accreditation_sidebar_open';

function readStoredSidebarOpen(): boolean {
  try {
    const stored = window.localStorage.getItem(ACC_SIDEBAR_STORAGE_KEY);
    if (stored === 'closed' || stored === 'false') return false;
    if (stored === 'open' || stored === 'true') return true;
  } catch {
    // Ignore storage access errors in restricted iframe contexts
  }
  return true;
}

const AccToastStack: React.FC = () => {
  const { toasts, dismissToast } = useAccreditation();
  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)]"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          className="flex items-center justify-between gap-3 px-4 py-3 bg-slate-900 dark:bg-[#162238] text-white text-xs rounded-xl shadow-lg border border-slate-800 dark:border-slate-700"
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
            aria-label="Dismiss alert"
            className="text-slate-400 hover:text-white cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
};

interface AccreditationShellProps {
  workspace: ERPWorkspace;
  onSwitchWorkspace: (next: ERPWorkspace) => void;
}

const AccreditationShell: React.FC<AccreditationShellProps> = ({
  workspace,
  onSwitchWorkspace,
}) => {
  const { activeModule, setActiveModule } = useAccreditation();
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(readStoredSidebarOpen);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeModal, setActiveModal] = useState<
    'upload' | 'gap' | 'action-plan' | 'milestone' | null
  >(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(ACC_SIDEBAR_STORAGE_KEY, sidebarOpen ? 'open' : 'closed');
    } catch {
      // Ignore storage access errors in restricted iframe contexts
    }
  }, [sidebarOpen]);

  const renderModule = () => {
    switch (activeModule) {
      case 'dashboard':
        return <AccreditationDashboardView onOpenModal={setActiveModal} />;
      case 'accreditation-setup':
        return <AccreditationSetupView />;
      case 'naac':
        return <NAACAccreditationView />;
      case 'nba':
        return <NBAAccreditationView />;
      case 'nirf':
        return <NIRFRankingView />;
      case 'criteria':
        return <AccreditationCriteriaView />;
      case 'ssr':
        return <ReportSubmissionsView reportType="SSR" />;
      case 'sar':
        return <ReportSubmissionsView reportType="SAR" />;
      case 'aqar':
        return <ReportSubmissionsView reportType="AQAR" />;
      case 'criteria-assessment':
        return <CriteriaAssessmentView />;
      case 'department-accreditation':
        return <DepartmentAccreditationView />;
      case 'institutional-data':
        return <InstitutionalDataView />;
      case 'evidence-repository':
        return <EvidenceRepositoryView onOpenUpload={() => setActiveModal('upload')} />;
      case 'compliance':
        return <ComplianceTrackingView />;
      case 'quality-indicators':
        return <AccQualityIndicatorsView />;
      case 'academic-assessment':
        return <DomainAssessmentView domain="Academic" />;
      case 'research-assessment':
        return <DomainAssessmentView domain="Research" />;
      case 'faculty-assessment':
        return <DomainAssessmentView domain="Faculty" />;
      case 'student-assessment':
        return <DomainAssessmentView domain="Student" />;
      case 'infrastructure-assessment':
        return <DomainAssessmentView domain="Infrastructure" />;
      case 'gap-analysis':
        return <GapAnalysisView onLogGap={() => setActiveModal('gap')} />;
      case 'action-plan':
        return <ActionPlanView onCreatePlan={() => setActiveModal('action-plan')} />;
      case 'peer-team-visit':
        return <PeerTeamVisitView />;
      case 'timeline':
        return <AccreditationTimelineView onAddMilestone={() => setActiveModal('milestone')} />;
      case 'reports':
        return <AccReportsAnalyticsView />;
      case 'notifications':
        return <AccNotificationsView />;
      case 'settings':
        return <AccSettingsView />;
      default:
        return <AccreditationDashboardView onOpenModal={setActiveModal} />;
    }
  };

  return (
    <div className="min-h-screen flex bg-[#F5F8FC] dark:bg-[#0B1120] text-[#0F172A] dark:text-slate-100 transition-colors duration-200">
      <AccreditationSidebar
        desktopOpen={sidebarOpen}
        onCloseDesktop={() => setSidebarOpen(false)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        workspace={workspace}
        onSwitchWorkspace={onSwitchWorkspace}
      />

      <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 ease-in-out">
        <AccreditationTopBar
          sidebarOpen={sidebarOpen}
          onToggleDesktopSidebar={() => setSidebarOpen((open) => !open)}
          onOpenMobileMenu={() => setMobileOpen(true)}
          onQuickAction={setActiveModal}
        />

        <main
          className={`flex-1 px-4 sm:px-6 lg:px-8 py-6 w-full mx-auto transition-[max-width] duration-300 ease-in-out ${
            sidebarOpen ? 'max-w-[1440px]' : 'max-w-none'
          }`}
        >
          {activeModule !== 'dashboard' && (
            <div className="mb-4">
              <button
                type="button"
                onClick={() => setActiveModule('dashboard')}
                className="group inline-flex items-center gap-2 px-3 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 bg-blue-50/80 dark:bg-blue-950/60 hover:bg-blue-100/90 dark:hover:bg-blue-900/70 border border-blue-200/80 dark:border-blue-800/80 hover:border-blue-300 dark:hover:border-blue-700 rounded-lg transition-all duration-150 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 transition-transform duration-150 group-hover:-translate-x-0.5" />
                <span>Back to Dashboard</span>
              </button>
            </div>
          )}
          {renderModule()}
        </main>
      </div>

      <AccreditationModals
        activeModal={activeModal}
        onClose={() => setActiveModal(null)}
      />
      <AccToastStack />
    </div>
  );
};

export const AccreditationApp: React.FC<{
  workspace: ERPWorkspace;
  onSwitchWorkspace: (next: ERPWorkspace) => void;
}> = ({ workspace, onSwitchWorkspace }) => (
  <AccreditationProvider>
    <AccreditationShell
      workspace={workspace}
      onSwitchWorkspace={onSwitchWorkspace}
    />
  </AccreditationProvider>
);

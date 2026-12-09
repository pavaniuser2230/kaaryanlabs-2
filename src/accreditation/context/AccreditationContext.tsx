import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type {
  AccreditationActivity,
  AccreditationBodySetup,
  AccreditationCycle,
  AccreditationModuleId,
  AccreditationNotification,
  AccreditationSettingsState,
  AccStatus,
  ActionPlanItem,
  ComplianceItem,
  CriterionRubricItem,
  DepartmentAccreditationItem,
  DomainAssessmentRow,
  EvidenceDocument,
  GapAnalysisItem,
  InstitutionalDataRecord,
  NAACCriterionItem,
  NBAProgramItem,
  NIRFParameter,
  PeerVisitChecklistItem,
  ReportDraftItem,
  TimelineMilestone,
} from '../types';
import {
  ACCREDITATION_SIDEBAR_MODULES,
  INITIAL_ACC_ACTIVITIES,
  INITIAL_ACC_NOTIFICATIONS,
  INITIAL_ACC_SETTINGS,
  INITIAL_ACCREDITATION_BODIES,
  INITIAL_ACTION_PLANS,
  INITIAL_COMPLIANCE_ITEMS,
  INITIAL_CRITERIA_RUBRIC,
  INITIAL_DEPT_ACCREDITATION,
  INITIAL_DOMAIN_ASSESSMENTS,
  INITIAL_EVIDENCE_DOCS,
  INITIAL_GAP_ITEMS,
  INITIAL_INSTITUTIONAL_DATA,
  INITIAL_NAAC_ITEMS,
  INITIAL_NBA_ITEMS,
  INITIAL_NIRF_PARAMS,
  INITIAL_PEER_VISIT_CHECKLIST,
  INITIAL_REPORT_DRAFTS,
  INITIAL_TIMELINE_MILESTONES,
} from '../data/accreditationMockData';

const VALID_MODULE_IDS = new Set<string>(ACCREDITATION_SIDEBAR_MODULES.map((m) => m.id));
const ACC_MODULE_STORAGE_KEY = 'kaaryan_accreditation_active_module';

function parseModuleFromLocation(): AccreditationModuleId | null {
  try {
    const rawHash = window.location.hash.replace(/^#\/?/, '');
    const hashCandidate = rawHash.startsWith('accreditation/')
      ? rawHash.slice('accreditation/'.length)
      : rawHash;
    if (hashCandidate && VALID_MODULE_IDS.has(hashCandidate)) {
      return hashCandidate as AccreditationModuleId;
    }

    const params = new URLSearchParams(window.location.search);
    const queryCandidate = params.get('module');
    if (queryCandidate && VALID_MODULE_IDS.has(queryCandidate)) {
      return queryCandidate as AccreditationModuleId;
    }

    const pathSegments = window.location.pathname.split('/').filter(Boolean);
    const lastSegment = pathSegments[pathSegments.length - 1];
    if (lastSegment && VALID_MODULE_IDS.has(lastSegment)) {
      return lastSegment as AccreditationModuleId;
    }
  } catch {
    // Ignore location parsing errors
  }
  return null;
}

function readInitialModule(): AccreditationModuleId {
  const fromUrl = parseModuleFromLocation();
  if (fromUrl) return fromUrl;
  try {
    const stored = window.sessionStorage.getItem(ACC_MODULE_STORAGE_KEY);
    if (stored && VALID_MODULE_IDS.has(stored)) {
      return stored as AccreditationModuleId;
    }
  } catch {
    // Ignore storage access errors in restricted iframe contexts
  }
  return 'dashboard';
}

export interface AccToast {
  id: string;
  text: string;
  tone: 'success' | 'info' | 'warning';
}

interface AccreditationContextValue {
  activeModule: AccreditationModuleId;
  setActiveModule: (id: AccreditationModuleId) => void;
  cycle: AccreditationCycle;
  setCycle: (c: AccreditationCycle) => void;
  bodies: AccreditationBodySetup[];
  naacItems: NAACCriterionItem[];
  nbaItems: NBAProgramItem[];
  nirfParams: NIRFParameter[];
  criteriaRubric: CriterionRubricItem[];
  reportDrafts: ReportDraftItem[];
  deptAccreditation: DepartmentAccreditationItem[];
  institutionalData: InstitutionalDataRecord[];
  evidenceDocs: EvidenceDocument[];
  complianceItems: ComplianceItem[];
  domainAssessments: DomainAssessmentRow[];
  gaps: GapAnalysisItem[];
  actionPlans: ActionPlanItem[];
  peerChecklist: PeerVisitChecklistItem[];
  timeline: TimelineMilestone[];
  notifications: AccreditationNotification[];
  activities: AccreditationActivity[];
  settings: AccreditationSettingsState;
  toasts: AccToast[];
  showToast: (text: string, tone?: AccToast['tone']) => void;
  dismissToast: (id: string) => void;
  addAccreditationBody: (item: Omit<AccreditationBodySetup, 'id'>) => void;
  updateNAACStatus: (id: string, status: AccStatus, completion?: number) => void;
  updateReportDVV: (id: string, dvvState: ReportDraftItem['dvvState'], notes?: string) => void;
  updateCriterionStatus: (id: string, status: AccStatus) => void;
  updateDeptStatus: (id: string, status: AccStatus) => void;
  toggleInstitutionalVerified: (id: string) => void;
  addEvidenceDoc: (doc: Omit<EvidenceDocument, 'id'>) => void;
  updateEvidenceStatus: (id: string, status: EvidenceDocument['status']) => void;
  updateComplianceStatus: (id: string, status: AccStatus, pct?: number) => void;
  addGapItem: (gap: Omit<GapAnalysisItem, 'id'>) => void;
  updateGapStatus: (id: string, status: GapAnalysisItem['status']) => void;
  addActionPlan: (plan: Omit<ActionPlanItem, 'id'>) => void;
  updateActionPlanProgress: (id: string, progress: number) => void;
  togglePeerChecklist: (id: string) => void;
  addPeerChecklistTask: (item: Omit<PeerVisitChecklistItem, 'id'>) => void;
  addTimelineMilestone: (item: Omit<TimelineMilestone, 'id'>) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (next: AccreditationSettingsState) => void;
}

const AccreditationContext = createContext<AccreditationContextValue | null>(null);

export const AccreditationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeModule, setActiveModuleState] = useState<AccreditationModuleId>(readInitialModule);
  const [cycle, setCycle] = useState<AccreditationCycle>('2025-26');

  const setActiveModule = useCallback((id: AccreditationModuleId) => {
    setActiveModuleState(id);
    try {
      window.sessionStorage.setItem(ACC_MODULE_STORAGE_KEY, id);
      const nextHash = id === 'dashboard' ? '#accreditation/dashboard' : `#accreditation/${id}`;
      if (window.location.hash !== nextHash) {
        window.history.replaceState(null, '', nextHash);
      }
    } catch {
      // Ignore history/storage errors in restricted iframe contexts
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      const fromUrl = parseModuleFromLocation();
      if (fromUrl) {
        setActiveModuleState(fromUrl);
        try {
          window.sessionStorage.setItem(ACC_MODULE_STORAGE_KEY, fromUrl);
        } catch {
          // Ignore storage errors
        }
      }
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const [bodies, setBodies] = useState(INITIAL_ACCREDITATION_BODIES);
  const [naacItems, setNaacItems] = useState(INITIAL_NAAC_ITEMS);
  const [nbaItems] = useState(INITIAL_NBA_ITEMS);
  const [nirfParams] = useState(INITIAL_NIRF_PARAMS);
  const [criteriaRubric, setCriteriaRubric] = useState(INITIAL_CRITERIA_RUBRIC);
  const [reportDrafts, setReportDrafts] = useState(INITIAL_REPORT_DRAFTS);
  const [deptAccreditation, setDeptAccreditation] = useState(INITIAL_DEPT_ACCREDITATION);
  const [institutionalData, setInstitutionalData] = useState(INITIAL_INSTITUTIONAL_DATA);
  const [evidenceDocs, setEvidenceDocs] = useState(INITIAL_EVIDENCE_DOCS);
  const [complianceItems, setComplianceItems] = useState(INITIAL_COMPLIANCE_ITEMS);
  const [domainAssessments] = useState(INITIAL_DOMAIN_ASSESSMENTS);
  const [gaps, setGaps] = useState(INITIAL_GAP_ITEMS);
  const [actionPlans, setActionPlans] = useState(INITIAL_ACTION_PLANS);
  const [peerChecklist, setPeerChecklist] = useState(INITIAL_PEER_VISIT_CHECKLIST);
  const [timeline, setTimeline] = useState(INITIAL_TIMELINE_MILESTONES);
  const [notifications, setNotifications] = useState(INITIAL_ACC_NOTIFICATIONS);
  const [activities, setActivities] = useState(INITIAL_ACC_ACTIVITIES);
  const [settings, setSettings] = useState(INITIAL_ACC_SETTINGS);
  const [toasts, setToasts] = useState<AccToast[]>([]);

  const showToast = useCallback((text: string, tone: AccToast['tone'] = 'success') => {
    const id = `acc-toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logActivity = useCallback((action: string, unit: string) => {
    setActivities((prev) => [
      {
        id: `AA-${Date.now()}`,
        action,
        actor: 'Dr. Meenakshi Sundaram',
        unit,
        timestamp: 'Just now',
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const addAccreditationBody = useCallback(
    (item: Omit<AccreditationBodySetup, 'id'>) => {
      const id = `ACC-${String(bodies.length + 1).padStart(2, '0')}`;
      setBodies((prev) => [...prev, { ...item, id }]);
      logActivity(`Configured accreditation cycle for ${item.body}`, 'Accreditation Setup');
      showToast(`${item.body} cycle registered`);
    },
    [bodies.length, logActivity, showToast]
  );

  const updateNAACStatus = useCallback(
    (id: string, status: AccStatus, completion?: number) => {
      setNaacItems((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status, completion: completion ?? c.completion } : c
        )
      );
      logActivity(`Updated NAAC criterion ${id} status to ${status}`, 'NAAC Accreditation');
      showToast(`NAAC criterion status set to ${status}`);
    },
    [logActivity, showToast]
  );

  const updateReportDVV = useCallback(
    (id: string, dvvState: ReportDraftItem['dvvState'], notes?: string) => {
      setReportDrafts((prev) =>
        prev.map((r) =>
          r.id === id
            ? {
                ...r,
                dvvState,
                notes: notes ?? r.notes,
                completion: dvvState === 'Verified' ? 100 : r.completion,
              }
            : r
        )
      );
      logActivity(`Updated ${id} submission status to ${dvvState}`, 'Reports & DVV');
      showToast(`Submission section marked as ${dvvState}`);
    },
    [logActivity, showToast]
  );

  const updateCriterionStatus = useCallback(
    (id: string, status: AccStatus) => {
      setCriteriaRubric((prev) => prev.map((c) => (c.id === id ? { ...c, status } : c)));
      showToast(`Criterion status updated to ${status}`);
    },
    [showToast]
  );

  const updateDeptStatus = useCallback(
    (id: string, status: AccStatus) => {
      setDeptAccreditation((prev) =>
        prev.map((d) => (d.id === id ? { ...d, status } : d))
      );
      logActivity(`Updated department accreditation status (${id}) to ${status}`, 'Departments');
      showToast(`Department status updated to ${status}`);
    },
    [logActivity, showToast]
  );

  const toggleInstitutionalVerified = useCallback(
    (id: string) => {
      setInstitutionalData((prev) =>
        prev.map((r) => (r.id === id ? { ...r, verified: !r.verified } : r))
      );
      showToast('Institutional dataset verification toggled', 'info');
    },
    [showToast]
  );

  const addEvidenceDoc = useCallback(
    (doc: Omit<EvidenceDocument, 'id'>) => {
      const id = `EV-${String(evidenceDocs.length + 1).padStart(2, '0')}`;
      setEvidenceDocs((prev) => [{ ...doc, id }, ...prev]);
      logActivity(`Uploaded ${doc.code}: ${doc.title}`, doc.department);
      showToast(`Uploaded "${doc.fileName}" to Evidence Repository`);
    },
    [evidenceDocs.length, logActivity, showToast]
  );

  const updateEvidenceStatus = useCallback(
    (id: string, status: EvidenceDocument['status']) => {
      setEvidenceDocs((prev) => prev.map((d) => (d.id === id ? { ...d, status } : d)));
      logActivity(`Marked evidence ${id} as ${status}`, 'Evidence Repository');
      showToast(`Document marked as ${status}`);
    },
    [logActivity, showToast]
  );

  const updateComplianceStatus = useCallback(
    (id: string, status: AccStatus, pct?: number) => {
      setComplianceItems((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, status, compliancePct: pct ?? c.compliancePct } : c
        )
      );
      showToast(`Compliance requirement updated to ${status}`);
    },
    [showToast]
  );

  const addGapItem = useCallback(
    (gap: Omit<GapAnalysisItem, 'id'>) => {
      const id = `GAP-${String(gaps.length + 1).padStart(2, '0')}`;
      setGaps((prev) => [{ ...gap, id }, ...prev]);
      logActivity(`Logged ${gap.severity} ${gap.framework} gap for ${gap.department}`, gap.department);
      showToast(`Accreditation gap ${id} logged`);
    },
    [gaps.length, logActivity, showToast]
  );

  const updateGapStatus = useCallback(
    (id: string, status: GapAnalysisItem['status']) => {
      setGaps((prev) => prev.map((g) => (g.id === id ? { ...g, status } : g)));
      showToast(`Gap ${id} marked as ${status}`);
    },
    [showToast]
  );

  const addActionPlan = useCallback(
    (plan: Omit<ActionPlanItem, 'id'>) => {
      const id = `ACTP-${String(actionPlans.length + 1).padStart(2, '0')}`;
      setActionPlans((prev) => [{ ...plan, id }, ...prev]);
      logActivity(`Created action plan: ${plan.title}`, plan.department);
      showToast(`Action plan "${plan.title}" created`);
    },
    [actionPlans.length, logActivity, showToast]
  );

  const updateActionPlanProgress = useCallback(
    (id: string, progress: number) => {
      setActionPlans((prev) =>
        prev.map((a) =>
          a.id === id
            ? { ...a, progress, status: progress >= 100 ? 'Completed' : 'In Progress' }
            : a
        )
      );
      showToast(`Action plan progress updated to ${progress}%`);
    },
    [showToast]
  );

  const togglePeerChecklist = useCallback(
    (id: string) => {
      setPeerChecklist((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, completed: !item.completed } : item
        )
      );
      showToast('Peer visit readiness item updated', 'info');
    },
    [showToast]
  );

  const addPeerChecklistTask = useCallback(
    (item: Omit<PeerVisitChecklistItem, 'id'>) => {
      const id = `PTV-${String(peerChecklist.length + 1).padStart(2, '0')}`;
      setPeerChecklist((prev) => [...prev, { ...item, id }]);
      showToast('Peer Team Visit task added');
    },
    [peerChecklist.length, showToast]
  );

  const addTimelineMilestone = useCallback(
    (item: Omit<TimelineMilestone, 'id'>) => {
      const id = `TM-${String(timeline.length + 1).padStart(2, '0')}`;
      setTimeline((prev) => [...prev, { ...item, id }]);
      logActivity(`Scheduled ${item.framework} milestone: ${item.title}`, 'Timeline');
      showToast('Accreditation milestone added to timeline');
    },
    [timeline.length, logActivity, showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All accreditation alerts marked read', 'info');
  }, [showToast]);

  const updateSettings = useCallback(
    (next: AccreditationSettingsState) => {
      setSettings(next);
      showToast('Accreditation ERP settings saved');
    },
    [showToast]
  );

  return (
    <AccreditationContext.Provider
      value={{
        activeModule,
        setActiveModule,
        cycle,
        setCycle,
        bodies,
        naacItems,
        nbaItems,
        nirfParams,
        criteriaRubric,
        reportDrafts,
        deptAccreditation,
        institutionalData,
        evidenceDocs,
        complianceItems,
        domainAssessments,
        gaps,
        actionPlans,
        peerChecklist,
        timeline,
        notifications,
        activities,
        settings,
        toasts,
        showToast,
        dismissToast,
        addAccreditationBody,
        updateNAACStatus,
        updateReportDVV,
        updateCriterionStatus,
        updateDeptStatus,
        toggleInstitutionalVerified,
        addEvidenceDoc,
        updateEvidenceStatus,
        updateComplianceStatus,
        addGapItem,
        updateGapStatus,
        addActionPlan,
        updateActionPlanProgress,
        togglePeerChecklist,
        addPeerChecklistTask,
        addTimelineMilestone,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
      }}
    >
      {children}
    </AccreditationContext.Provider>
  );
};

export function useAccreditation(): AccreditationContextValue {
  const ctx = useContext(AccreditationContext);
  if (!ctx) throw new Error('useAccreditation must be used inside AccreditationProvider');
  return ctx;
}

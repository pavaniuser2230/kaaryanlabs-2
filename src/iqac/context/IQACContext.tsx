import React, { createContext, useContext, useState, useCallback } from 'react';
import type {
  AcademicAuditRecord,
  AcademicYear,
  ActivityEvent,
  AQARSection,
  ATRItem,
  BestPracticeRecord,
  CourseOutcomeRecord,
  DepartmentQualityReport,
  DocumentItem,
  ExtensionActivity,
  FDPRecord,
  IQACMeeting,
  IQACMember,
  IQACModuleId,
  IQACSettingsState,
  NAACCriterion,
  NBAProgram,
  NotificationItem,
  PendingApproval,
  PortalMode,
  ProgramOutcomeRecord,
  QualityIndicator,
  QualityInitiative,
  ResearchRecord,
  SSRMetricItem,
  StudentFeedbackCycle,
  WorkflowStatus,
} from '../types';
import {
  INITIAL_ACADEMIC_AUDITS,
  INITIAL_ACTIVITY_FEED,
  INITIAL_AQAR_SECTIONS,
  INITIAL_ATR_ITEMS,
  INITIAL_BEST_PRACTICES,
  INITIAL_CO_RECORDS,
  INITIAL_DEPARTMENT_REPORTS,
  INITIAL_DOCUMENTS,
  INITIAL_EXTENSION_ACTIVITIES,
  INITIAL_FDP_RECORDS,
  INITIAL_FEEDBACK_CYCLES,
  INITIAL_IQAC_MEMBERS,
  INITIAL_MEETINGS,
  INITIAL_NAAC_CRITERIA,
  INITIAL_NBA_PROGRAMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PENDING_APPROVALS,
  INITIAL_PO_RECORDS,
  INITIAL_QUALITY_INDICATORS,
  INITIAL_QUALITY_INITIATIVES,
  INITIAL_RESEARCH_RECORDS,
  INITIAL_SETTINGS,
  INITIAL_SSR_METRICS,
} from '../data/iqacMockData';

export interface ToastMessage {
  id: string;
  text: string;
  tone: 'info' | 'success' | 'warning';
}

interface IQACContextValue {
  activeModule: IQACModuleId;
  setActiveModule: (module: IQACModuleId) => void;
  portalMode: PortalMode;
  setPortalMode: (mode: PortalMode) => void;
  academicYear: AcademicYear;
  setAcademicYear: (yr: AcademicYear) => void;
  members: IQACMember[];
  naacCriteria: NAACCriterion[];
  nbaPrograms: NBAProgram[];
  aqarSections: AQARSection[];
  ssrMetrics: SSRMetricItem[];
  qualityIndicators: QualityIndicator[];
  academicAudits: AcademicAuditRecord[];
  departmentReports: DepartmentQualityReport[];
  fdpRecords: FDPRecord[];
  feedbackCycles: StudentFeedbackCycle[];
  coRecords: CourseOutcomeRecord[];
  poRecords: ProgramOutcomeRecord[];
  bestPractices: BestPracticeRecord[];
  researchRecords: ResearchRecord[];
  extensionActivities: ExtensionActivity[];
  qualityInitiatives: QualityInitiative[];
  meetings: IQACMeeting[];
  atrItems: ATRItem[];
  documents: DocumentItem[];
  pendingApprovals: PendingApproval[];
  notifications: NotificationItem[];
  activities: ActivityEvent[];
  settings: IQACSettingsState;
  toasts: ToastMessage[];
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  dismissToast: (id: string) => void;
  handleApprovalDecision: (id: string, decision: 'Approved' | 'Revision Requested') => void;
  addMember: (member: Omit<IQACMember, 'id'>) => void;
  removeMember: (id: string) => void;
  updateNAACMetricStatus: (criterionId: string, metricCode: string, status: WorkflowStatus) => void;
  updateAQARStatus: (id: string, status: WorkflowStatus, completion?: number) => void;
  updateSSRStatus: (id: string, dvvStatus: SSRMetricItem['dvvStatus'], dvvNote?: string) => void;
  addAuditRecord: (record: Omit<AcademicAuditRecord, 'id'>) => void;
  updateDeptReportStatus: (id: string, status: WorkflowStatus) => void;
  addFDPRecord: (record: Omit<FDPRecord, 'id'>) => void;
  addFeedbackCycle: (cycle: Omit<StudentFeedbackCycle, 'id'>) => void;
  addBestPractice: (practice: Omit<BestPracticeRecord, 'id'>) => void;
  addResearchRecord: (record: Omit<ResearchRecord, 'id'>) => void;
  addExtensionActivity: (activity: Omit<ExtensionActivity, 'id'>) => void;
  addQualityInitiative: (initiative: Omit<QualityInitiative, 'id'>) => void;
  updateInitiativeProgress: (id: string, progress: number) => void;
  addMeeting: (meeting: Omit<IQACMeeting, 'id'>) => void;
  addATRItem: (item: Omit<ATRItem, 'id'>) => void;
  updateATRStatus: (id: string, status: WorkflowStatus, completion: number) => void;
  addDocument: (doc: Omit<DocumentItem, 'id'>) => void;
  toggleDocumentVerified: (id: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (next: IQACSettingsState) => void;
}

const IQACContext = createContext<IQACContextValue | null>(null);

export const IQACProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeModule, setActiveModule] = useState<IQACModuleId>('dashboard');
  const [portalMode, setPortalMode] = useState<PortalMode>('iqac');
  const [academicYear, setAcademicYear] = useState<AcademicYear>('2025-26');

  const [members, setMembers] = useState<IQACMember[]>(INITIAL_IQAC_MEMBERS);
  const [naacCriteria, setNaacCriteria] = useState<NAACCriterion[]>(INITIAL_NAAC_CRITERIA);
  const [nbaPrograms] = useState<NBAProgram[]>(INITIAL_NBA_PROGRAMS);
  const [aqarSections, setAqarSections] = useState<AQARSection[]>(INITIAL_AQAR_SECTIONS);
  const [ssrMetrics, setSsrMetrics] = useState<SSRMetricItem[]>(INITIAL_SSR_METRICS);
  const [qualityIndicators] = useState<QualityIndicator[]>(INITIAL_QUALITY_INDICATORS);
  const [academicAudits, setAcademicAudits] = useState<AcademicAuditRecord[]>(INITIAL_ACADEMIC_AUDITS);
  const [departmentReports, setDepartmentReports] = useState<DepartmentQualityReport[]>(INITIAL_DEPARTMENT_REPORTS);
  const [fdpRecords, setFdpRecords] = useState<FDPRecord[]>(INITIAL_FDP_RECORDS);
  const [feedbackCycles, setFeedbackCycles] = useState<StudentFeedbackCycle[]>(INITIAL_FEEDBACK_CYCLES);
  const [coRecords] = useState<CourseOutcomeRecord[]>(INITIAL_CO_RECORDS);
  const [poRecords] = useState<ProgramOutcomeRecord[]>(INITIAL_PO_RECORDS);
  const [bestPractices, setBestPractices] = useState<BestPracticeRecord[]>(INITIAL_BEST_PRACTICES);
  const [researchRecords, setResearchRecords] = useState<ResearchRecord[]>(INITIAL_RESEARCH_RECORDS);
  const [extensionActivities, setExtensionActivities] = useState<ExtensionActivity[]>(INITIAL_EXTENSION_ACTIVITIES);
  const [qualityInitiatives, setQualityInitiatives] = useState<QualityInitiative[]>(INITIAL_QUALITY_INITIATIVES);
  const [meetings, setMeetings] = useState<IQACMeeting[]>(INITIAL_MEETINGS);
  const [atrItems, setAtrItems] = useState<ATRItem[]>(INITIAL_ATR_ITEMS);
  const [documents, setDocuments] = useState<DocumentItem[]>(INITIAL_DOCUMENTS);
  const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>(INITIAL_PENDING_APPROVALS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [activities, setActivities] = useState<ActivityEvent[]>(INITIAL_ACTIVITY_FEED);
  const [settings, setSettings] = useState<IQACSettingsState>(INITIAL_SETTINGS);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, text, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logActivity = useCallback((action: string, department: string, category: string) => {
    setActivities((prev) => [
      {
        id: `ACT-${Date.now()}`,
        action,
        department,
        actor: 'Dr. Meenakshi Sundaram',
        category,
        timestamp: 'Just now',
      },
      ...prev.slice(0, 14),
    ]);
  }, []);

  const handleApprovalDecision = useCallback(
    (id: string, decision: 'Approved' | 'Revision Requested') => {
      const target = pendingApprovals.find((a) => a.id === id);
      setPendingApprovals((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: decision } : item))
      );
      if (target) {
        logActivity(`${decision}: ${target.title}`, target.department, target.type);
        showToast(
          decision === 'Approved'
            ? `Approved "${target.title}"`
            : `Requested revision on "${target.title}"`,
          decision === 'Approved' ? 'success' : 'warning'
        );
      }
    },
    [pendingApprovals, logActivity, showToast]
  );

  const addMember = useCallback(
    (member: Omit<IQACMember, 'id'>) => {
      const id = `MEM-${String(members.length + 1).padStart(2, '0')}`;
      setMembers((prev) => [...prev, { ...member, id }]);
      logActivity(`Added ${member.name} to IQAC Committee (${member.roleInIQAC})`, member.department, 'IQAC Setup');
      showToast(`${member.name} added to IQAC Committee`);
    },
    [members.length, logActivity, showToast]
  );

  const removeMember = useCallback(
    (id: string) => {
      const target = members.find((m) => m.id === id);
      setMembers((prev) => prev.filter((m) => m.id !== id));
      if (target) showToast(`Removed ${target.name} from IQAC Committee`, 'info');
    },
    [members, showToast]
  );

  const updateNAACMetricStatus = useCallback(
    (criterionId: string, metricCode: string, status: WorkflowStatus) => {
      setNaacCriteria((prev) =>
        prev.map((crit) => {
          if (crit.id !== criterionId) return crit;
          const updatedMetrics = crit.metrics.map((m) =>
            m.code === metricCode ? { ...m, status } : m
          );
          const approvedCount = updatedMetrics.filter(
            (m) => m.status === 'Approved' || m.status === 'Completed'
          ).length;
          const completion = Math.min(100, Math.round((approvedCount / updatedMetrics.length) * 100));
          return {
            ...crit,
            metrics: updatedMetrics,
            completion: Math.max(crit.completion, completion),
            lastUpdated: '2026-12-06',
          };
        })
      );
      logActivity(`Updated NAAC Metric ${metricCode} status to ${status}`, 'IQAC Core', 'NAAC Accreditation');
      showToast(`NAAC Metric ${metricCode} marked as ${status}`);
    },
    [logActivity, showToast]
  );

  const updateAQARStatus = useCallback(
    (id: string, status: WorkflowStatus, completion?: number) => {
      setAqarSections((prev) =>
        prev.map((sec) =>
          sec.id === id
            ? {
                ...sec,
                status,
                completion: completion ?? (status === 'Approved' ? 100 : sec.completion),
              }
            : sec
        )
      );
      logActivity(`Updated AQAR section ${id} to ${status}`, 'IQAC Central', 'AQAR Management');
      showToast(`AQAR section updated to ${status}`);
    },
    [logActivity, showToast]
  );

  const updateSSRStatus = useCallback(
    (id: string, dvvStatus: SSRMetricItem['dvvStatus'], dvvNote?: string) => {
      setSsrMetrics((prev) =>
        prev.map((m) =>
          m.id === id
            ? { ...m, dvvStatus, dvvNote: dvvNote ?? m.dvvNote, updatedAt: '2026-12-06' }
            : m
        )
      );
      logActivity(`Updated SSR metric ${id} DVV status to ${dvvStatus}`, 'IQAC Central', 'SSR Management');
      showToast(`SSR DVV status updated to ${dvvStatus}`);
    },
    [logActivity, showToast]
  );

  const addAuditRecord = useCallback(
    (record: Omit<AcademicAuditRecord, 'id'>) => {
      const id = `AUD-${201 + academicAudits.length}`;
      setAcademicAudits((prev) => [{ ...record, id }, ...prev]);
      logActivity(`Scheduled ${record.auditType} for ${record.department}`, record.department, 'Academic Audit');
      showToast(`Audit record created for ${record.department}`);
    },
    [academicAudits.length, logActivity, showToast]
  );

  const updateDeptReportStatus = useCallback(
    (id: string, status: WorkflowStatus) => {
      const rep = departmentReports.find((r) => r.id === id);
      setDepartmentReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
      if (rep) {
        logActivity(`Marked ${rep.department} quality report as ${status}`, rep.department, 'Department Reports');
        showToast(`${rep.department} report marked as ${status}`);
      }
    },
    [departmentReports, logActivity, showToast]
  );

  const addFDPRecord = useCallback(
    (record: Omit<FDPRecord, 'id'>) => {
      const id = `FDP-${101 + fdpRecords.length}`;
      setFdpRecords((prev) => [{ ...record, id }, ...prev]);
      logActivity(`Added ${record.type}: ${record.title}`, record.department, 'Faculty Development');
      showToast(`Program "${record.title}" registered`);
    },
    [fdpRecords.length, logActivity, showToast]
  );

  const addFeedbackCycle = useCallback(
    (cycle: Omit<StudentFeedbackCycle, 'id'>) => {
      const id = `FB-${String(feedbackCycles.length + 1).padStart(2, '0')}`;
      setFeedbackCycles((prev) => [{ ...cycle, id }, ...prev]);
      logActivity(`Launched feedback survey for ${cycle.program}`, cycle.department, 'Student Feedback');
      showToast(`Feedback cycle launched for ${cycle.program}`);
    },
    [feedbackCycles.length, logActivity, showToast]
  );

  const addBestPractice = useCallback(
    (practice: Omit<BestPracticeRecord, 'id'>) => {
      const id = `BP-${String(bestPractices.length + 1).padStart(2, '0')}`;
      setBestPractices((prev) => [{ ...practice, id }, ...prev]);
      logActivity(`Documented Best Practice: ${practice.title}`, 'IQAC Core', 'Best Practices');
      showToast(`Best Practice "${practice.title}" added`);
    },
    [bestPractices.length, logActivity, showToast]
  );

  const addResearchRecord = useCallback(
    (record: Omit<ResearchRecord, 'id'>) => {
      const id = `RES-${String(researchRecords.length + 1).padStart(2, '0')}`;
      setResearchRecords((prev) => [{ ...record, id }, ...prev]);
      logActivity(`Logged ${record.category}: ${record.title}`, record.department, 'Research & Innovation');
      showToast(`Research entry recorded`);
    },
    [researchRecords.length, logActivity, showToast]
  );

  const addExtensionActivity = useCallback(
    (activity: Omit<ExtensionActivity, 'id'>) => {
      const id = `EXT-${String(extensionActivities.length + 1).padStart(2, '0')}`;
      setExtensionActivities((prev) => [{ ...activity, id }, ...prev]);
      logActivity(`Recorded ${activity.unit} outreach: ${activity.title}`, activity.department, 'Extension Activities');
      showToast(`Extension activity logged`);
    },
    [extensionActivities.length, logActivity, showToast]
  );

  const addQualityInitiative = useCallback(
    (initiative: Omit<QualityInitiative, 'id'>) => {
      const id = `QI-${101 + qualityInitiatives.length}`;
      setQualityInitiatives((prev) => [{ ...initiative, id }, ...prev]);
      logActivity(`Launched Quality Initiative: ${initiative.title}`, initiative.leadUnit, 'Quality Initiatives');
      showToast(`Quality initiative "${initiative.title}" created`);
    },
    [qualityInitiatives.length, logActivity, showToast]
  );

  const updateInitiativeProgress = useCallback(
    (id: string, progress: number) => {
      setQualityInitiatives((prev) =>
        prev.map((q) =>
          q.id === id
            ? {
                ...q,
                progress,
                status: progress >= 100 ? 'Completed' : 'In Progress',
              }
            : q
        )
      );
      showToast(`Initiative progress updated to ${progress}%`);
    },
    [showToast]
  );

  const addMeeting = useCallback(
    (meeting: Omit<IQACMeeting, 'id'>) => {
      const id = `MTG-26-0${meetings.length + 1}`;
      setMeetings((prev) => [{ ...meeting, id }, ...prev]);
      logActivity(`Scheduled ${meeting.meetingNo}: ${meeting.title}`, 'IQAC Secretariat', 'Meetings');
      showToast(`IQAC meeting "${meeting.meetingNo}" scheduled`);
    },
    [meetings.length, logActivity, showToast]
  );

  const addATRItem = useCallback(
    (item: Omit<ATRItem, 'id'>) => {
      const id = `ATR-${String(atrItems.length + 1).padStart(2, '0')}`;
      setAtrItems((prev) => [{ ...item, id }, ...prev]);
      logActivity(`Logged ATR item for ${item.department}`, item.department, 'Action Taken Reports');
      showToast(`ATR entry created`);
    },
    [atrItems.length, logActivity, showToast]
  );

  const updateATRStatus = useCallback(
    (id: string, status: WorkflowStatus, completion: number) => {
      setAtrItems((prev) =>
        prev.map((a) => (a.id === id ? { ...a, status, completion } : a))
      );
      showToast(`ATR item marked ${status} (${completion}%)`);
    },
    [showToast]
  );

  const addDocument = useCallback(
    (doc: Omit<DocumentItem, 'id'>) => {
      const id = `DOC-${String(documents.length + 1).padStart(2, '0')}`;
      setDocuments((prev) => [{ ...doc, id }, ...prev]);
      logActivity(`Uploaded ${doc.docCode}: ${doc.title}`, doc.department, 'Document Repository');
      showToast(`Document "${doc.title}" uploaded to repository`);
    },
    [documents.length, logActivity, showToast]
  );

  const toggleDocumentVerified = useCallback(
    (id: string) => {
      setDocuments((prev) =>
        prev.map((d) => (d.id === id ? { ...d, verified: !d.verified } : d))
      );
      showToast('Document verification status updated', 'info');
    },
    [showToast]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    showToast('All notifications marked as read', 'info');
  }, [showToast]);

  const updateSettings = useCallback(
    (next: IQACSettingsState) => {
      setSettings(next);
      showToast('IQAC ERP settings saved successfully');
    },
    [showToast]
  );

  return (
    <IQACContext.Provider
      value={{
        activeModule,
        setActiveModule,
        portalMode,
        setPortalMode,
        academicYear,
        setAcademicYear,
        members,
        naacCriteria,
        nbaPrograms,
        aqarSections,
        ssrMetrics,
        qualityIndicators,
        academicAudits,
        departmentReports,
        fdpRecords,
        feedbackCycles,
        coRecords,
        poRecords,
        bestPractices,
        researchRecords,
        extensionActivities,
        qualityInitiatives,
        meetings,
        atrItems,
        documents,
        pendingApprovals,
        notifications,
        activities,
        settings,
        toasts,
        showToast,
        dismissToast,
        handleApprovalDecision,
        addMember,
        removeMember,
        updateNAACMetricStatus,
        updateAQARStatus,
        updateSSRStatus,
        addAuditRecord,
        updateDeptReportStatus,
        addFDPRecord,
        addFeedbackCycle,
        addBestPractice,
        addResearchRecord,
        addExtensionActivity,
        addQualityInitiative,
        updateInitiativeProgress,
        addMeeting,
        addATRItem,
        updateATRStatus,
        addDocument,
        toggleDocumentVerified,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
      }}
    >
      {children}
    </IQACContext.Provider>
  );
};

export function useIQAC(): IQACContextValue {
  const ctx = useContext(IQACContext);
  if (!ctx) throw new Error('useIQAC must be used inside IQACProvider');
  return ctx;
}

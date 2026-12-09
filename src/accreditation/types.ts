export type AccreditationModuleId =
  | 'dashboard'
  | 'accreditation-setup'
  | 'naac'
  | 'nba'
  | 'nirf'
  | 'criteria'
  | 'ssr'
  | 'sar'
  | 'aqar'
  | 'criteria-assessment'
  | 'department-accreditation'
  | 'institutional-data'
  | 'evidence-repository'
  | 'compliance'
  | 'quality-indicators'
  | 'academic-assessment'
  | 'research-assessment'
  | 'faculty-assessment'
  | 'student-assessment'
  | 'infrastructure-assessment'
  | 'gap-analysis'
  | 'action-plan'
  | 'peer-team-visit'
  | 'timeline'
  | 'reports'
  | 'notifications'
  | 'settings';

export type ERPWorkspace = 'accreditation' | 'iqac' | 'exam-controller';

export type AccreditationCycle = '2025-26' | '2024-25' | '2023-24';

export type AccStatus =
  | 'Completed'
  | 'Verified'
  | 'Approved'
  | 'In Progress'
  | 'Pending Review'
  | 'Action Required'
  | 'Scheduled'
  | 'Compliant'
  | 'Overdue';

export interface AccreditationNavItem {
  id: AccreditationModuleId;
  label: string;
  group: string;
}

export interface AccreditationBodySetup {
  id: string;
  body: 'NAAC' | 'NBA' | 'NIRF' | 'UGC-12B / 2(f)' | 'ISO 21001:2018';
  cycle: string;
  coordinator: string;
  targetGradeOrRank: string;
  validUntil: string;
  progress: number;
  status: AccStatus;
}

export interface NAACCriterionItem {
  id: string;
  number: string;
  title: string;
  weight: number;
  completion: number;
  estimatedGPA: number;
  verifiedMetrics: number;
  totalMetrics: number;
  lead: string;
  status: AccStatus;
}

export interface NBAProgramItem {
  id: string;
  program: string;
  code: string;
  tier: 'Tier-I' | 'Tier-II';
  sarProgress: number;
  scoreOutOf1000: number;
  coPoScore: number;
  validity: string;
  status: AccStatus;
  criteriaBreakdown: number[];
}

export interface NIRFParameter {
  id: string;
  code: 'TLR' | 'RP' | 'GO' | 'OI' | 'PR';
  name: string;
  weight: number;
  score: number;
  previousScore: number;
  targetScore: number;
  leadUnit: string;
  remarks: string;
}

export interface CriterionRubricItem {
  id: string;
  framework: 'NAAC' | 'NBA' | 'NIRF';
  criterionCode: string;
  title: string;
  metricType: 'Quantitative' | 'Qualitative' | 'Composite';
  weightage: number;
  achievedScore: number;
  maxScore: number;
  evidenceUploaded: number;
  evidenceRequired: number;
  owner: string;
  status: AccStatus;
}

export interface ReportDraftItem {
  id: string;
  type: 'SSR' | 'SAR' | 'AQAR';
  sectionCode: string;
  title: string;
  programOrScope: string;
  owner: string;
  completion: number;
  dueDate: string;
  dvvState: 'Verified' | 'Clarification Open' | 'Submitted' | 'Drafting';
  notes: string;
}

export interface DepartmentAccreditationItem {
  id: string;
  code: string;
  department: string;
  hod: string;
  naacReadiness: number;
  nbaReadiness: number;
  docsSubmitted: number;
  docsRequired: number;
  openGaps: number;
  complianceScore: number;
  status: AccStatus;
}

export interface InstitutionalDataRecord {
  id: string;
  domain: 'Student Intake' | 'Faculty Roster' | 'Finance & Grants' | 'Campus Infrastructure' | 'Placement & Progression';
  metricName: string;
  ay2023_24: string;
  ay2024_25: string;
  ay2025_26: string;
  sourceCell: string;
  verified: boolean;
}

export interface EvidenceDocument {
  id: string;
  code: string;
  title: string;
  framework: 'NAAC' | 'NBA' | 'NIRF' | 'Compliance';
  criterionRef: string;
  department: string;
  fileName: string;
  fileType: 'PDF' | 'XLSX' | 'DOCX';
  fileSize: string;
  uploadedBy: string;
  uploadedDate: string;
  status: 'Verified' | 'Pending Review' | 'Missing Evidence';
}

export interface ComplianceItem {
  id: string;
  authority: 'UGC' | 'AICTE' | 'NAAC' | 'NBA' | 'NIRF' | 'State Higher Ed';
  requirement: string;
  frequency: 'Annual' | 'Bi-Annual' | 'Cycle-Based' | 'Continuous';
  dueDate: string;
  responsibleOffice: string;
  compliancePct: number;
  status: AccStatus;
}

export interface DomainAssessmentRow {
  id: string;
  domain: 'Academic' | 'Research' | 'Faculty' | 'Student' | 'Infrastructure';
  department: string;
  indicator: string;
  benchmark: string;
  actual: string;
  score: number;
  status: AccStatus;
  remarks: string;
}

export interface GapAnalysisItem {
  id: string;
  framework: 'NAAC' | 'NBA' | 'NIRF';
  criterion: string;
  department: string;
  gapDescription: string;
  severity: 'High' | 'Medium' | 'Low';
  scoreImpact: string;
  owner: string;
  targetDate: string;
  status: 'Open' | 'Mitigating' | 'Resolved';
}

export interface ActionPlanItem {
  id: string;
  gapRef: string;
  title: string;
  framework: 'NAAC' | 'NBA' | 'NIRF' | 'Compliance';
  department: string;
  owner: string;
  startDate: string;
  dueDate: string;
  progress: number;
  status: AccStatus;
}

export interface PeerVisitChecklistItem {
  id: string;
  category: 'Documentation Room' | 'Department Presentation' | 'Campus & Labs' | 'Stakeholder Interactions' | 'Logistics & Protocol';
  task: string;
  owner: string;
  dueDate: string;
  completed: boolean;
}

export interface TimelineMilestone {
  id: string;
  framework: 'NAAC' | 'NBA' | 'NIRF' | 'AQAR';
  title: string;
  date: string;
  daysLeft: number;
  owner: string;
  phase: 'Completed' | 'Active' | 'Upcoming';
  deliverable: string;
}

export interface AccreditationNotification {
  id: string;
  title: string;
  message: string;
  category: 'Deadline' | 'Compliance' | 'Evidence' | 'Peer Visit' | 'Gap';
  timestamp: string;
  read: boolean;
  targetModule: AccreditationModuleId;
}

export interface AccreditationActivity {
  id: string;
  action: string;
  actor: string;
  unit: string;
  timestamp: string;
}

export interface AccreditationSettingsState {
  universityName: string;
  campusCode: string;
  accreditationEmail: string;
  naacCurrentCycle: string;
  nirfCategory: string;
  readinessThreshold: number;
  autoEscalateGaps: boolean;
  requireHODSignoff: boolean;
  enableDVVAlerts: boolean;
}

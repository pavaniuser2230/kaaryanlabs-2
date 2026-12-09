export type IQACModuleId =
  | 'dashboard'
  | 'iqac-setup'
  | 'naac'
  | 'nba'
  | 'aqar'
  | 'ssr'
  | 'quality-indicators'
  | 'academic-audit'
  | 'department-reports'
  | 'fdp'
  | 'student-feedback'
  | 'co-assessment'
  | 'po-assessment'
  | 'best-practices'
  | 'distinctiveness'
  | 'research'
  | 'extension'
  | 'quality-initiatives'
  | 'meetings'
  | 'atr'
  | 'documents'
  | 'reports'
  | 'notifications'
  | 'settings';

export type AcademicYear = '2025-26' | '2024-25' | '2023-24';

export type PortalMode = 'iqac' | 'exam-controller';

export type WorkflowStatus =
  | 'Completed'
  | 'In Progress'
  | 'Pending Review'
  | 'Approved'
  | 'Revision Needed'
  | 'Scheduled'
  | 'Overdue';

export interface NavItem {
  id: IQACModuleId;
  label: string;
  group: string;
  shortLabel?: string;
}

export interface IQACMember {
  id: string;
  name: string;
  designation: string;
  roleInIQAC: string;
  department: string;
  category: 'Chairperson' | 'Coordinator' | 'Faculty' | 'Management' | 'External Expert' | 'Alumni' | 'Student';
  email: string;
  tenure: string;
  status: 'Active' | 'Observer';
}

export interface NAACCriterion {
  id: string;
  number: string;
  title: string;
  weightage: number;
  completion: number;
  gradePoint: number;
  qnmTotal: number;
  qnmVerified: number;
  qlmTotal: number;
  qlmVerified: number;
  leadCoordinator: string;
  lastUpdated: string;
  metrics: {
    code: string;
    name: string;
    type: 'QnM' | 'QlM';
    weight: number;
    score: number;
    maxScore: number;
    evidenceCount: number;
    status: WorkflowStatus;
  }[];
}

export interface NBAProgram {
  id: string;
  program: string;
  department: string;
  tier: 'Tier-I' | 'Tier-II';
  cycle: string;
  totalScore: number;
  maxScore: number;
  sarCompletion: number;
  coPoAttainment: number;
  validityUntil: string;
  status: 'Accredited' | 'SAR Submitted' | 'Under Evaluation' | 'Preparation';
  criteriaScores: number[]; // 9 NBA Criteria
}

export interface AQARSection {
  id: string;
  criterion: string;
  title: string;
  owner: string;
  dueDate: string;
  completion: number;
  documentsLinked: number;
  status: WorkflowStatus;
  remarks: string;
}

export interface SSRMetricItem {
  id: string;
  section: string;
  metricCode: string;
  description: string;
  metricType: 'QnM' | 'QlM' | 'Extended Profile' | 'IIQA';
  dvvStatus: 'Verified' | 'Clarification Raised' | 'Drafting' | 'Submitted';
  assignedTo: string;
  updatedAt: string;
  dvvNote: string;
}

export interface QualityIndicator {
  id: string;
  code: string;
  indicator: string;
  category: 'Academic' | 'Research' | 'Governance' | 'Student Support' | 'Sustainability';
  currentValue: number;
  targetValue: number;
  unit: string;
  previousValue: number;
  trend: 'up' | 'down' | 'stable';
  owner: string;
}

export interface AcademicAuditRecord {
  id: string;
  department: string;
  auditType: 'Internal AAA' | 'External Peer Audit' | 'Green & Energy Audit' | 'Lab Compliance Audit';
  auditDate: string;
  leadAuditor: string;
  score: number;
  findingsCount: number;
  closedFindings: number;
  status: WorkflowStatus;
  summary: string;
}

export interface DepartmentQualityReport {
  id: string;
  department: string;
  code: string;
  hod: string;
  semester: string;
  qualityIndex: number;
  auditScore: number;
  coAttainment: number;
  feedbackRate: number;
  fdpCount: number;
  publications: number;
  submittedDate: string;
  status: WorkflowStatus;
}

export interface FDPRecord {
  id: string;
  title: string;
  type: 'FDP' | 'STTP' | 'Workshop' | 'Leadership Seminar' | 'Pedagogy Lab';
  department: string;
  resourcePerson: string;
  startDate: string;
  durationDays: number;
  participants: number;
  mode: 'On-Campus' | 'Hybrid' | 'Online';
  rating: number;
  status: 'Completed' | 'Upcoming' | 'Ongoing';
}

export interface StudentFeedbackCycle {
  id: string;
  department: string;
  program: string;
  enrolled: number;
  responses: number;
  teachingScore: number;
  curriculumScore: number;
  infrastructureScore: number;
  mentoringScore: number;
  assessmentScore: number;
  overallScore: number;
  status: 'Closed' | 'Active' | 'Action Planned';
}

export interface CourseOutcomeRecord {
  id: string;
  courseCode: string;
  courseName: string;
  department: string;
  semester: string;
  faculty: string;
  targetLevel: number;
  directAttainment: number;
  indirectAttainment: number;
  finalAttainment: number;
  status: 'Attained' | 'Gap Identified';
}

export interface ProgramOutcomeRecord {
  id: string;
  code: string;
  title: string;
  department: string;
  target: number;
  achieved: number;
  previousYear: number;
  actionPlan: string;
}

export interface BestPracticeRecord {
  id: string;
  title: string;
  domain: 'Teaching-Learning' | 'Sustainability' | 'Student Inclusion' | 'Digital Governance' | 'Industry Synergy';
  implementedSince: string;
  coordinator: string;
  objectives: string;
  context: string;
  practice: string;
  evidenceOfSuccess: string;
  impactMetric: string;
  status: 'Institutionalized' | 'Scaling' | 'Under Documentation';
}

export interface ResearchRecord {
  id: string;
  title: string;
  category: 'Scopus/WoS Journal' | 'Patent Filed' | 'Funded Grant' | 'Consultancy' | 'Seed Money';
  department: string;
  principalInvestigator: string;
  agencyOrJournal: string;
  amountOrImpact: string;
  date: string;
  status: 'Published' | 'Granted' | 'Sanctioned' | 'Under Review';
}

export interface ExtensionActivity {
  id: string;
  title: string;
  unit: 'NSS' | 'NCC' | 'Unnat Bharat Abhiyan' | 'Eco Club' | 'Community Health Cell';
  department: string;
  date: string;
  location: string;
  studentVolunteers: number;
  beneficiaries: number;
  awardsOrOutcome: string;
  status: 'Completed' | 'Scheduled';
}

export interface QualityInitiative {
  id: string;
  title: string;
  category: 'Curriculum Reform' | 'OBE Automation' | 'Faculty Mentoring' | 'Green Campus' | 'Accreditation Prep';
  leadUnit: string;
  startDate: string;
  targetDate: string;
  progress: number;
  budgetUtilized: string;
  status: WorkflowStatus;
  impactSummary: string;
}

export interface IQACMeeting {
  id: string;
  meetingNo: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  chairperson: string;
  attendeesCount: number;
  agendaCount: number;
  status: 'Upcoming' | 'Minutes Published' | 'Draft MoM';
  agendaItems: string[];
  keyResolutions: string[];
}

export interface ATRItem {
  id: string;
  meetingRef: string;
  resolution: string;
  responsibleOfficer: string;
  department: string;
  targetDate: string;
  completion: number;
  actionTaken: string;
  status: WorkflowStatus;
}

export interface DocumentItem {
  id: string;
  docCode: string;
  title: string;
  category: 'NAAC SSR' | 'AQAR' | 'NBA SAR' | 'Academic Audit' | 'Meeting Minutes' | 'Policy Manual' | 'Feedback Report';
  criterionRef: string;
  department: string;
  uploadedBy: string;
  uploadedDate: string;
  fileType: 'PDF' | 'XLSX' | 'DOCX';
  fileSize: string;
  verified: boolean;
}

export interface PendingApproval {
  id: string;
  title: string;
  module: IQACModuleId;
  submittedBy: string;
  department: string;
  submittedAt: string;
  priority: 'High' | 'Medium' | 'Normal';
  type: 'AQAR Criterion' | 'Dept Report' | 'FDP Proposal' | 'ATR Closure' | 'SSR Evidence';
  status: 'Pending' | 'Approved' | 'Revision Requested';
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  category: 'Accreditation' | 'Audit' | 'Meeting' | 'Approval' | 'Feedback';
  timestamp: string;
  read: boolean;
  targetModule: IQACModuleId;
}

export interface ActivityEvent {
  id: string;
  action: string;
  department: string;
  actor: string;
  category: string;
  timestamp: string;
}

export interface IQACSettingsState {
  universityName: string;
  iqacEmail: string;
  naacCycle: string;
  currentGrade: string;
  targetGrade: string;
  aqarSubmissionWindow: string;
  autoReminderDays: number;
  requireDualVerification: boolean;
  emailDigestEnabled: boolean;
  publicSSRPortal: boolean;
}

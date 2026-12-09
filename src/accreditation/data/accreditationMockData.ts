import type {
  AccreditationActivity,
  AccreditationBodySetup,
  AccreditationNavItem,
  AccreditationNotification,
  AccreditationSettingsState,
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

export const ACCREDITATION_SIDEBAR_MODULES: AccreditationNavItem[] = [
  { id: 'dashboard', label: 'Dashboard', group: 'Overview' },
  { id: 'accreditation-setup', label: 'Accreditation Setup', group: 'Overview' },
  { id: 'naac', label: 'NAAC Accreditation', group: 'Accreditation Frameworks' },
  { id: 'nba', label: 'NBA Accreditation', group: 'Accreditation Frameworks' },
  { id: 'nirf', label: 'NIRF Ranking', group: 'Accreditation Frameworks' },
  { id: 'criteria', label: 'Accreditation Criteria', group: 'Accreditation Frameworks' },
  { id: 'ssr', label: 'SSR Management', group: 'Reports & Submissions' },
  { id: 'sar', label: 'SAR Management', group: 'Reports & Submissions' },
  { id: 'aqar', label: 'AQAR Reports', group: 'Reports & Submissions' },
  { id: 'criteria-assessment', label: 'Criteria-wise Assessment', group: 'Evaluation & Data' },
  { id: 'department-accreditation', label: 'Department-wise Accreditation', group: 'Evaluation & Data' },
  { id: 'institutional-data', label: 'Institutional Data Management', group: 'Evaluation & Data' },
  { id: 'evidence-repository', label: 'Evidence & Document Repository', group: 'Evaluation & Data' },
  { id: 'compliance', label: 'Compliance Tracking', group: 'Evaluation & Data' },
  { id: 'quality-indicators', label: 'Quality Indicators', group: 'Evaluation & Data' },
  { id: 'academic-assessment', label: 'Academic Performance Assessment', group: 'Domain Assessments' },
  { id: 'research-assessment', label: 'Research & Innovation Assessment', group: 'Domain Assessments' },
  { id: 'faculty-assessment', label: 'Faculty Assessment', group: 'Domain Assessments' },
  { id: 'student-assessment', label: 'Student Performance Assessment', group: 'Domain Assessments' },
  { id: 'infrastructure-assessment', label: 'Infrastructure Assessment', group: 'Domain Assessments' },
  { id: 'gap-analysis', label: 'Accreditation Gap Analysis', group: 'Readiness & Governance' },
  { id: 'action-plan', label: 'Action Plan Management', group: 'Readiness & Governance' },
  { id: 'peer-team-visit', label: 'Peer Team Visit Preparation', group: 'Readiness & Governance' },
  { id: 'timeline', label: 'Accreditation Timeline', group: 'Readiness & Governance' },
  { id: 'reports', label: 'Reports & Analytics', group: 'Readiness & Governance' },
  { id: 'notifications', label: 'Notifications', group: 'Readiness & Governance' },
  { id: 'settings', label: 'Settings', group: 'Readiness & Governance' },
];

export const INITIAL_ACCREDITATION_BODIES: AccreditationBodySetup[] = [
  { id: 'ACC-01', body: 'NAAC', cycle: 'Cycle 3 (2022–2027)', coordinator: 'Dr. Meenakshi Sundaram', targetGradeOrRank: 'A+ (CGPA ≥ 3.51)', validUntil: '2027-06-30', progress: 86.4, status: 'In Progress' },
  { id: 'ACC-02', body: 'NBA', cycle: 'Tier-I Engineering (6 Programs)', coordinator: 'Dr. Arvind Deshmukh', targetGradeOrRank: '6-Year Full Accreditation', validUntil: '2029-06-30', progress: 84.2, status: 'In Progress' },
  { id: 'ACC-03', body: 'NIRF', cycle: 'India Rankings 2027', coordinator: 'Dr. Sanjay Kulkarni', targetGradeOrRank: 'Top 75 University Band', validUntil: '2027-04-30', progress: 91.0, status: 'Pending Review' },
  { id: 'ACC-04', body: 'UGC-12B / 2(f)', cycle: 'Statutory Continuous Compliance', coordinator: 'Registrar Office', targetGradeOrRank: '100% Statutory Compliance', validUntil: 'Continuous', progress: 98.0, status: 'Compliant' },
  { id: 'ACC-05', body: 'ISO 21001:2018', cycle: 'EOMS Surveillance Audit', coordinator: 'Dr. Nandini Iyer', targetGradeOrRank: 'Zero Non-Conformities', validUntil: '2028-03-31', progress: 94.0, status: 'Approved' },
];

export const INITIAL_NAAC_ITEMS: NAACCriterionItem[] = [
  { id: 'NC-1', number: 'Criterion I', title: 'Curricular Aspects', weight: 150, completion: 93, estimatedGPA: 3.71, verifiedMetrics: 11, totalMetrics: 12, lead: 'Dr. Arvind Deshmukh', status: 'Approved' },
  { id: 'NC-2', number: 'Criterion II', title: 'Teaching-Learning & Evaluation', weight: 200, completion: 89, estimatedGPA: 3.58, verifiedMetrics: 18, totalMetrics: 20, lead: 'Dr. Kavitha Subramanian', status: 'In Progress' },
  { id: 'NC-3', number: 'Criterion III', title: 'Research, Innovations & Extension', weight: 250, completion: 81, estimatedGPA: 3.38, verifiedMetrics: 18, totalMetrics: 23, lead: 'Dr. Sanjay Kulkarni', status: 'In Progress' },
  { id: 'NC-4', number: 'Criterion IV', title: 'Infrastructure & Learning Resources', weight: 100, completion: 92, estimatedGPA: 3.66, verifiedMetrics: 12, totalMetrics: 13, lead: 'Dr. Prakash Hegde', status: 'Approved' },
  { id: 'NC-5', number: 'Criterion V', title: 'Student Support & Progression', weight: 100, completion: 86, estimatedGPA: 3.50, verifiedMetrics: 12, totalMetrics: 14, lead: 'Dr. Shalini Menon', status: 'Pending Review' },
  { id: 'NC-6', number: 'Criterion VI', title: 'Governance, Leadership & Management', weight: 100, completion: 85, estimatedGPA: 3.55, verifiedMetrics: 12, totalMetrics: 14, lead: 'Dr. Meenakshi Sundaram', status: 'In Progress' },
  { id: 'NC-7', number: 'Criterion VII', title: 'Institutional Values & Best Practices', weight: 100, completion: 79, estimatedGPA: 3.44, verifiedMetrics: 9, totalMetrics: 11, lead: 'Dr. Nandini Iyer', status: 'Action Required' },
];

export const INITIAL_NBA_ITEMS: NBAProgramItem[] = [
  { id: 'NB-1', program: 'B.Tech Computer Science & Engineering', code: 'CSE', tier: 'Tier-I', sarProgress: 96, scoreOutOf1000: 798, coPoScore: 85.1, validity: 'Jun 2029', status: 'Approved', criteriaBreakdown: [55, 89, 148, 122, 164, 68, 61, 47, 44] },
  { id: 'NB-2', program: 'B.Tech Electronics & Communication', code: 'ECE', tier: 'Tier-I', sarProgress: 92, scoreOutOf1000: 764, coPoScore: 81.8, validity: 'Jun 2028', status: 'Approved', criteriaBreakdown: [52, 84, 142, 117, 156, 65, 58, 46, 44] },
  { id: 'NB-3', program: 'B.Tech Information Technology', code: 'IT', tier: 'Tier-I', sarProgress: 94, scoreOutOf1000: 752, coPoScore: 83.2, validity: 'Jun 2028', status: 'Approved', criteriaBreakdown: [51, 82, 139, 116, 153, 64, 57, 45, 45] },
  { id: 'NB-4', program: 'B.Tech Mechanical Engineering', code: 'MECH', tier: 'Tier-I', sarProgress: 86, scoreOutOf1000: 716, coPoScore: 78.6, validity: 'SAR Submitted', status: 'Pending Review', criteriaBreakdown: [49, 78, 132, 110, 147, 62, 54, 43, 41] },
  { id: 'NB-5', program: 'B.Tech Electrical & Electronics', code: 'EEE', tier: 'Tier-I', sarProgress: 79, scoreOutOf1000: 688, coPoScore: 75.4, validity: 'Visit Apr 2027', status: 'In Progress', criteriaBreakdown: [47, 75, 126, 106, 142, 60, 52, 41, 39] },
  { id: 'NB-6', program: 'B.Tech Civil Engineering', code: 'CIV', tier: 'Tier-I', sarProgress: 73, scoreOutOf1000: 652, coPoScore: 73.0, validity: 'Pre-Qualifier', status: 'Action Required', criteriaBreakdown: [45, 71, 120, 101, 134, 57, 49, 38, 37] },
];

export const INITIAL_NIRF_PARAMS: NIRFParameter[] = [
  { id: 'NR-1', code: 'TLR', name: 'Teaching, Learning & Resources', weight: 30, score: 68.4, previousScore: 64.1, targetScore: 72.0, leadUnit: 'Dean Academics & HR', remarks: 'FSR improved to 14.8:1; PhD faculty ratio up 5.3%.' },
  { id: 'NR-2', code: 'RP', name: 'Research and Professional Practice', weight: 30, score: 54.8, previousScore: 49.2, targetScore: 60.0, leadUnit: 'Dean Research & IPR', remarks: 'Scopus citations grew 24%; 19 patents granted.' },
  { id: 'NR-3', code: 'GO', name: 'Graduation Outcomes', weight: 20, score: 79.2, previousScore: 76.5, targetScore: 82.0, leadUnit: 'Exam Cell & Placements', remarks: 'Median salary rose to ₹7.6 LPA; 91.2% placement.' },
  { id: 'NR-4', code: 'OI', name: 'Outreach and Inclusivity', weight: 10, score: 66.5, previousScore: 63.0, targetScore: 70.0, leadUnit: 'Admissions & Student Welfare', remarks: '42% outside-state intake; 44% women representation.' },
  { id: 'NR-5', code: 'PR', name: 'Peer Perception', weight: 10, score: 48.2, previousScore: 42.6, targetScore: 55.0, leadUnit: 'External Relations & Alumni', remarks: 'Academic & employer survey outreach intensified.' },
];

export const INITIAL_CRITERIA_RUBRIC: CriterionRubricItem[] = [
  { id: 'CR-01', framework: 'NAAC', criterionCode: '1.1.1', title: 'NEP 2020 Outcome-Based Curriculum Implementation', metricType: 'Qualitative', weightage: 20, achievedScore: 18.5, maxScore: 20, evidenceUploaded: 14, evidenceRequired: 14, owner: 'Academic Council', status: 'Verified' },
  { id: 'CR-02', framework: 'NAAC', criterionCode: '2.4.2', title: 'Full-Time Teachers with Ph.D. / D.Sc. Qualification', metricType: 'Quantitative', weightage: 30, achievedScore: 26.8, maxScore: 30, evidenceUploaded: 28, evidenceRequired: 31, owner: 'HR & Faculty Cell', status: 'Pending Review' },
  { id: 'CR-03', framework: 'NAAC', criterionCode: '3.2.2', title: 'Extramural Research Grants (Govt. & Industry)', metricType: 'Quantitative', weightage: 35, achievedScore: 28.4, maxScore: 35, evidenceUploaded: 19, evidenceRequired: 24, owner: 'Research Cell', status: 'In Progress' },
  { id: 'CR-04', framework: 'NAAC', criterionCode: '5.2.1', title: 'Placement & Higher Studies Progression Rate', metricType: 'Quantitative', weightage: 25, achievedScore: 22.8, maxScore: 25, evidenceUploaded: 34, evidenceRequired: 34, owner: 'Career Services', status: 'Verified' },
  { id: 'CR-05', framework: 'NBA', criterionCode: 'NBA-C3', title: 'Course Outcomes & Program Outcomes Attainment', metricType: 'Composite', weightage: 175, achievedScore: 146, maxScore: 175, evidenceUploaded: 42, evidenceRequired: 45, owner: 'OBE Taskforce', status: 'In Progress' },
  { id: 'CR-06', framework: 'NBA', criterionCode: 'NBA-C5', title: 'Faculty Information & Research Contributions', metricType: 'Quantitative', weightage: 200, achievedScore: 164, maxScore: 200, evidenceUploaded: 38, evidenceRequired: 40, owner: 'Dept HODs', status: 'Approved' },
  { id: 'CR-07', framework: 'NBA', criterionCode: 'NBA-C7', title: 'Continuous Improvement Action Loops', metricType: 'Qualitative', weightage: 75, achievedScore: 61, maxScore: 75, evidenceUploaded: 16, evidenceRequired: 18, owner: 'IQAC & BoS', status: 'Pending Review' },
  { id: 'CR-08', framework: 'NIRF', criterionCode: 'NIRF-RP', title: 'Combined Metric for Publications & Quality (PU + QP)', metricType: 'Quantitative', weightage: 75, achievedScore: 54.8, maxScore: 75, evidenceUploaded: 12, evidenceRequired: 12, owner: 'Central Library', status: 'Verified' },
];

export const INITIAL_REPORT_DRAFTS: ReportDraftItem[] = [
  // SSR
  { id: 'RPT-S1', type: 'SSR', sectionCode: 'SSR-IIQA', title: 'Institutional Information for Quality Assessment', programOrScope: 'SPSU University Wide', owner: 'Accreditation Office', completion: 100, dueDate: '2026-11-30', dvvState: 'Verified', notes: 'Approved on NAAC HEI portal.' },
  { id: 'RPT-S2', type: 'SSR', sectionCode: 'SSR-EP', title: 'Extended Profile (Students, Faculty, Expenditure)', programOrScope: '5-Year Audited Data', owner: 'Finance & Exam Cell', completion: 96, dueDate: '2026-12-18', dvvState: 'Verified', notes: 'CA audited financial sheets attached.' },
  { id: 'RPT-S3', type: 'SSR', sectionCode: 'SSR-C2', title: 'Criterion II Quantitative & Qualitative Metrics', programOrScope: '18 Departments', owner: 'Dr. Kavitha Subramanian', completion: 89, dueDate: '2026-12-22', dvvState: 'Clarification Open', notes: 'Upload 6 newly awarded PhD notifications.' },
  { id: 'RPT-S4', type: 'SSR', sectionCode: 'SSR-C3', title: 'Criterion III Research Grants & Citations', programOrScope: 'Research & Innovation', owner: 'Dr. Sanjay Kulkarni', completion: 82, dueDate: '2026-12-26', dvvState: 'Clarification Open', notes: 'DST-SERB utilization certificates pending signature.' },
  // SAR
  { id: 'RPT-A1', type: 'SAR', sectionCode: 'SAR-CSE', title: 'B.Tech CSE Self Assessment Report (Part A & B)', programOrScope: 'CSE · Tier-I', owner: 'Dr. Rajeshwari Menon', completion: 96, dueDate: '2026-12-15', dvvState: 'Verified', notes: 'Ready for NBA mock peer review.' },
  { id: 'RPT-A2', type: 'SAR', sectionCode: 'SAR-MECH', title: 'B.Tech Mechanical SAR & Course Files', programOrScope: 'Mechanical · Tier-I', owner: 'Dr. Manoj Tiwari', completion: 86, dueDate: '2026-12-21', dvvState: 'Submitted', notes: 'Submitted to NBA portal; peer visit dates awaited.' },
  { id: 'RPT-A3', type: 'SAR', sectionCode: 'SAR-EEE', title: 'B.Tech EEE SAR Criteria 3–7 Compilation', programOrScope: 'EEE · Tier-I', owner: 'Dr. Latha Chandrasekar', completion: 79, dueDate: '2027-01-10', dvvState: 'Drafting', notes: 'Indirect alumni survey compilation ongoing.' },
  { id: 'RPT-A4', type: 'SAR', sectionCode: 'SAR-CIV', title: 'B.Tech Civil Engineering SAR Draft', programOrScope: 'Civil · Tier-I', owner: 'Dr. Ashok Vardhan', completion: 73, dueDate: '2027-01-20', dvvState: 'Drafting', notes: 'Lab calibration annexures under update.' },
  // AQAR
  { id: 'RPT-Q1', type: 'AQAR', sectionCode: 'AQAR-PA', title: 'AQAR 2025-26 Part A Institutional Profile', programOrScope: 'University Wide', owner: 'Dr. Meenakshi Sundaram', completion: 100, dueDate: '2026-12-15', dvvState: 'Verified', notes: 'Approved by Vice-Chancellor.' },
  { id: 'RPT-Q2', type: 'AQAR', sectionCode: 'AQAR-C1-3', title: 'AQAR Part B — Criteria I, II & III Bundle', programOrScope: 'Academic & Research', owner: 'Dr. Arvind Deshmukh', completion: 91, dueDate: '2026-12-20', dvvState: 'Submitted', notes: 'All BoS & Scopus appendices linked.' },
  { id: 'RPT-Q3', type: 'AQAR', sectionCode: 'AQAR-C4-7', title: 'AQAR Part B — Criteria IV to VII Bundle', programOrScope: 'Infra, Governance & Values', owner: 'Dr. Nandini Iyer', completion: 84, dueDate: '2026-12-28', dvvState: 'Drafting', notes: 'Awaiting final solar energy audit kWh certificate.' },
];

export const INITIAL_DEPT_ACCREDITATION: DepartmentAccreditationItem[] = [
  { id: 'DA-01', code: 'CSE', department: 'Computer Science & Engineering', hod: 'Dr. Rajeshwari Menon', naacReadiness: 94, nbaReadiness: 96, docsSubmitted: 48, docsRequired: 50, openGaps: 1, complianceScore: 98, status: 'Approved' },
  { id: 'DA-02', code: 'AIDS', department: 'Artificial Intelligence & Data Science', hod: 'Dr. Siddharth Bhat', naacReadiness: 92, nbaReadiness: 90, docsSubmitted: 44, docsRequired: 46, openGaps: 1, complianceScore: 96, status: 'Approved' },
  { id: 'DA-03', code: 'ECE', department: 'Electronics & Communication', hod: 'Dr. Venkataraman K.', naacReadiness: 89, nbaReadiness: 92, docsSubmitted: 43, docsRequired: 46, openGaps: 2, complianceScore: 95, status: 'Approved' },
  { id: 'DA-04', code: 'IT', department: 'Information Technology', hod: 'Dr. Deepa Narasimhan', naacReadiness: 90, nbaReadiness: 94, docsSubmitted: 41, docsRequired: 44, openGaps: 1, complianceScore: 96, status: 'Approved' },
  { id: 'DA-05', code: 'MBA', department: 'School of Management Studies', hod: 'Dr. Harishankar Pillai', naacReadiness: 91, nbaReadiness: 88, docsSubmitted: 38, docsRequired: 40, openGaps: 1, complianceScore: 97, status: 'Approved' },
  { id: 'DA-06', code: 'MECH', department: 'Mechanical Engineering', hod: 'Dr. Manoj Tiwari', naacReadiness: 85, nbaReadiness: 86, docsSubmitted: 39, docsRequired: 46, openGaps: 3, complianceScore: 91, status: 'Pending Review' },
  { id: 'DA-07', code: 'EEE', department: 'Electrical & Electronics Engg.', hod: 'Dr. Latha Chandrasekar', naacReadiness: 83, nbaReadiness: 79, docsSubmitted: 35, docsRequired: 44, openGaps: 4, complianceScore: 89, status: 'In Progress' },
  { id: 'DA-08', code: 'BIO', department: 'Biotechnology & Life Sciences', hod: 'Dr. Sunita Joshi', naacReadiness: 88, nbaReadiness: 84, docsSubmitted: 37, docsRequired: 40, openGaps: 2, complianceScore: 94, status: 'Approved' },
  { id: 'DA-09', code: 'CIV', department: 'Civil Engineering', hod: 'Dr. Ashok Vardhan', naacReadiness: 77, nbaReadiness: 73, docsSubmitted: 31, docsRequired: 44, openGaps: 5, complianceScore: 84, status: 'Action Required' },
  { id: 'DA-10', code: 'MATH', department: 'Mathematics & Computational Sciences', hod: 'Dr. P. Radhakrishnan', naacReadiness: 87, nbaReadiness: 85, docsSubmitted: 32, docsRequired: 35, openGaps: 1, complianceScore: 95, status: 'Approved' },
];

export const INITIAL_INSTITUTIONAL_DATA: InstitutionalDataRecord[] = [
  { id: 'ID-01', domain: 'Student Intake', metricName: 'Total Sanctioned Intake (UG + PG + Ph.D.)', ay2023_24: '3,120', ay2024_25: '3,340', ay2025_26: '3,580', sourceCell: 'Admissions Office', verified: true },
  { id: 'ID-02', domain: 'Student Intake', metricName: 'Actual Enrolment Fill Percentage', ay2023_24: '93.2%', ay2024_25: '95.4%', ay2025_26: '96.8%', sourceCell: 'Admissions Office', verified: true },
  { id: 'ID-03', domain: 'Faculty Roster', metricName: 'Full-Time Sanctioned & Working Faculty', ay2023_24: '542', ay2024_25: '586', ay2025_26: '624', sourceCell: 'HR & Faculty Affairs', verified: true },
  { id: 'ID-04', domain: 'Faculty Roster', metricName: 'Faculty Holding Ph.D. / Terminal Degree', ay2023_24: '65.4%', ay2024_25: '69.8%', ay2025_26: '74.5%', sourceCell: 'HR & Faculty Affairs', verified: true },
  { id: 'ID-05', domain: 'Finance & Grants', metricName: 'Annual Academic & Lab Capital Expenditure', ay2023_24: '₹ 18.4 Cr', ay2024_25: '₹ 21.9 Cr', ay2025_26: '₹ 24.6 Cr', sourceCell: 'Finance & Accounts', verified: true },
  { id: 'ID-06', domain: 'Finance & Grants', metricName: 'Extramural Sponsored Research Funding', ay2023_24: '₹ 4.12 Cr', ay2024_25: '₹ 5.45 Cr', ay2025_26: '₹ 6.84 Cr', sourceCell: 'Dean Research', verified: false },
  { id: 'ID-07', domain: 'Campus Infrastructure', metricName: 'ICT Smart Classrooms & Computing Terminals', ay2023_24: '142 / 2,680', ay2024_25: '158 / 2,940', ay2025_26: '174 / 3,250', sourceCell: 'IT & Estate Office', verified: true },
  { id: 'ID-08', domain: 'Placement & Progression', metricName: 'Median Placement Package (B.Tech / MBA)', ay2023_24: '₹ 6.4 LPA', ay2024_25: '₹ 7.0 LPA', ay2025_26: '₹ 7.6 LPA', sourceCell: 'Career Services', verified: true },
];

export const INITIAL_EVIDENCE_DOCS: EvidenceDocument[] = [
  { id: 'EV-01', code: 'NAAC-2.4.2-PHD', title: 'Consolidated Ph.D. Award Certificates & Joining Orders', framework: 'NAAC', criterionRef: 'Criterion II (2.4.2)', department: 'HR & Faculty Cell', fileName: 'SPSU_Faculty_PhD_DVV_2026.pdf', fileType: 'PDF', fileSize: '14.2 MB', uploadedBy: 'Dr. Kavitha Subramanian', uploadedDate: '2026-12-05', status: 'Pending Review' },
  { id: 'EV-02', code: 'NAAC-3.2.2-DST', title: 'DST-SERB & Industry Research Grant Sanction Dossier', framework: 'NAAC', criterionRef: 'Criterion III (3.2.2)', department: 'Research Cell', fileName: 'Extramural_Grants_UC_2022_26.pdf', fileType: 'PDF', fileSize: '21.8 MB', uploadedBy: 'Dr. Sanjay Kulkarni', uploadedDate: '2026-12-04', status: 'Pending Review' },
  { id: 'EV-03', code: 'NBA-CSE-COPO', title: 'B.Tech CSE Direct-Indirect CO-PO Attainment Workbook', framework: 'NBA', criterionRef: 'NBA Criterion 3', department: 'CSE', fileName: 'CSE_COPO_Attainment_2025_26.xlsx', fileType: 'XLSX', fileSize: '4.6 MB', uploadedBy: 'Dr. Rajeshwari Menon', uploadedDate: '2026-12-02', status: 'Verified' },
  { id: 'EV-04', code: 'NIRF-2027-DCS', title: 'NIRF India Rankings 2027 Audited DCS Submission Sheet', framework: 'NIRF', criterionRef: 'NIRF Full DCS', department: 'Accreditation Office', fileName: 'SPSU_NIRF_DCS_2027_Final.pdf', fileType: 'PDF', fileSize: '6.4 MB', uploadedBy: 'Dr. Meenakshi Sundaram', uploadedDate: '2026-12-06', status: 'Verified' },
  { id: 'EV-05', code: 'NAAC-7.1.6-GRN', title: 'TERI Certified Green, Energy & Environment Audit Report', framework: 'NAAC', criterionRef: 'Criterion VII (7.1.6)', department: 'Sustainability Cell', fileName: 'Green_Energy_Audit_Pending.pdf', fileType: 'PDF', fileSize: '8.9 MB', uploadedBy: 'Dr. Nandini Iyer', uploadedDate: '2026-12-01', status: 'Missing Evidence' },
  { id: 'EV-06', code: 'NBA-CIV-LABS', title: 'Civil Engineering Geotechnical & Structural Lab Calibration Log', framework: 'NBA', criterionRef: 'NBA Criterion 6', department: 'Civil Engineering', fileName: 'Civil_Lab_Calibration_2026.pdf', fileType: 'PDF', fileSize: '5.1 MB', uploadedBy: 'Dr. Ashok Vardhan', uploadedDate: '2026-11-29', status: 'Missing Evidence' },
  { id: 'EV-07', code: 'COMP-AICTE-EOA', title: 'AICTE Extension of Approval (EoA) & Mandatory Disclosure', framework: 'Compliance', criterionRef: 'AICTE Statutory', department: 'Registrar Office', fileName: 'SPSU_AICTE_EoA_2026_27.pdf', fileType: 'PDF', fileSize: '3.2 MB', uploadedBy: 'Registrar Office', uploadedDate: '2026-11-18', status: 'Verified' },
  { id: 'EV-08', code: 'NAAC-1.4.1-FDB', title: 'Stakeholder Curriculum Feedback Analysis & BoS Action Taken', framework: 'NAAC', criterionRef: 'Criterion I (1.4.1)', department: 'Academic Affairs', fileName: 'Curriculum_Feedback_ATR_2026.docx', fileType: 'DOCX', fileSize: '2.9 MB', uploadedBy: 'Dr. Arvind Deshmukh', uploadedDate: '2026-12-03', status: 'Verified' },
];

export const INITIAL_COMPLIANCE_ITEMS: ComplianceItem[] = [
  { id: 'CMP-01', authority: 'UGC', requirement: 'UGC 2(f) & 12(B) Institutional Disclosure & Anti-Ragging Affidavit', frequency: 'Annual', dueDate: '2026-12-20', responsibleOffice: 'Registrar Office', compliancePct: 100, status: 'Compliant' },
  { id: 'CMP-02', authority: 'AICTE', requirement: 'Mandatory Disclosure Portal, Faculty-Student Ratio & Lab Norms', frequency: 'Annual', dueDate: '2026-12-31', responsibleOffice: 'Dean Engineering', compliancePct: 96, status: 'Compliant' },
  { id: 'CMP-03', authority: 'NAAC', requirement: 'AQAR 2025-26 Statutory Filing & SSR Cycle 3 DVV Closure', frequency: 'Annual', dueDate: '2026-12-31', responsibleOffice: 'IQAC & Accreditation Cell', compliancePct: 88, status: 'In Progress' },
  { id: 'CMP-04', authority: 'NBA', requirement: 'Pre-Qualifier Compliance & SAR Submission for Tier-I Programs', frequency: 'Cycle-Based', dueDate: '2027-01-15', responsibleOffice: 'NBA Taskforce', compliancePct: 84, status: 'In Progress' },
  { id: 'CMP-05', authority: 'NIRF', requirement: 'Public Display of Submitted NIRF DCS Data on University Website', frequency: 'Annual', dueDate: '2026-12-24', responsibleOffice: 'Accreditation Office', compliancePct: 95, status: 'Pending Review' },
  { id: 'CMP-06', authority: 'State Higher Ed', requirement: 'AISHE Annual Higher Education Survey Data Synchronization', frequency: 'Annual', dueDate: '2027-01-10', responsibleOffice: 'ERP Data Cell', compliancePct: 100, status: 'Compliant' },
];

export const INITIAL_DOMAIN_ASSESSMENTS: DomainAssessmentRow[] = [
  // Academic
  { id: 'DOM-A1', domain: 'Academic', department: 'Computer Science & Engg.', indicator: 'NEP 2020 CBCS & Honours Track Coverage', benchmark: '≥ 90%', actual: '96.2%', score: 96, status: 'Approved', remarks: 'Full credit transfer & minor specializations live.' },
  { id: 'DOM-A2', domain: 'Academic', department: 'Electronics & Comm.', indicator: 'Experiential & Project-Based Courses', benchmark: '≥ 40%', actual: '46.5%', score: 90, status: 'Approved', remarks: 'VLSI & Embedded studio modules audited.' },
  { id: 'DOM-A3', domain: 'Academic', department: 'Civil Engineering', indicator: 'Course Outcome Attainment Threshold', benchmark: '≥ 75%', actual: '73.0%', score: 74, status: 'Action Required', remarks: 'Remedial bridge clinics initiated for Sem V.' },
  { id: 'DOM-A4', domain: 'Academic', department: 'School of Management', indicator: 'Case-Based Pedagogy & Industry Co-Teaching', benchmark: '≥ 30%', actual: '38.0%', score: 92, status: 'Approved', remarks: '22 corporate visiting faculty engaged.' },
  // Research
  { id: 'DOM-R1', domain: 'Research', department: 'Computer Science & Engg.', indicator: 'Scopus/WoS Papers per Faculty (3-Yr Avg)', benchmark: '≥ 2.5', actual: '3.6', score: 95, status: 'Approved', remarks: '48 Q1/Q2 indexed papers this academic year.' },
  { id: 'DOM-R2', domain: 'Research', department: 'Physics & Materials', indicator: 'Extramural Govt. Grants Sanctioned', benchmark: '₹ 35L', actual: '₹ 48.5L', score: 93, status: 'Approved', remarks: 'DST-SERB Core Grant active.' },
  { id: 'DOM-R3', domain: 'Research', department: 'Mechanical Engineering', indicator: 'Patents Published / Granted', benchmark: '≥ 8', actual: '11', score: 88, status: 'Verified', remarks: '4 utility patents granted in FY 2026.' },
  { id: 'DOM-R4', domain: 'Research', department: 'Civil Engineering', indicator: 'Sponsored Consultancy Revenue', benchmark: '₹ 12L', actual: '₹ 8.4L', score: 72, status: 'In Progress', remarks: 'Material testing MoU with PWD in pipeline.' },
  // Faculty
  { id: 'DOM-F1', domain: 'Faculty', department: 'All Engineering Schools', indicator: 'Faculty with Ph.D. Qualification', benchmark: '≥ 75%', actual: '74.5%', score: 89, status: 'In Progress', remarks: '14 faculty awaiting viva defense.' },
  { id: 'DOM-F2', domain: 'Faculty', department: 'University Wide', indicator: 'Student-to-Faculty Ratio (SFR)', benchmark: '≤ 15:1', actual: '14.8:1', score: 94, status: 'Approved', remarks: 'Meets NBA Tier-I & NIRF optimal band.' },
  { id: 'DOM-F3', domain: 'Faculty', department: 'University Wide', indicator: 'Faculty Completing ≥ 1 FDP / STTP Annually', benchmark: '≥ 80%', actual: '86.4%', score: 91, status: 'Verified', remarks: '1,180 certifications verified.' },
  { id: 'DOM-F4', domain: 'Faculty', department: 'Electrical & Electronics', indicator: 'Cadre Ratio (Prof : Assoc : Asst)', benchmark: '1 : 2 : 6', actual: '1 : 1.7 : 6.3', score: 80, status: 'Pending Review', remarks: '2 Associate Professor positions advertised.' },
  // Student
  { id: 'DOM-S1', domain: 'Student', department: 'University Wide', indicator: 'Graduating Cohort Placement & Higher Studies', benchmark: '≥ 85%', actual: '91.2%', score: 95, status: 'Approved', remarks: '184 pre-placement offers from capstones.' },
  { id: 'DOM-S2', domain: 'Student', department: 'Computer Science & Engg.', indicator: 'GATE / GRE / National Competitive Qualifiers', benchmark: '≥ 12%', actual: '16.4%', score: 92, status: 'Verified', remarks: '42 students admitted to Tier-1 PG programs.' },
  { id: 'DOM-S3', domain: 'Student', department: 'University Wide', indicator: 'Student Satisfaction Survey (SSS) Mean', benchmark: '≥ 4.0/5', actual: '4.38/5', score: 90, status: 'Approved', remarks: '91.4% institutional participation rate.' },
  { id: 'DOM-S4', domain: 'Student', department: 'Mechanical Engineering', indicator: 'First-Attempt Semester Pass Percentage', benchmark: '≥ 88%', actual: '84.6%', score: 82, status: 'In Progress', remarks: 'Peer tutoring launched for Thermodynamics.' },
  // Infrastructure
  { id: 'DOM-I1', domain: 'Infrastructure', department: 'Central IT & Campus', indicator: 'ICT-Enabled Smart Classrooms & LMS Uptime', benchmark: '≥ 95%', actual: '98.4%', score: 97, status: 'Approved', remarks: '174 smart classrooms with lecture capture.' },
  { id: 'DOM-I2', domain: 'Infrastructure', department: 'Central Library', indicator: 'Digital Journals, E-Books & Remote Access', benchmark: '≥ 90%', actual: '94.0%', score: 94, status: 'Verified', remarks: 'IEEE, Springer, Elsevier & Knimbus live.' },
  { id: 'DOM-I3', domain: 'Infrastructure', department: 'Estate & Sustainability', indicator: 'Solar Renewable Share & STP Water Recycling', benchmark: '≥ 45%', actual: '48.5%', score: 91, status: 'Approved', remarks: '1.2 MW rooftop microgrid operational.' },
  { id: 'DOM-I4', domain: 'Infrastructure', department: 'Civil & EEE Labs', indicator: 'Annual Calibration & Safety Signage Compliance', benchmark: '100%', actual: '82.0%', score: 78, status: 'Action Required', remarks: 'NABL calibration scheduled for Dec 18.' },
];

export const INITIAL_GAP_ITEMS: GapAnalysisItem[] = [
  { id: 'GAP-01', framework: 'NAAC', criterion: 'Criterion III (3.2.2)', department: 'Research Cell', gapDescription: 'Signed utilization certificates missing for 3 DST-SERB extramural grants.', severity: 'High', scoreImpact: '+8.5 SSR pts', owner: 'Dr. Sanjay Kulkarni', targetDate: '2026-12-16', status: 'Mitigating' },
  { id: 'GAP-02', framework: 'NBA', criterion: 'NBA C3 & C6', department: 'Civil Engineering', gapDescription: 'CO attainment in Structural Analysis II below 2.3 target; lab calibration certificates overdue.', severity: 'High', scoreImpact: '+28 SAR pts', owner: 'Dr. Ashok Vardhan', targetDate: '2026-12-22', status: 'Open' },
  { id: 'GAP-03', framework: 'NAAC', criterion: 'Criterion II (2.4.2)', department: 'HR & Faculty Affairs', gapDescription: 'Ph.D. ratio at 74.5% vs 78% A+ optimal band; 6 new award notifications awaiting DVV upload.', severity: 'Medium', scoreImpact: '+4.2 SSR pts', owner: 'HR Registrar', targetDate: '2026-12-19', status: 'Mitigating' },
  { id: 'GAP-04', framework: 'NIRF', criterion: 'NIRF Peer Perception (PR)', department: 'External Relations', gapDescription: 'Academic peer and recruiter perception index trailing Top-75 benchmark by 6.8 points.', severity: 'Medium', scoreImpact: '+5.5 NIRF pts', owner: 'Director Corporate Relations', targetDate: '2027-01-30', status: 'Open' },
  { id: 'GAP-05', framework: 'NAAC', criterion: 'Criterion VII (7.1.6)', department: 'Sustainability Cell', gapDescription: 'Updated 2025-26 energy audit kWh baseline report awaiting external TERI sign-off.', severity: 'Low', scoreImpact: '+3.0 SSR pts', owner: 'Dr. Nandini Iyer', targetDate: '2026-12-24', status: 'Mitigating' },
  { id: 'GAP-06', framework: 'NBA', criterion: 'NBA C5 Cadre Ratio', department: 'Electrical & Electronics', gapDescription: 'Associate Professor cadre ratio slightly short of 1:2:6 norm.', severity: 'Medium', scoreImpact: '+14 SAR pts', owner: 'Dr. Latha Chandrasekar', targetDate: '2027-02-15', status: 'Resolved' },
];

export const INITIAL_ACTION_PLANS: ActionPlanItem[] = [
  { id: 'ACTP-01', gapRef: 'GAP-01', title: 'Collect & Countersign All DST-SERB Grant Utilization Certificates', framework: 'NAAC', department: 'Research Cell', owner: 'Dr. Sanjay Kulkarni', startDate: '2026-12-01', dueDate: '2026-12-16', progress: 75, status: 'In Progress' },
  { id: 'ACTP-02', gapRef: 'GAP-02', title: 'Complete Civil Lab NABL Calibration & Launch Sem V Remedial Clinic', framework: 'NBA', department: 'Civil Engineering', owner: 'Dr. Ashok Vardhan', startDate: '2026-12-03', dueDate: '2026-12-22', progress: 55, status: 'In Progress' },
  { id: 'ACTP-03', gapRef: 'GAP-03', title: 'Verify & Upload 6 Faculty Ph.D. Award Notifications to DVV Portal', framework: 'NAAC', department: 'HR & Faculty Affairs', owner: 'HR Registrar', startDate: '2026-12-02', dueDate: '2026-12-19', progress: 85, status: 'Pending Review' },
  { id: 'ACTP-04', gapRef: 'GAP-04', title: 'Execute National Academic Symposium & Employer Perception Outreach', framework: 'NIRF', department: 'External Relations', owner: 'Director Corporate Relations', startDate: '2026-11-20', dueDate: '2027-01-30', progress: 45, status: 'In Progress' },
  { id: 'ACTP-05', gapRef: 'GAP-05', title: 'Publish Signed TERI Green & Energy Audit Dossier for 2025-26', framework: 'NAAC', department: 'Sustainability Cell', owner: 'Dr. Nandini Iyer', startDate: '2026-11-25', dueDate: '2026-12-24', progress: 90, status: 'Pending Review' },
  { id: 'ACTP-06', gapRef: 'GAP-06', title: 'Finalize EEE Senior Faculty Recruitment & Cadre Normalization', framework: 'NBA', department: 'Electrical & Electronics', owner: 'Dr. Latha Chandrasekar', startDate: '2026-10-10', dueDate: '2026-12-05', progress: 100, status: 'Completed' },
];

export const INITIAL_PEER_VISIT_CHECKLIST: PeerVisitChecklistItem[] = [
  { id: 'PTV-01', category: 'Documentation Room', task: 'Organize Criteria I–VII physical & digital verification binders in Senate War Room', owner: 'Accreditation Office', dueDate: '2026-12-20', completed: true },
  { id: 'PTV-02', category: 'Documentation Room', task: 'Verify QR-indexed course files & CO-PO attainment registers for all 18 departments', owner: 'Exam Cell & HODs', dueDate: '2026-12-22', completed: true },
  { id: 'PTV-03', category: 'Department Presentation', task: 'Conduct mock 15-minute HOD quality presentations with external NAAC advisor', owner: 'Dr. Meenakshi Sundaram', dueDate: '2026-12-28', completed: false },
  { id: 'PTV-04', category: 'Campus & Labs', task: 'Complete lab equipment calibration tags, safety SOP posters, and ICT testing', owner: 'Estate & Lab Deans', dueDate: '2026-12-24', completed: false },
  { id: 'PTV-05', category: 'Stakeholder Interactions', task: 'Confirm attendance of 40 Alumni, 25 Industry Recruiters, and Parent Council panel', owner: 'Alumni & Placement Cell', dueDate: '2027-01-05', completed: true },
  { id: 'PTV-06', category: 'Logistics & Protocol', task: 'Finalize Peer Team hospitality itinerary, campus EV shuttles, and cultural briefing', owner: 'Registrar Office', dueDate: '2027-01-08', completed: false },
];

export const INITIAL_TIMELINE_MILESTONES: TimelineMilestone[] = [
  { id: 'TM-01', framework: 'NAAC', title: 'IIQA Submission & NAAC Portal Approval', date: '2026-11-12', daysLeft: 0, owner: 'Accreditation Office', phase: 'Completed', deliverable: 'Approved IIQA Certificate' },
  { id: 'TM-02', framework: 'NAAC', title: 'SSR Cycle 3 DVV Clarification Response Deadline', date: '2026-12-18', daysLeft: 11, owner: 'Dr. Meenakshi Sundaram', phase: 'Active', deliverable: 'Verified Annexures for 2.4.2 & 3.2.2' },
  { id: 'TM-03', framework: 'NIRF', title: 'NIRF India Rankings 2027 DCS Final Portal Lock', date: '2026-12-24', daysLeft: 17, owner: 'Dr. Sanjay Kulkarni', phase: 'Active', deliverable: 'Audited DCS Sheet & Public URL' },
  { id: 'TM-04', framework: 'AQAR', title: 'AQAR 2025-26 Statutory Filing Window Closes', date: '2026-12-31', daysLeft: 24, owner: 'IQAC Core Team', phase: 'Active', deliverable: 'Signed Part A & Part B Upload' },
  { id: 'TM-05', framework: 'NBA', title: 'NBA Tier-I SAR Submission (EEE & Civil)', date: '2027-01-20', daysLeft: 44, owner: 'Dr. Arvind Deshmukh', phase: 'Upcoming', deliverable: 'Complete SAR & OBE Registers' },
  { id: 'TM-06', framework: 'NAAC', title: 'NAAC Cycle 3 Peer Team On-Site Assessment Visit', date: '2027-02-18', daysLeft: 73, owner: 'Vice-Chancellor & IQAC', phase: 'Upcoming', deliverable: '3-Day Campus Inspection & Exit Report' },
];

export const INITIAL_ACC_NOTIFICATIONS: AccreditationNotification[] = [
  { id: 'AN-01', title: 'NAAC DVV Clarification Due in 11 Days', message: 'Metrics 2.4.2 and 3.2.2 require countersigned HR and DST-SERB documents before Dec 18.', category: 'Deadline', timestamp: '20 mins ago', read: false, targetModule: 'ssr' },
  { id: 'AN-02', title: 'Civil Engineering Flagged for High-Severity NBA Gap', message: 'CO attainment and lab calibration certificates require closure before SAR freeze.', category: 'Gap', timestamp: '2 hours ago', read: false, targetModule: 'gap-analysis' },
  { id: 'AN-03', title: 'NIRF 2027 DCS Data Ready for Final Sign-Off', message: 'All 5 NIRF parameter leads have verified institutional figures (projected score: 63.8).', category: 'Compliance', timestamp: '4 hours ago', read: false, targetModule: 'nirf' },
  { id: 'AN-04', title: '2 Supporting Documents Pending IQAC Verification', message: 'Research Cell and HR uploaded updated DVV evidence files to the repository.', category: 'Evidence', timestamp: 'Yesterday', read: true, targetModule: 'evidence-repository' },
  { id: 'AN-05', title: 'Mock NAAC Peer Team Dry Run Scheduled', message: 'Department HOD presentations scheduled for Dec 28 in Senate Conference Hall.', category: 'Peer Visit', timestamp: '2 days ago', read: true, targetModule: 'peer-team-visit' },
];

export const INITIAL_ACC_ACTIVITIES: AccreditationActivity[] = [
  { id: 'AA-01', action: 'Verified NIRF 2027 DCS audited submission dossier', actor: 'Dr. Meenakshi Sundaram', unit: 'Accreditation Office', timestamp: 'Today, 08:25 AM' },
  { id: 'AA-02', action: 'Uploaded DST-SERB grant sanction pack for NAAC Metric 3.2.2', actor: 'Dr. Sanjay Kulkarni', unit: 'Research Cell', timestamp: 'Today, 07:50 AM' },
  { id: 'AA-03', action: 'Completed EEE faculty recruitment action plan (ACTP-06)', actor: 'Dr. Latha Chandrasekar', unit: 'EEE Department', timestamp: 'Yesterday, 05:10 PM' },
  { id: 'AA-04', action: 'Approved CSE Tier-I SAR Part B & CO-PO matrix (798/1000)', actor: 'Dr. Arvind Deshmukh', unit: 'NBA Taskforce', timestamp: 'Yesterday, 02:40 PM' },
  { id: 'AA-05', action: 'Verified 100% UGC 2(f) & 12(B) annual statutory compliance', actor: 'Registrar Office', unit: 'Governance', timestamp: 'Dec 05, 04:15 PM' },
];

export const INITIAL_ACC_SETTINGS: AccreditationSettingsState = {
  universityName: 'Kaaryan Labs SPSU University',
  campusCode: 'SPSU-ERP-ACC-2026',
  accreditationEmail: 'accreditation@kaaryanlabs-spsu.edu.in',
  naacCurrentCycle: 'Cycle 3 (2022 – 2027)',
  nirfCategory: 'University & Engineering',
  readinessThreshold: 85,
  autoEscalateGaps: true,
  requireHODSignoff: true,
  enableDVVAlerts: true,
};

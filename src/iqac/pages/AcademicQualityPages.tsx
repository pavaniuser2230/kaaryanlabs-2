import React, { useMemo, useState } from 'react';
import { Bar, Radar } from 'react-chartjs-2';
import { ArrowUpDown, Check, Plus, RotateCcw, Search } from 'lucide-react';
import '../utils/chartSetup';
import { CHART_PALETTE, baseCartesianOptions } from '../utils/chartSetup';
import { useIQAC } from '../context/IQACContext';
import {
  EmptyState,
  ExportButton,
  Modal,
  PageHeader,
  PaginationBar,
  PrimaryButton,
  ProgressBar,
  StatStrip,
} from '../components/SharedUI';
import { exportToCSV, getStatusColorClass } from '../utils/exportUtils';
import type { AcademicAuditRecord, FDPRecord } from '../types';

/* ============================================================================
 * 8. ACADEMIC AUDIT
 * ========================================================================== */
export const AcademicAuditView: React.FC = () => {
  const { academicAudits, addAuditRecord, showToast } = useIQAC();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('All');
  const [sortBy, setSortBy] = useState<'date' | 'score'>('date');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [modalOpen, setModalOpen] = useState(false);

  const [dept, setDept] = useState('');
  const [auditType, setAuditType] = useState<AcademicAuditRecord['auditType']>('Internal AAA');
  const [auditDate, setAuditDate] = useState('2026-12-27');
  const [leadAuditor, setLeadAuditor] = useState('');
  const [summary, setSummary] = useState('');

  const pageSize = 6;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = academicAudits.filter((a) => {
      const mType = typeFilter === 'All' || a.auditType === typeFilter;
      const mQ =
        !q ||
        a.department.toLowerCase().includes(q) ||
        a.leadAuditor.toLowerCase().includes(q) ||
        a.id.toLowerCase().includes(q);
      return mType && mQ;
    });
    return [...list].sort((a, b) => {
      const val =
        sortBy === 'score'
          ? a.score - b.score
          : a.auditDate.localeCompare(b.auditDate);
      return sortDir === 'asc' ? val : -val;
    });
  }, [academicAudits, search, typeFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (col: 'date' | 'score') => {
    if (sortBy === col) setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    else {
      setSortBy(col);
      setSortDir('desc');
    }
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dept.trim()) return;
    addAuditRecord({
      department: dept.trim(),
      auditType,
      auditDate,
      leadAuditor: leadAuditor.trim() || 'Dr. Arvind Deshmukh',
      score: 85,
      findingsCount: 3,
      closedFindings: 0,
      status: 'Scheduled',
      summary: summary.trim() || 'Scheduled academic and administrative compliance review.',
    });
    setDept('');
    setLeadAuditor('');
    setSummary('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Academic & Administrative Audit (AAA)"
        subtitle="Plan internal and external peer team audits, track department compliance scores, and monitor observation closures."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  academicAudits.map((a) => ({
                    ID: a.id,
                    Department: a.department,
                    Type: a.auditType,
                    Date: a.auditDate,
                    LeadAuditor: a.leadAuditor,
                    Score: a.score,
                    FindingsClosed: `${a.closedFindings}/${a.findingsCount}`,
                    Status: a.status,
                  })),
                  'IQAC_Academic_Audits.csv'
                );
                showToast('Academic audit ledger exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Schedule Audit</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Total Audits Logged', value: academicAudits.length, meta: 'Internal, External & Green' },
          { label: 'Mean Compliance Score', value: `${(academicAudits.reduce((s, a) => s + a.score, 0) / academicAudits.length).toFixed(1)}%`, meta: 'Benchmark: ≥ 80%', accent: true },
          { label: 'Observations Closed', value: `${academicAudits.reduce((s, a) => s + a.closedFindings, 0)} / ${academicAudits.reduce((s, a) => s + a.findingsCount, 0)}`, meta: 'Verified by IQAC auditors' },
          { label: 'Upcoming Scheduled', value: academicAudits.filter((a) => a.status === 'Scheduled').length, meta: 'December 2026 cycle' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search department or auditor..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Internal AAA', 'External Peer Audit', 'Lab Compliance Audit', 'Green & Energy Audit'].map(
              (t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTypeFilter(t);
                    setPage(1);
                  }}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    typeFilter === t
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {t}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Audit ID & Department</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Lead Auditor</th>
                <th className="py-3 px-4">
                  <button
                    type="button"
                    onClick={() => toggleSort('date')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Date</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('score')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Score</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">Closures</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginated.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 max-w-xs">
                    <p className="font-semibold text-slate-900">
                      <span className="font-mono text-blue-600 mr-1.5">{a.id}</span>
                      {a.department}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 truncate">{a.summary}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{a.auditType}</td>
                  <td className="py-3.5 px-4 text-slate-700">{a.leadAuditor}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                    {a.auditDate}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {a.score}/100
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-600 tabular-nums">
                    {a.closedFindings}/{a.findingsCount}
                  </td>
                  <td className={`py-3.5 px-5 ${getStatusColorClass(a.status)}`}>{a.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {paginated.length === 0 && (
            <EmptyState
              title="No audit records found"
              description="Clear the search filter or schedule a new department academic audit."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('');
                setTypeFilter('All');
              }}
            />
          )}
        </div>
        <PaginationBar
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Schedule Academic Audit"
        subtitle="Assign an internal or external peer auditor to evaluate a university department."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department / Unit</label>
            <input
              type="text"
              required
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              placeholder="e.g., Electrical & Electronics Engineering"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Audit Type</label>
              <select
                value={auditType}
                onChange={(e) => setAuditType(e.target.value as AcademicAuditRecord['auditType'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Internal AAA">Internal AAA</option>
                <option value="External Peer Audit">External Peer Audit</option>
                <option value="Lab Compliance Audit">Lab Compliance Audit</option>
                <option value="Green & Energy Audit">Green & Energy Audit</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Audit Date</label>
              <input
                type="date"
                value={auditDate}
                onChange={(e) => setAuditDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Lead Auditor</label>
            <input
              type="text"
              value={leadAuditor}
              onChange={(e) => setLeadAuditor(e.target.value)}
              placeholder="Prof. S. Krishnan (External Evaluator)"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Audit Scope</label>
            <textarea
              rows={3}
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Course files, OBE rubrics, student mentoring logs, and laboratory registers..."
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Schedule Audit
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 9. DEPARTMENT QUALITY REPORTS
 * ========================================================================== */
export const DepartmentReportsView: React.FC = () => {
  const { departmentReports, updateDeptReportStatus, showToast } = useIQAC();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortCol, setSortCol] = useState<'qualityIndex' | 'coAttainment' | 'publications'>('qualityIndex');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 7;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = departmentReports.filter((r) => {
      const mStatus = statusFilter === 'All' || r.status === statusFilter;
      const mQ =
        !q ||
        r.department.toLowerCase().includes(q) ||
        r.hod.toLowerCase().includes(q) ||
        r.code.toLowerCase().includes(q);
      return mStatus && mQ;
    });
    return [...list].sort((a, b) =>
      sortAsc ? a[sortCol] - b[sortCol] : b[sortCol] - a[sortCol]
    );
  }, [departmentReports, search, statusFilter, sortCol, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const toggleSort = (col: typeof sortCol) => {
    if (sortCol === col) setSortAsc((s) => !s);
    else {
      setSortCol(col);
      setSortAsc(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Department Quality Reports"
        subtitle="Review semester-wise departmental quality dossiers, HOD submissions, composite quality indices, and approve compliance."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                departmentReports.map((r) => ({
                  Code: r.code,
                  Department: r.department,
                  HOD: r.hod,
                  QualityIndex: r.qualityIndex,
                  AuditScore: r.auditScore,
                  COAttainment: r.coAttainment,
                  FeedbackRate: r.feedbackRate,
                  Publications: r.publications,
                  Status: r.status,
                })),
                'Department_Quality_Reports.csv'
              );
              showToast('Department quality reports exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Departments Tracked', value: departmentReports.length, meta: 'Odd 2026-27 cycle' },
          { label: 'Approved Dossiers', value: departmentReports.filter((r) => r.status === 'Approved').length, meta: 'IQAC Director signed', accent: true },
          { label: 'Pending IQAC Review', value: departmentReports.filter((r) => r.status === 'Pending Review').length, meta: 'Ready for evaluation' },
          { label: 'University Mean Quality Index', value: `${(departmentReports.reduce((s, r) => s + r.qualityIndex, 0) / departmentReports.length).toFixed(1)}%`, meta: '+2.8% over previous semester' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search department, code, or HOD..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Approved', 'Pending Review', 'Revision Needed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Department & HOD</th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('qualityIndex')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Quality Index</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">AAA</th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('coAttainment')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>CO %</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">Feedback</th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => toggleSort('publications')}
                    className="inline-flex items-center gap-1 hover:text-slate-900 cursor-pointer"
                  >
                    <span>Papers</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Decision</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {paginated.map((r) => (
                <tr key={r.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900">
                      <span className="font-mono text-blue-600 mr-1.5">{r.code}</span>
                      {r.department}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {r.hod} · Submitted {r.submittedDate}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                    {r.qualityIndex.toFixed(1)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                    {r.auditScore}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                    {r.coAttainment.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                    {r.feedbackRate.toFixed(1)}%
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                    {r.publications}
                  </td>
                  <td className={`py-3.5 px-4 ${getStatusColorClass(r.status)}`}>{r.status}</td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {r.status !== 'Approved' && (
                        <button
                          type="button"
                          onClick={() => updateDeptReportStatus(r.id, 'Approved')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                        >
                          <Check className="w-3 h-3" />
                          <span>Approve</span>
                        </button>
                      )}
                      {r.status !== 'Revision Needed' && (
                        <button
                          type="button"
                          onClick={() => updateDeptReportStatus(r.id, 'Revision Needed')}
                          className="inline-flex items-center gap-1 px-2 py-1 text-xs text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-md cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Revise</span>
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PaginationBar
          page={page}
          totalPages={totalPages}
          totalItems={filtered.length}
          pageSize={pageSize}
          onPageChange={setPage}
        />
      </div>
    </div>
  );
};

/* ============================================================================
 * 10. FACULTY DEVELOPMENT PROGRAMS (FDP)
 * ========================================================================== */
export const FDPView: React.FC = () => {
  const { fdpRecords, addFDPRecord, showToast } = useIQAC();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [type, setType] = useState<FDPRecord['type']>('FDP');
  const [department, setDepartment] = useState('IQAC & Academic Staff College');
  const [resourcePerson, setResourcePerson] = useState('');
  const [startDate, setStartDate] = useState('2027-01-12');
  const [durationDays, setDurationDays] = useState(5);
  const [participants, setParticipants] = useState(80);
  const [mode, setMode] = useState<FDPRecord['mode']>('On-Campus');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return fdpRecords.filter((f) => {
      const mS = statusFilter === 'All' || f.status === statusFilter;
      const mQ =
        !q ||
        f.title.toLowerCase().includes(q) ||
        f.department.toLowerCase().includes(q) ||
        f.resourcePerson.toLowerCase().includes(q);
      return mS && mQ;
    });
  }, [fdpRecords, search, statusFilter]);

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addFDPRecord({
      title: title.trim(),
      type,
      department,
      resourcePerson: resourcePerson.trim() || 'Invited Domain Expert',
      startDate,
      durationDays,
      participants,
      mode,
      rating: 0,
      status: 'Upcoming',
    });
    setTitle('');
    setResourcePerson('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Faculty Development Programs"
        subtitle="Organize FDPs, STTPs, pedagogy labs, and accreditation workshops supporting NAAC Criterion 6.3.3."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  fdpRecords.map((f) => ({
                    ID: f.id,
                    Title: f.title,
                    Type: f.type,
                    Department: f.department,
                    ResourcePerson: f.resourcePerson,
                    StartDate: f.startDate,
                    Days: f.durationDays,
                    Participants: f.participants,
                    Mode: f.mode,
                    Status: f.status,
                  })),
                  'IQAC_FDP_Ledger.csv'
                );
                showToast('FDP ledger exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Register FDP</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Programs This Cycle', value: fdpRecords.length, meta: 'FDPs, STTPs & Workshops' },
          { label: 'Total Faculty Trained', value: fdpRecords.reduce((s, f) => s + f.participants, 0).toLocaleString(), meta: 'Verified attendance certificates', accent: true },
          { label: 'Avg Participant Rating', value: '4.75 / 5', meta: 'Post-session feedback score' },
          { label: 'Upcoming Scheduled', value: fdpRecords.filter((f) => f.status === 'Upcoming').length, meta: 'Registration open' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search program, speaker, or department..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Completed', 'Ongoing', 'Upcoming'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Program Title & Department</th>
                <th className="py-3 px-4">Type / Mode</th>
                <th className="py-3 px-4">Resource Person</th>
                <th className="py-3 px-4">Date & Days</th>
                <th className="py-3 px-4 text-right">Participants</th>
                <th className="py-3 px-4 text-right">Rating</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((f) => (
                <tr key={f.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 max-w-sm">
                    <p className="font-semibold text-slate-900">{f.title}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{f.department}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">
                    {f.type} · {f.mode}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{f.resourcePerson}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                    {f.startDate} ({f.durationDays}d)
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 tabular-nums">
                    {f.participants}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-700 tabular-nums">
                    {f.rating > 0 ? `${f.rating.toFixed(1)}/5` : '—'}
                  </td>
                  <td className={`py-3.5 px-5 ${getStatusColorClass(f.status)}`}>{f.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Register Faculty Development Program"
        subtitle="Add an FDP, STTP, or academic leadership workshop to the IQAC calendar."
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Program Title</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., NEP 2020 Multidisciplinary Curriculum Design Workshop"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as FDPRecord['type'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="FDP">FDP</option>
                <option value="STTP">STTP</option>
                <option value="Workshop">Workshop</option>
                <option value="Leadership Seminar">Leadership Seminar</option>
                <option value="Pedagogy Lab">Pedagogy Lab</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Mode</label>
              <select
                value={mode}
                onChange={(e) => setMode(e.target.value as FDPRecord['mode'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white"
              >
                <option value="On-Campus">On-Campus</option>
                <option value="Hybrid">Hybrid</option>
                <option value="Online">Online</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Start Date</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Organizing Department
              </label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Resource Person
              </label>
              <input
                type="text"
                value={resourcePerson}
                onChange={(e) => setResourcePerson(e.target.value)}
                placeholder="Prof. A. K. Sharma (IIT Delhi)"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Duration (Days)</label>
              <input
                type="number"
                min={1}
                max={30}
                value={durationDays}
                onChange={(e) => setDurationDays(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Expected Participants
              </label>
              <input
                type="number"
                min={10}
                max={500}
                value={participants}
                onChange={(e) => setParticipants(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Save Program
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 11. STUDENT FEEDBACK
 * ========================================================================== */
export const StudentFeedbackView: React.FC = () => {
  const { feedbackCycles, addFeedbackCycle, showToast } = useIQAC();
  const [modalOpen, setModalOpen] = useState(false);
  const [dept, setDept] = useState('');
  const [program, setProgram] = useState('');
  const [enrolled, setEnrolled] = useState(450);

  const avgScores = useMemo(() => {
    const n = feedbackCycles.length || 1;
    return [
      Number((feedbackCycles.reduce((s, c) => s + c.teachingScore, 0) / n).toFixed(2)),
      Number((feedbackCycles.reduce((s, c) => s + c.curriculumScore, 0) / n).toFixed(2)),
      Number((feedbackCycles.reduce((s, c) => s + c.infrastructureScore, 0) / n).toFixed(2)),
      Number((feedbackCycles.reduce((s, c) => s + c.mentoringScore, 0) / n).toFixed(2)),
      Number((feedbackCycles.reduce((s, c) => s + c.assessmentScore, 0) / n).toFixed(2)),
    ];
  }, [feedbackCycles]);

  const totalEnrolled = feedbackCycles.reduce((s, c) => s + c.enrolled, 0);
  const totalResp = feedbackCycles.reduce((s, c) => s + c.responses, 0);

  const handleLaunch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!dept.trim() || !program.trim()) return;
    addFeedbackCycle({
      department: dept.trim(),
      program: program.trim(),
      enrolled,
      responses: Math.round(enrolled * 0.42),
      teachingScore: 4.3,
      curriculumScore: 4.2,
      infrastructureScore: 4.3,
      mentoringScore: 4.1,
      assessmentScore: 4.2,
      overallScore: 4.22,
      status: 'Active',
    });
    setDept('');
    setProgram('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Student Feedback & Satisfaction Survey"
        subtitle="Monitor Student Satisfaction Survey (SSS) completion rates, parameter analytics, and departmental action taken plans."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  feedbackCycles.map((c) => ({
                    Department: c.department,
                    Program: c.program,
                    Enrolled: c.enrolled,
                    Responses: c.responses,
                    CompletionPct: `${((c.responses / c.enrolled) * 100).toFixed(1)}%`,
                    OverallScore: c.overallScore,
                    Status: c.status,
                  })),
                  'IQAC_Student_Feedback.csv'
                );
                showToast('Student feedback analytics exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Launch Survey Cycle</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Institutional Response Rate', value: `${((totalResp / totalEnrolled) * 100).toFixed(1)}%`, meta: `${totalResp.toLocaleString()} / ${totalEnrolled.toLocaleString()} students`, accent: true },
          { label: 'Overall Satisfaction Index', value: `${(feedbackCycles.reduce((s, c) => s + c.overallScore, 0) / feedbackCycles.length).toFixed(2)} / 5`, meta: 'NAAC SSS target ≥ 4.00' },
          { label: 'Highest Parameter', value: 'Teaching (4.41)', meta: 'Consistent pedagogy ratings' },
          { label: 'Action Plans Initiated', value: feedbackCycles.filter((c) => c.status === 'Action Planned').length, meta: 'Linked to HOD review' },
        ]}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Parameter-wise Satisfaction Profile
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Aggregated across all active undergraduate & postgraduate cohorts
          </p>
          <div className="h-[270px]">
            <Radar
              data={{
                labels: ['Teaching', 'Curriculum', 'Infrastructure', 'Mentoring', 'Assessment'],
                datasets: [
                  {
                    label: 'University Mean (out of 5)',
                    data: avgScores,
                    borderColor: CHART_PALETTE.primary,
                    backgroundColor: 'rgba(37, 99, 235, 0.16)',
                    pointBackgroundColor: CHART_PALETTE.primary,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  r: {
                    min: 3.0,
                    max: 5.0,
                    ticks: { stepSize: 0.5, backdropColor: 'transparent', font: { size: 10 } },
                    grid: { color: '#E2E8F0' },
                  },
                },
                plugins: { legend: { position: 'bottom' } },
              }}
            />
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">
            Program-wise Overall Satisfaction Score
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            Weighted composite score on 5-point Likert scale
          </p>
          <div className="h-[270px]">
            <Bar
              data={{
                labels: feedbackCycles.map((c) => c.program),
                datasets: [
                  {
                    label: 'Overall Score (/5.0)',
                    data: feedbackCycles.map((c) => c.overallScore),
                    backgroundColor: CHART_PALETTE.primary,
                    borderRadius: 6,
                    barThickness: 24,
                  },
                ],
              }}
              options={{
                ...baseCartesianOptions,
                scales: {
                  ...baseCartesianOptions.scales,
                  y: { ...baseCartesianOptions.scales?.y, min: 3.0, max: 5.0 },
                },
              }}
            />
          </div>
        </div>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Department & Program</th>
                <th className="py-3 px-3 text-right">Response Rate</th>
                <th className="py-3 px-3 text-right">Teaching</th>
                <th className="py-3 px-3 text-right">Curriculum</th>
                <th className="py-3 px-3 text-right">Infra</th>
                <th className="py-3 px-3 text-right">Overall</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {feedbackCycles.map((c) => {
                const pct = ((c.responses / c.enrolled) * 100).toFixed(1);
                return (
                  <tr key={c.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{c.program}</p>
                      <p className="text-[11px] text-slate-500">{c.department}</p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-800">
                      {pct}% ({c.responses}/{c.enrolled})
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">{c.teachingScore.toFixed(1)}</td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">{c.curriculumScore.toFixed(1)}</td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums">{c.infrastructureScore.toFixed(1)}</td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-blue-700 tabular-nums">
                      {c.overallScore.toFixed(2)}
                    </td>
                    <td className={`py-3.5 px-5 ${getStatusColorClass(c.status)}`}>{c.status}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Launch Student Feedback Survey"
        subtitle="Open an anonymized NAAC Student Satisfaction Survey cycle for a program cohort."
      >
        <form onSubmit={handleLaunch} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
            <input
              type="text"
              required
              value={dept}
              onChange={(e) => setDept(e.target.value)}
              placeholder="e.g., Electrical & Electronics Engineering"
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Program</label>
              <input
                type="text"
                required
                value={program}
                onChange={(e) => setProgram(e.target.value)}
                placeholder="B.Tech EEE"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Enrolled Cohort Size
              </label>
              <input
                type="number"
                value={enrolled}
                onChange={(e) => setEnrolled(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Launch Survey
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 12. COURSE OUTCOME ASSESSMENT
 * ========================================================================== */
export const COAssessmentView: React.FC = () => {
  const { coRecords, showToast } = useIQAC();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Attained' | 'Gap Identified'>('All');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return coRecords.filter((c) => {
      const mS = statusFilter === 'All' || c.status === statusFilter;
      const mQ =
        !q ||
        c.courseCode.toLowerCase().includes(q) ||
        c.courseName.toLowerCase().includes(q) ||
        c.department.toLowerCase().includes(q);
      return mS && mQ;
    });
  }, [coRecords, search, statusFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Course Outcome (CO) Assessment"
        subtitle="Outcome-Based Education (OBE) evaluation combining 80% Direct Examination Attainment and 20% Indirect Student Exit Surveys (3-point scale)."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                coRecords.map((c) => ({
                  CourseCode: c.courseCode,
                  Course: c.courseName,
                  Department: c.department,
                  Faculty: c.faculty,
                  Target: c.targetLevel,
                  Direct80: c.directAttainment,
                  Indirect20: c.indirectAttainment,
                  Final: c.finalAttainment,
                  Status: c.status,
                })),
                'IQAC_CO_Attainment_Matrix.csv'
              );
              showToast('CO attainment matrix exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Courses Evaluated', value: coRecords.length, meta: 'Sample core courses (412 total)' },
          { label: 'Target Attained', value: `${coRecords.filter((c) => c.status === 'Attained').length} / ${coRecords.length}`, meta: 'Met department threshold', accent: true },
          { label: 'Remedial Gaps Flagged', value: coRecords.filter((c) => c.status === 'Gap Identified').length, meta: 'Action plans active' },
          { label: 'Mean Final CO Level', value: `${(coRecords.reduce((s, c) => s + c.finalAttainment, 0) / coRecords.length).toFixed(2)} / 3.0`, meta: 'Weight: 80% Direct + 20% Indirect' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          Course-wise Direct vs Target Attainment (3.0 Scale)
        </h2>
        <p className="text-xs text-slate-500 mb-4">
          Courses falling below target automatically route to departmental remedial clinics
        </p>
        <div className="h-[240px]">
          <Bar
            data={{
              labels: filtered.map((c) => c.courseCode),
              datasets: [
                {
                  label: 'Final Attainment',
                  data: filtered.map((c) => c.finalAttainment),
                  backgroundColor: filtered.map((c) =>
                    c.status === 'Attained' ? CHART_PALETTE.primary : '#F59E0B'
                  ),
                  borderRadius: 6,
                  barThickness: 24,
                },
                {
                  label: 'Target Threshold',
                  data: filtered.map((c) => c.targetLevel),
                  backgroundColor: '#CBD5E1',
                  borderRadius: 6,
                  barThickness: 24,
                },
              ],
            }}
            options={{
              ...baseCartesianOptions,
              scales: {
                ...baseCartesianOptions.scales,
                y: { ...baseCartesianOptions.scales?.y, min: 1.5, max: 3.0 },
              },
            }}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search course code, title, or department..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {(['All', 'Attained', 'Gap Identified'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Course</th>
                <th className="py-3 px-4">Dept / Sem</th>
                <th className="py-3 px-4">Faculty</th>
                <th className="py-3 px-3 text-right">Target</th>
                <th className="py-3 px-3 text-right">Direct (80%)</th>
                <th className="py-3 px-3 text-right">Indirect (20%)</th>
                <th className="py-3 px-3 text-right">Final</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900">
                      <span className="font-mono text-blue-600 mr-1.5">{c.courseCode}</span>
                      {c.courseName}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {c.department} · {c.semester}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{c.faculty}</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-500">
                    {c.targetLevel.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {c.directAttainment.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700">
                    {c.indirectAttainment.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 tabular-nums">
                    {c.finalAttainment.toFixed(2)}
                  </td>
                  <td className={`py-3.5 px-5 ${getStatusColorClass(c.status)}`}>{c.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 13. PROGRAM OUTCOME ASSESSMENT
 * ========================================================================== */
export const POAssessmentView: React.FC = () => {
  const { poRecords, showToast } = useIQAC();

  const attainedCount = poRecords.filter((p) => p.achieved >= p.target).length;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Program Outcome (PO) Assessment"
        subtitle="Track Washington Accord Graduate Attributes (PO1–PO12) longitudinal attainment and continuous quality improvement action plans."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                poRecords.map((p) => ({
                  PO: p.code,
                  Title: p.title,
                  Target: p.target,
                  Achieved: p.achieved,
                  PreviousYear: p.previousYear,
                  ActionPlan: p.actionPlan,
                })),
                'IQAC_PO1_PO12_Attainment.csv'
              );
              showToast('PO1–PO12 attainment matrix exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Program Outcomes Tracked', value: '12 POs', meta: 'NBA Washington Accord aligned' },
          { label: 'Targets Met / Exceeded', value: `${attainedCount} / ${poRecords.length}`, meta: 'PO4 & PO11 under CQI watch', accent: true },
          { label: 'Institutional Mean PO', value: `${(poRecords.reduce((s, p) => s + p.achieved, 0) / poRecords.length).toFixed(2)} / 3.0`, meta: '+0.12 YoY improvement' },
          { label: 'CQI Action Loops', value: '100%', meta: 'Mapped to BoS curriculum updates' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          PO1–PO12 Attainment: Current Year vs Previous Year vs Target
        </h2>
        <p className="text-xs text-slate-500 mb-4">Measured on NBA 3.0 attainment scale</p>
        <div className="h-[260px]">
          <Bar
            data={{
              labels: poRecords.map((p) => p.code),
              datasets: [
                {
                  label: 'Current Year (2025-26)',
                  data: poRecords.map((p) => p.achieved),
                  backgroundColor: CHART_PALETTE.primary,
                  borderRadius: 5,
                },
                {
                  label: 'Previous Year (2024-25)',
                  data: poRecords.map((p) => p.previousYear),
                  backgroundColor: '#93C5FD',
                  borderRadius: 5,
                },
                {
                  label: 'Target',
                  data: poRecords.map((p) => p.target),
                  backgroundColor: '#E2E8F0',
                  borderRadius: 5,
                },
              ],
            }}
            options={{
              ...baseCartesianOptions,
              scales: {
                ...baseCartesianOptions.scales,
                y: { ...baseCartesianOptions.scales?.y, min: 1.5, max: 3.0 },
              },
            }}
          />
        </div>
      </div>

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">PO Code & Attribute</th>
                <th className="py-3 px-3 text-right">Prev AY</th>
                <th className="py-3 px-3 text-right">Target</th>
                <th className="py-3 px-3 text-right">Achieved</th>
                <th className="py-3 px-4 w-32">Attainment</th>
                <th className="py-3 px-5">Continuous Improvement Action Plan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {poRecords.map((p) => {
                const met = p.achieved >= p.target;
                return (
                  <tr key={p.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-5">
                      <span className="font-mono font-semibold text-blue-700 mr-2">{p.code}</span>
                      <span className="font-medium text-slate-900">{p.title}</span>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-500">
                      {p.previousYear.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600">
                      {p.target.toFixed(2)}
                    </td>
                    <td
                      className={`py-3.5 px-3 text-right font-mono font-bold tabular-nums ${
                        met ? 'text-emerald-700' : 'text-amber-700'
                      }`}
                    >
                      {p.achieved.toFixed(2)}
                    </td>
                    <td className="py-3.5 px-4">
                      <ProgressBar
                        value={(p.achieved / 3) * 100}
                        tone={met ? 'emerald' : 'amber'}
                      />
                    </td>
                    <td className="py-3.5 px-5 text-slate-600">{p.actionPlan}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

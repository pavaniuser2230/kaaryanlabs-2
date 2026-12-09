import React, { useMemo, useState } from 'react';
import { Bar } from 'react-chartjs-2';
import { ArrowUpDown, Check, Download, Search, UploadCloud } from 'lucide-react';
import '../../iqac/utils/chartSetup';
import { getCartesianOptions, getChartPalette } from '../../iqac/utils/chartSetup';
import { exportToCSV, exportToJSON, getStatusColorClass } from '../../iqac/utils/exportUtils';
import {
  EmptyState,
  ExportButton,
  Modal,
  PageHeader,
  PaginationBar,
  PrimaryButton,
  ProgressBar,
  StatStrip,
} from '../../iqac/components/SharedUI';
import { useTheme } from '../../context/ThemeContext';
import { useAccreditation } from '../context/AccreditationContext';
import type { AccStatus, DomainAssessmentRow, EvidenceDocument } from '../types';

const cardCls =
  'bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 rounded-xl transition-colors';
const thRowCls =
  'bg-slate-50/70 dark:bg-[#0D1526] border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400';
const trHoverCls = 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40';
const searchInputCls =
  'w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#0D1526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700/90 rounded-lg focus:bg-white dark:focus:bg-[#0F192D] focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none';
const segGroupCls =
  'inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg';
const segActiveCls = 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm';
const segInactiveCls = 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100';

/* ============================================================================
 * 10. CRITERIA-WISE ASSESSMENT
 * ========================================================================== */
export const CriteriaAssessmentView: React.FC = () => {
  const { naacItems, criteriaRubric, showToast } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Criteria-wise Assessment Scorecard"
        subtitle="Evaluate weighted institutional scores across NAAC, NBA, and NIRF criteria with evidence attainment ratios."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                criteriaRubric.map((c) => ({
                  Framework: c.framework,
                  Code: c.criterionCode,
                  Title: c.title,
                  Achieved: c.achievedScore,
                  Max: c.maxScore,
                  AttainmentPct: `${Math.round((c.achievedScore / c.maxScore) * 100)}%`,
                })),
                'SPSU_Criteria_Assessment.csv'
              );
              showToast('Criteria assessment exported');
            }}
          />
        }
      />

      <div className={`${cardCls} p-6`}>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
          Normalized Attainment by Criterion (%)
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Comparative benchmark across all 7 NAAC Criteria</p>
        <div className="h-[240px]">
          <Bar
            data={{
              labels: naacItems.map((c) => `${c.number}`),
              datasets: [
                {
                  label: 'Verified Metric Share (%)',
                  data: naacItems.map((c) => Math.round((c.verifiedMetrics / c.totalMetrics) * 100)),
                  backgroundColor: palette.primary,
                  borderRadius: 6,
                  barThickness: 28,
                },
                {
                  label: 'Score Attainment (%)',
                  data: naacItems.map((c) => Math.round((c.estimatedGPA / 4) * 100)),
                  backgroundColor: palette.barSecondary,
                  borderRadius: 6,
                  barThickness: 28,
                },
              ],
            }}
            options={{
              ...chartOpts,
              scales: {
                ...chartOpts.scales,
                y: { ...chartOpts.scales.y, min: 50, max: 100 },
              },
            }}
          />
        </div>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Criterion</th>
                <th className="py-3 px-4">Metric Type</th>
                <th className="py-3 px-4 text-right">Score</th>
                <th className="py-3 px-4 w-40">Attainment %</th>
                <th className="py-3 px-4">Evidence Coverage</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {criteriaRubric.map((c) => {
                const pct = Math.round((c.achievedScore / c.maxScore) * 100);
                return (
                  <tr key={c.id} className={trHoverCls}>
                    <td className="py-3.5 px-5">
                      <p className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                        {c.framework} · {c.criterionCode}
                      </p>
                      <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{c.title}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{c.metricType}</td>
                    <td className="py-3.5 px-4 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">
                      {c.achievedScore} / {c.maxScore}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <ProgressBar value={pct} tone={pct >= 85 ? 'emerald' : 'blue'} />
                        <span className="font-mono text-[11px] tabular-nums w-8 text-right text-slate-700 dark:text-slate-300">{pct}%</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                      {c.evidenceUploaded} / {c.evidenceRequired} files
                    </td>
                    <td className={`py-3.5 px-5 ${getStatusColorClass(c.status)}`}>{c.status}</td>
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

/* ============================================================================
 * 11. DEPARTMENT-WISE ACCREDITATION
 * ========================================================================== */
export const DepartmentAccreditationView: React.FC = () => {
  const { deptAccreditation, updateDeptStatus, showToast } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortCol, setSortCol] = useState<'naacReadiness' | 'nbaReadiness' | 'openGaps'>('naacReadiness');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(1);
  const pageSize = 6;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = deptAccreditation.filter((d) => {
      const mS = statusFilter === 'All' || d.status === statusFilter;
      const mQ =
        !q ||
        d.department.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.hod.toLowerCase().includes(q);
      return mS && mQ;
    });
    return [...list].sort((a, b) =>
      sortAsc ? a[sortCol] - b[sortCol] : b[sortCol] - a[sortCol]
    );
  }, [deptAccreditation, search, statusFilter, sortCol, sortAsc]);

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
        title="Department-wise Accreditation Readiness"
        subtitle="Audit NAAC & NBA preparedness, supporting documentation completion, and open remediation gaps across every school and department."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                deptAccreditation.map((d) => ({
                  Code: d.code,
                  Department: d.department,
                  HOD: d.hod,
                  NAAC: `${d.naacReadiness}%`,
                  NBA: `${d.nbaReadiness}%`,
                  Docs: `${d.docsSubmitted}/${d.docsRequired}`,
                  OpenGaps: d.openGaps,
                  Status: d.status,
                })),
                'SPSU_Department_Accreditation.csv'
              );
              showToast('Department readiness scorecard exported');
            }}
          />
        }
      />

      <div className={`${cardCls} p-6`}>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
          NAAC vs NBA Readiness Across Departments
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Comparative readiness percentage per academic unit</p>
        <div className="h-[235px]">
          <Bar
            data={{
              labels: deptAccreditation.map((d) => d.code),
              datasets: [
                {
                  label: 'NAAC Readiness (%)',
                  data: deptAccreditation.map((d) => d.naacReadiness),
                  backgroundColor: palette.primary,
                  borderRadius: 5,
                },
                {
                  label: 'NBA Readiness (%)',
                  data: deptAccreditation.map((d) => d.nbaReadiness),
                  backgroundColor: palette.barSecondary,
                  borderRadius: 5,
                },
              ],
            }}
            options={{
              ...chartOpts,
              scales: {
                ...chartOpts.scales,
                y: { ...chartOpts.scales.y, min: 60, max: 100 },
              },
            }}
          />
        </div>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search department, code, or HOD..."
              className={searchInputCls}
            />
          </div>
          <div className={segGroupCls}>
            {['All', 'Approved', 'Pending Review', 'In Progress', 'Action Required'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => {
                  setStatusFilter(st);
                  setPage(1);
                }}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  statusFilter === st ? segActiveCls : segInactiveCls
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
              <tr className={thRowCls}>
                <th className="py-3 px-5">Department & HOD</th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => toggleSort('naacReadiness')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                    <span>NAAC %</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => toggleSort('nbaReadiness')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                    <span>NBA %</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-3 text-right">Docs</th>
                <th className="py-3 px-3 text-right">
                  <button type="button" onClick={() => toggleSort('openGaps')} className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer">
                    <span>Gaps</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {paginated.map((d) => (
                <tr key={d.id} className={trHoverCls}>
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">{d.code}</span>
                      {d.department}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{d.hod} · Compliance {d.complianceScore}%</p>
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">{d.naacReadiness}%</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{d.nbaReadiness}%</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{d.docsSubmitted}/{d.docsRequired}</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{d.openGaps}</td>
                  <td className="py-3.5 px-5">
                    <select
                      aria-label={`Status for ${d.department}`}
                      value={d.status}
                      onChange={(e) => updateDeptStatus(d.id, e.target.value as AccStatus)}
                      className={`text-xs border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 bg-white dark:bg-[#0D1526] cursor-pointer ${getStatusColorClass(d.status)}`}
                    >
                      <option value="Approved">Approved</option>
                      <option value="Pending Review">Pending Review</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Action Required">Action Required</option>
                    </select>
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
 * 12. INSTITUTIONAL DATA MANAGEMENT
 * ========================================================================== */
export const InstitutionalDataView: React.FC = () => {
  const { institutionalData, toggleInstitutionalVerified, showToast } = useAccreditation();
  const [domainFilter, setDomainFilter] = useState('All');

  const filtered = useMemo(
    () =>
      domainFilter === 'All'
        ? institutionalData
        : institutionalData.filter((d) => d.domain === domainFilter),
    [institutionalData, domainFilter]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional Data Management"
        subtitle="Single source of audited multi-year SPSU institutional statistics shared across NAAC Extended Profile, NBA, NIRF DCS, and AISHE."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                institutionalData.map((r) => ({
                  Domain: r.domain,
                  Metric: r.metricName,
                  AY2023_24: r.ay2023_24,
                  AY2024_25: r.ay2024_25,
                  AY2025_26: r.ay2025_26,
                  Source: r.sourceCell,
                  Verified: r.verified ? 'Yes' : 'Pending',
                })),
                'SPSU_Institutional_Master_Data.csv'
              );
              showToast('Institutional master dataset exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Master Datasets Tracked', value: institutionalData.length, meta: '3-Year longitudinal series' },
          { label: 'Audited & Verified', value: `${institutionalData.filter((d) => d.verified).length} / ${institutionalData.length}`, meta: 'Synced with Registrar & Finance', accent: true },
          { label: 'Enrolment Fill (25-26)', value: '96.8%', meta: '+3.6% over 2023-24' },
          { label: 'Extramural Research', value: '₹ 6.84 Cr', meta: '+66% 3-year growth' },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div className={segGroupCls}>
            {['All', 'Student Intake', 'Faculty Roster', 'Finance & Grants', 'Campus Infrastructure', 'Placement & Progression'].map(
              (dom) => (
                <button
                  key={dom}
                  type="button"
                  onClick={() => setDomainFilter(dom)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                    domainFilter === dom ? segActiveCls : segInactiveCls
                  }`}
                >
                  {dom}
                </button>
              )
            )}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Institutional Metric</th>
                <th className="py-3 px-4">Domain & Source</th>
                <th className="py-3 px-3 text-right">2023–24</th>
                <th className="py-3 px-3 text-right">2024–25</th>
                <th className="py-3 px-3 text-right">2025–26</th>
                <th className="py-3 px-5 text-right">Audit Lock</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filtered.map((r) => (
                <tr key={r.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-slate-100">{r.metricName}</td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">
                    {r.domain} · {r.sourceCell}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-500 dark:text-slate-400">{r.ay2023_24}</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{r.ay2024_25}</td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold tabular-nums text-blue-700 dark:text-blue-400">{r.ay2025_26}</td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => toggleInstitutionalVerified(r.id)}
                      className={`text-xs font-medium cursor-pointer hover:underline ${
                        r.verified
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {r.verified ? 'Verified' : 'Verify Now'}
                    </button>
                  </td>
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
 * 13. EVIDENCE & DOCUMENT REPOSITORY
 * ========================================================================== */
export const EvidenceRepositoryView: React.FC<{ onOpenUpload: () => void }> = ({
  onOpenUpload,
}) => {
  const { evidenceDocs, updateEvidenceStatus, showToast } = useAccreditation();
  const [search, setSearch] = useState('');
  const [fwFilter, setFwFilter] = useState('All');
  const [inspecting, setInspecting] = useState<EvidenceDocument | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return evidenceDocs.filter((d) => {
      const mF = fwFilter === 'All' || d.framework === fwFilter;
      const mQ =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.code.toLowerCase().includes(q) ||
        d.department.toLowerCase().includes(q) ||
        d.criterionRef.toLowerCase().includes(q);
      return mF && mQ;
    });
  }, [evidenceDocs, search, fwFilter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Evidence & Document Repository"
        subtitle="Centralized statutory document vault for NAAC DVV proofs, NBA course files, NIRF audited sheets, and compliance certificates."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  evidenceDocs.map((d) => ({
                    Code: d.code,
                    Title: d.title,
                    Framework: d.framework,
                    Criterion: d.criterionRef,
                    Department: d.department,
                    FileName: d.fileName,
                    Status: d.status,
                  })),
                  'SPSU_Evidence_Repository_Index.csv'
                );
                showToast('Evidence vault index exported');
              }}
            />
            <PrimaryButton onClick={onOpenUpload}>
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload Evidence</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Total Evidence Files', value: evidenceDocs.length, meta: 'Indexed with criterion refs' },
          { label: 'Verified & Audit-Ready', value: evidenceDocs.filter((d) => d.status === 'Verified').length, meta: 'Signed digital copies', accent: true },
          { label: 'Pending Review', value: evidenceDocs.filter((d) => d.status === 'Pending Review').length, meta: 'Awaiting coordinator lock' },
          { label: 'Missing Annexures', value: evidenceDocs.filter((d) => d.status === 'Missing Evidence').length, meta: 'Flagged for upload' },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search code, title, criterion, department..."
              className={searchInputCls}
            />
          </div>
          <div className={segGroupCls}>
            {['All', 'NAAC', 'NBA', 'NIRF', 'Compliance'].map((fw) => (
              <button
                key={fw}
                type="button"
                onClick={() => setFwFilter(fw)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  fwFilter === fw ? segActiveCls : segInactiveCls
                }`}
              >
                {fw}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Document & File</th>
                <th className="py-3 px-4">Framework & Criterion</th>
                <th className="py-3 px-4">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filtered.map((d) => (
                <tr key={d.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 max-w-sm">
                    <p className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">{d.code}</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{d.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {d.fileName} · {d.fileType} · {d.fileSize}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                    {d.framework}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{d.criterionRef}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                    {d.department}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{d.uploadedDate}</p>
                  </td>
                  <td
                    className={`py-3.5 px-4 font-medium ${
                      d.status === 'Verified'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : d.status === 'Missing Evidence'
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-amber-700 dark:text-amber-400'
                    }`}
                  >
                    {d.status}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <div className="inline-flex items-center gap-2">
                      {d.status !== 'Verified' && (
                        <button
                          type="button"
                          onClick={() => updateEvidenceStatus(d.id, 'Verified')}
                          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-md cursor-pointer transition-colors"
                        >
                          <Check className="w-3 h-3" />
                          <span>Verify</span>
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setInspecting(d)}
                        className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
                      >
                        Inspect
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <EmptyState
              title="No evidence documents found"
              description="Clear search or upload a new supporting file."
              actionLabel="Upload Evidence"
              onAction={onOpenUpload}
            />
          )}
        </div>
      </div>

      <Modal
        open={Boolean(inspecting)}
        onClose={() => setInspecting(null)}
        title={inspecting?.title ?? ''}
        subtitle={`${inspecting?.code} · ${inspecting?.framework} · ${inspecting?.criterionRef}`}
      >
        {inspecting && (
          <div className="space-y-4 text-xs text-slate-700 dark:text-slate-300">
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-[#0D1526] border border-slate-200/80 dark:border-slate-800 grid grid-cols-2 gap-3">
              <div>
                <p className="text-slate-400 dark:text-slate-500">File Name</p>
                <p className="font-mono font-semibold text-slate-900 dark:text-slate-100 mt-0.5 break-all">{inspecting.fileName}</p>
              </div>
              <div>
                <p className="text-slate-400 dark:text-slate-500">Department</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{inspecting.department}</p>
              </div>
              <div>
                <p className="text-slate-400 dark:text-slate-500">Uploaded By</p>
                <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{inspecting.uploadedBy}</p>
              </div>
              <div>
                <p className="text-slate-400 dark:text-slate-500">Status</p>
                <p className="font-semibold text-blue-700 dark:text-blue-400 mt-0.5">{inspecting.status}</p>
              </div>
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  exportToJSON(inspecting, `${inspecting.code}_dossier.json`);
                  showToast(`Exported ${inspecting.code} metadata`);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download Metadata</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 14. COMPLIANCE TRACKING
 * ========================================================================== */
export const ComplianceTrackingView: React.FC = () => {
  const { complianceItems, updateComplianceStatus, showToast } = useAccreditation();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Statutory Compliance Tracking"
        subtitle="Ensure continuous regulatory alignment with UGC, AICTE, NAAC, NBA, NIRF, and State Higher Education mandates."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                complianceItems.map((c) => ({
                  Authority: c.authority,
                  Requirement: c.requirement,
                  Frequency: c.frequency,
                  DueDate: c.dueDate,
                  Office: c.responsibleOffice,
                  Compliance: `${c.compliancePct}%`,
                  Status: c.status,
                })),
                'SPSU_Regulatory_Compliance.csv'
              );
              showToast('Compliance register exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Regulatory Mandates', value: complianceItems.length, meta: 'Central & state bodies' },
          { label: 'Overall Compliance Index', value: `${(complianceItems.reduce((s, c) => s + c.compliancePct, 0) / complianceItems.length).toFixed(1)}%`, meta: 'Zero statutory penalties', accent: true },
          { label: 'Fully Compliant', value: complianceItems.filter((c) => c.status === 'Compliant').length, meta: 'Audited & published' },
          { label: 'Active Submissions', value: complianceItems.filter((c) => c.status !== 'Compliant').length, meta: 'Due Dec 2026 – Jan 2027' },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Authority & Requirement</th>
                <th className="py-3 px-4">Office</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 w-36">Compliance</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {complianceItems.map((c) => (
                <tr key={c.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 max-w-md">
                    <p className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                      {c.authority} · {c.frequency}
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{c.requirement}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{c.responsibleOffice}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400 tabular-nums">{c.dueDate}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={c.compliancePct} tone={c.compliancePct >= 95 ? 'emerald' : 'blue'} />
                      <span className="font-mono text-[11px] tabular-nums w-8 text-right text-slate-700 dark:text-slate-300">{c.compliancePct}%</span>
                    </div>
                  </td>
                  <td className={`py-3.5 px-4 ${getStatusColorClass(c.status)}`}>{c.status}</td>
                  <td className="py-3.5 px-5 text-right">
                    {c.status !== 'Compliant' ? (
                      <button
                        type="button"
                        onClick={() => updateComplianceStatus(c.id, 'Compliant', 100)}
                        className="px-2.5 py-1 text-xs font-medium text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-md cursor-pointer transition-colors"
                      >
                        Mark Compliant
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">Verified</span>
                    )}
                  </td>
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
 * 15. QUALITY INDICATORS (Accreditation Context)
 * ========================================================================== */
export const AccQualityIndicatorsView: React.FC = () => {
  const { domainAssessments, showToast } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);

  const domainMeans = useMemo(() => {
    const domains: DomainAssessmentRow['domain'][] = [
      'Academic',
      'Research',
      'Faculty',
      'Student',
      'Infrastructure',
    ];
    return domains.map((dom) => {
      const subset = domainAssessments.filter((d) => d.domain === dom);
      return Number((subset.reduce((s, r) => s + r.score, 0) / Math.max(1, subset.length)).toFixed(1));
    });
  }, [domainAssessments]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation Quality Indicators"
        subtitle="Cross-domain university performance benchmarks driving NAAC, NBA, and NIRF quantitative scores."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                domainAssessments.map((d) => ({
                  Domain: d.domain,
                  Department: d.department,
                  Indicator: d.indicator,
                  Benchmark: d.benchmark,
                  Actual: d.actual,
                  Score: d.score,
                  Status: d.status,
                })),
                'SPSU_Accreditation_Quality_Indicators.csv'
              );
              showToast('Quality indicators exported');
            }}
          />
        }
      />

      <div className={`${cardCls} p-6`}>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
          Composite Domain Performance Index
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Mean score out of 100 across 5 institutional assessment pillars</p>
        <div className="h-[240px]">
          <Bar
            data={{
              labels: ['Academic', 'Research', 'Faculty', 'Student', 'Infrastructure'],
              datasets: [
                {
                  label: 'Domain Score (/100)',
                  data: domainMeans,
                  backgroundColor: palette.primary,
                  borderRadius: 6,
                  barThickness: 36,
                },
              ],
            }}
            options={{
              ...chartOpts,
              scales: {
                ...chartOpts.scales,
                y: { ...chartOpts.scales.y, min: 60, max: 100 },
              },
            }}
          />
        </div>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Indicator & Domain</th>
                <th className="py-3 px-4">Unit / Scope</th>
                <th className="py-3 px-3 text-right">Benchmark</th>
                <th className="py-3 px-3 text-right">Actual</th>
                <th className="py-3 px-3 text-right">Score</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {domainAssessments.slice(0, 10).map((r) => (
                <tr key={r.id} className={trHoverCls}>
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{r.indicator}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{r.domain}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{r.department}</td>
                  <td className="py-3.5 px-3 text-right font-mono text-slate-500 dark:text-slate-400">{r.benchmark}</td>
                  <td className="py-3.5 px-3 text-right font-mono font-semibold text-blue-700 dark:text-blue-400">{r.actual}</td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">{r.score}</td>
                  <td className={`py-3.5 px-5 ${getStatusColorClass(r.status)}`}>{r.status}</td>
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
 * 16–20. DOMAIN ASSESSMENTS (Academic, Research, Faculty, Student, Infrastructure)
 * ========================================================================== */
export const DomainAssessmentView: React.FC<{
  domain: DomainAssessmentRow['domain'];
}> = ({ domain }) => {
  const { domainAssessments, showToast } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);
  const [search, setSearch] = useState('');

  const meta: Record<DomainAssessmentRow['domain'], { title: string; subtitle: string }> = {
    Academic: {
      title: 'Academic Performance Assessment',
      subtitle: 'Assess CBCS/NEP curriculum rigor, experiential pedagogy, and Course Outcome attainment across schools.',
    },
    Research: {
      title: 'Research & Innovation Assessment',
      subtitle: 'Evaluate Scopus/WoS publications, extramural DST/DBT grants, patents, and industrial consultancy benchmarks.',
    },
    Faculty: {
      title: 'Faculty Assessment',
      subtitle: 'Monitor Ph.D. qualification ratio, Student-Faculty Ratio (SFR), cadre norms, and annual FDP participation.',
    },
    Student: {
      title: 'Student Performance Assessment',
      subtitle: 'Track placements, higher studies progression, competitive exam qualifiers, pass percentages, and satisfaction scores.',
    },
    Infrastructure: {
      title: 'Infrastructure Assessment',
      subtitle: 'Audit ICT smart classrooms, digital library resources, solar sustainability, and NABL lab compliance.',
    },
  };

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return domainAssessments.filter(
      (r) =>
        r.domain === domain &&
        (!q ||
          r.indicator.toLowerCase().includes(q) ||
          r.department.toLowerCase().includes(q) ||
          r.remarks.toLowerCase().includes(q))
    );
  }, [domainAssessments, domain, search]);

  const avgScore = useMemo(
    () => (rows.reduce((s, r) => s + r.score, 0) / Math.max(1, rows.length)).toFixed(1),
    [rows]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta[domain].title}
        subtitle={meta[domain].subtitle}
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                rows.map((r) => ({
                  Department: r.department,
                  Indicator: r.indicator,
                  Benchmark: r.benchmark,
                  Actual: r.actual,
                  Score: r.score,
                  Status: r.status,
                  Remarks: r.remarks,
                })),
                `SPSU_${domain}_Assessment.csv`
              );
              showToast(`${domain} assessment report exported`);
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: `${domain} Indicators`, value: rows.length, meta: 'Evaluated metrics' },
          { label: 'Mean Domain Score', value: `${avgScore} / 100`, meta: 'Accreditation benchmark ≥ 80', accent: true },
          { label: 'Approved / Verified', value: rows.filter((r) => r.status === 'Approved' || r.status === 'Verified').length, meta: 'Audit confirmed' },
          { label: 'Action Needed', value: rows.filter((r) => r.status === 'Action Required').length, meta: 'Linked to Gap Analysis' },
        ]}
      />

      <div className={`${cardCls} p-6`}>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-4">
          {domain} Indicator Scores (/100)
        </h2>
        <div className="h-[220px]">
          <Bar
            data={{
              labels: rows.map((r) => r.indicator.slice(0, 28) + (r.indicator.length > 28 ? '…' : '')),
              datasets: [
                {
                  label: 'Assessment Score',
                  data: rows.map((r) => r.score),
                  backgroundColor: rows.map((r) => (r.score >= 85 ? palette.primary : palette.warningBar)),
                  borderRadius: 6,
                  barThickness: 32,
                },
              ],
            }}
            options={{
              ...chartOpts,
              scales: {
                ...chartOpts.scales,
                y: { ...chartOpts.scales.y, min: 50, max: 100 },
              },
            }}
          />
        </div>
      </div>

      <div className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div className="relative max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={`Search ${domain.toLowerCase()} indicators or departments...`}
              className={searchInputCls}
            />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Indicator & Remarks</th>
                <th className="py-3 px-4">Department / Scope</th>
                <th className="py-3 px-3 text-right">Benchmark</th>
                <th className="py-3 px-3 text-right">Actual</th>
                <th className="py-3 px-3 text-right">Score</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {rows.map((r) => (
                <tr key={r.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 max-w-md">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">{r.indicator}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{r.remarks}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{r.department}</td>
                  <td className="py-3.5 px-3 text-right font-mono text-slate-500 dark:text-slate-400">{r.benchmark}</td>
                  <td className="py-3.5 px-3 text-right font-mono font-semibold text-blue-700 dark:text-blue-400">{r.actual}</td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold tabular-nums text-slate-900 dark:text-white">{r.score}</td>
                  <td className={`py-3.5 px-5 ${getStatusColorClass(r.status)}`}>{r.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

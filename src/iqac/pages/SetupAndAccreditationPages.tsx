import React, { useMemo, useState } from 'react';
import { Bar, Radar } from 'react-chartjs-2';
import {
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  Trash2,
  Check,
  Edit3,
} from 'lucide-react';
import '../utils/chartSetup';
import { CHART_PALETTE, baseCartesianOptions } from '../utils/chartSetup';
import { useIQAC } from '../context/IQACContext';
import {
  EmptyState,
  ExportButton,
  Modal,
  PageHeader,
  PrimaryButton,
  ProgressBar,
  StatStrip,
} from '../components/SharedUI';
import { exportToCSV, getStatusColorClass } from '../utils/exportUtils';
import type { IQACMember, SSRMetricItem, WorkflowStatus } from '../types';

/* ============================================================================
 * 2. IQAC SETUP
 * ========================================================================== */
export const IQACSetupView: React.FC = () => {
  const { members, addMember, removeMember, showToast } = useIQAC();
  const [search, setSearch] = useState('');
  const [catFilter, setCatFilter] = useState<string>('All');
  const [modalOpen, setModalOpen] = useState(false);

  const [vision, setVision] = useState(
    'To nurture a resilient institutional culture of outcome-based academic excellence, transparent governance, and socially impactful innovation.'
  );
  const [qualityPolicy, setQualityPolicy] = useState(
    'Kaaryan Labs University commits to continuous internal quality assurance through stakeholder feedback, periodic Academic & Administrative Audits, faculty upskilling, and alignment with NAAC, NBA, and NEP 2020 benchmarks.'
  );

  // New member state
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState('');
  const [roleInIQAC, setRoleInIQAC] = useState('');
  const [department, setDepartment] = useState('');
  const [category, setCategory] = useState<IQACMember['category']>('Faculty');
  const [email, setEmail] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const matchCat = catFilter === 'All' || m.category === catFilter;
      const matchQ =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.department.toLowerCase().includes(q) ||
        m.roleInIQAC.toLowerCase().includes(q);
      return matchCat && matchQ;
    });
  }, [members, search, catFilter]);

  const handleAddMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !roleInIQAC.trim()) return;
    addMember({
      name: name.trim(),
      designation: designation.trim() || 'Professor',
      roleInIQAC: roleInIQAC.trim(),
      department: department.trim() || 'Academic Affairs',
      category,
      email: email.trim() || 'member@kaaryanlabs.edu.in',
      tenure: '2026 – 2028',
      status: 'Active',
    });
    setName('');
    setDesignation('');
    setRoleInIQAC('');
    setDepartment('');
    setEmail('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="IQAC Setup & Governance"
        subtitle="Manage statutory IQAC committee composition as per NAAC guidelines, institutional vision, and quality charter."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  members.map((m) => ({
                    ID: m.id,
                    Name: m.name,
                    Role: m.roleInIQAC,
                    Category: m.category,
                    Department: m.department,
                    Email: m.email,
                    Tenure: m.tenure,
                  })),
                  'IQAC_Committee_Roster.csv'
                );
                showToast('IQAC committee roster exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Add Committee Member</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Committee Members', value: members.length, meta: 'NAAC statutory composition' },
          { label: 'Faculty & Admin Leads', value: members.filter((m) => m.category === 'Faculty' || m.category === 'Coordinator').length, meta: 'Across 18 departments' },
          { label: 'External & Industry Experts', value: members.filter((m) => m.category === 'External Expert' || m.category === 'Alumni').length, meta: 'IISc & Fortune 500 advisors', accent: true },
          { label: 'Charter Validity', value: '2024–27', meta: 'Governing Council approved' },
        ]}
      />

      {/* Institutional Vision & Quality Policy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900">IQAC Quality Vision</h2>
          <textarea
            rows={3}
            value={vision}
            onChange={(e) => setVision(e.target.value)}
            className="mt-3 w-full px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
          />
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => showToast('IQAC vision statement saved')}
              className="px-3.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              Save Vision
            </button>
          </div>
        </div>

        <div className="bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900">Institutional Quality Policy</h2>
          <textarea
            rows={3}
            value={qualityPolicy}
            onChange={(e) => setQualityPolicy(e.target.value)}
            className="mt-3 w-full px-3.5 py-2.5 text-xs leading-relaxed text-slate-700 bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
          />
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={() => showToast('Quality policy updated')}
              className="px-3.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer"
            >
              Update Policy
            </button>
          </div>
        </div>
      </div>

      {/* Committee Directory */}
      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search member, role, or department..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:bg-white focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Chairperson', 'Coordinator', 'Faculty', 'External Expert', 'Alumni'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    catFilter === cat
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold text-slate-500">
                <th className="py-3 px-5">Member</th>
                <th className="py-3 px-4">IQAC Role</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Department / Affiliation</th>
                <th className="py-3 px-4">Tenure</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900">{m.name}</p>
                    <p className="text-[11px] text-slate-500">{m.designation} · {m.email}</p>
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-800">{m.roleInIQAC}</td>
                  <td className="py-3.5 px-4 text-slate-600">{m.category}</td>
                  <td className="py-3.5 px-4 text-slate-600">{m.department}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">{m.tenure}</td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => removeMember(m.id)}
                      aria-label={`Remove ${m.name}`}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <EmptyState
              title="No committee members match your filter"
              description="Adjust your search query or category filter to view IQAC members."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('');
                setCatFilter('All');
              }}
            />
          )}
        </div>
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Add IQAC Committee Member"
        subtitle="Appoint a faculty coordinator, external expert, alumni, or student representative."
      >
        <form onSubmit={handleAddMember} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Dr. S. Subramanian"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as IQACMember['category'])}
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:border-blue-500 focus:outline-none"
              >
                <option value="Faculty">Faculty</option>
                <option value="Coordinator">Coordinator</option>
                <option value="Management">Management</option>
                <option value="External Expert">External Expert</option>
                <option value="Alumni">Alumni</option>
                <option value="Student">Student</option>
              </select>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Designation</label>
              <input
                type="text"
                value={designation}
                onChange={(e) => setDesignation(e.target.value)}
                placeholder="Professor & HOD"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Role in IQAC</label>
              <input
                type="text"
                required
                value={roleInIQAC}
                onChange={(e) => setRoleInIQAC(e.target.value)}
                placeholder="Criteria IV Coordinator"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Department</label>
              <input
                type="text"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                placeholder="Computer Science & Engg."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="faculty@kaaryanlabs.edu.in"
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Add Member
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 3. NAAC ACCREDITATION
 * ========================================================================== */
export const NAACView: React.FC = () => {
  const { naacCriteria, updateNAACMetricStatus, showToast } = useIQAC();
  const [expandedId, setExpandedId] = useState<string>('C1');

  const projectedCGPA = useMemo(() => {
    const totalWeight = naacCriteria.reduce((s, c) => s + c.weightage, 0);
    const weightedSum = naacCriteria.reduce((s, c) => s + c.gradePoint * c.weightage, 0);
    return (weightedSum / totalWeight).toFixed(2);
  }, [naacCriteria]);

  const avgCompletion = useMemo(
    () =>
      (
        naacCriteria.reduce((s, c) => s + c.completion, 0) / naacCriteria.length
      ).toFixed(1),
    [naacCriteria]
  );

  const chartData = useMemo(
    () => ({
      labels: naacCriteria.map((c) => c.number),
      datasets: [
        {
          label: 'Completion (%)',
          data: naacCriteria.map((c) => c.completion),
          backgroundColor: CHART_PALETTE.primary,
          borderRadius: 6,
          barThickness: 28,
        },
        {
          label: 'Grade Point (×25)',
          data: naacCriteria.map((c) => Number((c.gradePoint * 25).toFixed(1))),
          backgroundColor: '#93C5FD',
          borderRadius: 6,
          barThickness: 28,
        },
      ],
    }),
    [naacCriteria]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="NAAC Accreditation Readiness"
        subtitle="Cycle 3 Revised Accreditation Framework (RAF) tracker across all 7 NAAC Criteria, Key Indicators, QnM, and QlM metrics."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                naacCriteria.map((c) => ({
                  Criterion: c.number,
                  Title: c.title,
                  Weightage: c.weightage,
                  CompletionPct: c.completion,
                  GradePoint: c.gradePoint,
                  Coordinator: c.leadCoordinator,
                })),
                'NAAC_Cycle3_Readiness.csv'
              );
              showToast('NAAC Criteria readiness report exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Projected Cycle 3 CGPA', value: projectedCGPA, meta: 'Target Grade: A+ (≥ 3.51)', accent: true },
          { label: 'Overall Criteria Readiness', value: `${avgCompletion}%`, meta: 'Across 1,000 total weightage' },
          { label: 'QnM Metrics Verified', value: `${naacCriteria.reduce((s, c) => s + c.qnmVerified, 0)} / ${naacCriteria.reduce((s, c) => s + c.qnmTotal, 0)}`, meta: 'Quantitative DVV ready' },
          { label: 'QlM Narratives Ready', value: `${naacCriteria.reduce((s, c) => s + c.qlmVerified, 0)} / ${naacCriteria.reduce((s, c) => s + c.qlmTotal, 0)}`, meta: 'Qualitative peer team packs' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl p-6">
        <h2 className="text-base font-semibold text-slate-900 mb-1">
          Criteria-wise Readiness vs Projected Grade Score
        </h2>
        <p className="text-xs text-slate-500 mb-5">
          Comparison of documentation completion and normalized 4.0-scale grade points
        </p>
        <div className="h-[240px]">
          <Bar
            data={chartData}
            options={{
              ...baseCartesianOptions,
              scales: {
                ...baseCartesianOptions.scales,
                y: { ...baseCartesianOptions.scales?.y, min: 50, max: 100 },
              },
            }}
          />
        </div>
      </div>

      {/* Expandable 7 Criteria Accordion */}
      <div className="space-y-3">
        {naacCriteria.map((crit) => {
          const isOpen = expandedId === crit.id;
          return (
            <div
              key={crit.id}
              className="bg-white border border-slate-200/90 rounded-xl overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setExpandedId(isOpen ? '' : crit.id)}
                className="w-full px-6 py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left hover:bg-slate-50/60 transition-colors cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-xs font-mono font-semibold text-blue-600">
                    {crit.number} · Weightage {crit.weightage}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900 mt-0.5">{crit.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Lead: {crit.leadCoordinator} · QnM {crit.qnmVerified}/{crit.qnmTotal} · QlM{' '}
                    {crit.qlmVerified}/{crit.qlmTotal}
                  </p>
                </div>
                <div className="flex items-center gap-6 shrink-0">
                  <div className="w-36">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-500">Progress</span>
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {crit.completion}%
                      </span>
                    </div>
                    <ProgressBar
                      value={crit.completion}
                      tone={crit.completion >= 85 ? 'emerald' : 'blue'}
                    />
                  </div>
                  <div className="text-right">
                    <p className="text-[11px] text-slate-400">Est. GPA</p>
                    <p className="text-sm font-mono font-bold text-slate-900 tabular-nums">
                      {crit.gradePoint.toFixed(2)}
                    </p>
                  </div>
                  {isOpen ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-slate-100 overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                        <th className="py-2.5 px-6">Metric</th>
                        <th className="py-2.5 px-4">Key Indicator Description</th>
                        <th className="py-2.5 px-4">Type</th>
                        <th className="py-2.5 px-4 text-right">Score / Max</th>
                        <th className="py-2.5 px-4 text-right">Evidence</th>
                        <th className="py-2.5 px-6">Verification Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {crit.metrics.map((m) => (
                        <tr key={m.code} className="hover:bg-slate-50/60">
                          <td className="py-3 px-6 font-mono font-semibold text-slate-900">
                            {m.code}
                          </td>
                          <td className="py-3 px-4 text-slate-800">{m.name}</td>
                          <td className="py-3 px-4 font-mono text-slate-600">{m.type}</td>
                          <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-800">
                            {m.score.toFixed(1)} / {m.maxScore}
                          </td>
                          <td className="py-3 px-4 text-right tabular-nums text-slate-600">
                            {m.evidenceCount} files
                          </td>
                          <td className="py-3 px-6">
                            <select
                              aria-label={`Status for metric ${m.code}`}
                              value={m.status}
                              onChange={(e) =>
                                updateNAACMetricStatus(
                                  crit.id,
                                  m.code,
                                  e.target.value as WorkflowStatus
                                )
                              }
                              className={`text-xs bg-transparent border border-slate-200 rounded-md px-2 py-1 focus:border-blue-500 focus:outline-none cursor-pointer ${getStatusColorClass(
                                m.status
                              )}`}
                            >
                              <option value="Approved">Approved</option>
                              <option value="Completed">Completed</option>
                              <option value="Pending Review">Pending Review</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Revision Needed">Revision Needed</option>
                            </select>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. NBA ACCREDITATION
 * ========================================================================== */
export const NBAView: React.FC = () => {
  const { nbaPrograms, showToast } = useIQAC();
  const [selectedId, setSelectedId] = useState(nbaPrograms[0].id);

  const selectedProgram = useMemo(
    () => nbaPrograms.find((p) => p.id === selectedId) ?? nbaPrograms[0],
    [nbaPrograms, selectedId]
  );

  const nbaRadarData = useMemo(
    () => ({
      labels: [
        'C1 Vision & PEO',
        'C2 Curriculum',
        'C3 CO-PO Attainment',
        'C4 Student Perf.',
        'C5 Faculty Contrib.',
        'C6 Labs & Facilities',
        'C7 Cont. Improv.',
        'C8 First Year',
        'C9 Governance',
      ],
      datasets: [
        {
          label: `${selectedProgram.department} Normalized (%)`,
          data: selectedProgram.criteriaScores.map((s, idx) => {
            const maxes = [60, 100, 175, 150, 200, 80, 75, 50, 50];
            return Math.round((s / maxes[idx]) * 100);
          }),
          borderColor: CHART_PALETTE.primary,
          backgroundColor: 'rgba(37, 99, 235, 0.16)',
          pointBackgroundColor: CHART_PALETTE.primary,
        },
        {
          label: 'Tier-I Accreditation Threshold (65%)',
          data: [65, 65, 65, 65, 65, 65, 65, 65, 65],
          borderColor: '#94A3B8',
          borderDash: [4, 4],
          backgroundColor: 'transparent',
          pointRadius: 2,
        },
      ],
    }),
    [selectedProgram]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="NBA Accreditation Management"
        subtitle="Track Washington Accord Tier-I program accreditation status, 1,000-point Self Assessment Report (SAR) scoring, and validity renewals."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                nbaPrograms.map((p) => ({
                  Program: p.program,
                  Department: p.department,
                  Tier: p.tier,
                  ScoreOutOf1000: p.totalScore,
                  SARCompletion: `${p.sarCompletion}%`,
                  COPOAttainment: `${p.coPoAttainment}%`,
                  Validity: p.validityUntil,
                  Status: p.status,
                })),
                'NBA_Tier1_Accreditation_Matrix.csv'
              );
              showToast('NBA accreditation report exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Tier-I Accredited Programs', value: `${nbaPrograms.filter((p) => p.status === 'Accredited').length} / ${nbaPrograms.length}`, meta: 'Washington Accord compliant', accent: true },
          { label: 'Avg SAR Score', value: `${Math.round(nbaPrograms.reduce((s, p) => s + p.totalScore, 0) / nbaPrograms.length)} / 1000`, meta: 'Threshold: 600 (3 yrs), 750 (6 yrs)' },
          { label: 'Avg SAR Readiness', value: `${(nbaPrograms.reduce((s, p) => s + p.sarCompletion, 0) / nbaPrograms.length).toFixed(1)}%`, meta: 'Part A & Part B annexures' },
          { label: 'Avg CO-PO Attainment', value: `${(nbaPrograms.reduce((s, p) => s + p.coPoAttainment, 0) / nbaPrograms.length).toFixed(1)}%`, meta: 'Direct + Indirect weighted' },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="text-base font-semibold text-slate-900">
              Engineering Program Accreditation Matrix
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Select a program row to inspect its 9-Criteria SAR profile
            </p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                  <th className="py-3 px-5">Program</th>
                  <th className="py-3 px-3 text-right">Score</th>
                  <th className="py-3 px-3 text-right">SAR %</th>
                  <th className="py-3 px-3">Validity</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {nbaPrograms.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`cursor-pointer transition-colors ${
                      selectedId === p.id ? 'bg-blue-50/60' : 'hover:bg-slate-50/70'
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900">{p.program}</p>
                      <p className="text-[11px] text-slate-500">
                        {p.tier} · {p.cycle} · CO-PO {p.coPoAttainment}%
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      {p.totalScore}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono text-slate-700 tabular-nums">
                      {p.sarCompletion}%
                    </td>
                    <td className="py-3.5 px-3 font-mono text-slate-600 tabular-nums">
                      {p.validityUntil}
                    </td>
                    <td className={`py-3.5 px-5 ${getStatusColorClass(p.status)}`}>
                      {p.status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6">
          <h2 className="text-base font-semibold text-slate-900">
            9-Criteria SAR Profile — {selectedProgram.department}
          </h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-4">
            {selectedProgram.program} ({selectedProgram.totalScore}/1000 points)
          </p>
          <div className="h-[300px]">
            <Radar
              data={nbaRadarData}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                  legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } },
                },
                scales: {
                  r: {
                    min: 40,
                    max: 100,
                    ticks: { stepSize: 20, backdropColor: 'transparent', font: { size: 10 } },
                    grid: { color: '#E2E8F0' },
                    pointLabels: { color: '#334155', font: { size: 10 } },
                  },
                },
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. AQAR MANAGEMENT
 * ========================================================================== */
export const AQARView: React.FC = () => {
  const { aqarSections, academicYear, updateAQARStatus, showToast } = useIQAC();
  const [statusFilter, setStatusFilter] = useState<string>('All');

  const filtered = useMemo(
    () =>
      statusFilter === 'All'
        ? aqarSections
        : aqarSections.filter((s) => s.status === statusFilter),
    [aqarSections, statusFilter]
  );

  const avgCompletion = useMemo(
    () =>
      (
        aqarSections.reduce((s, a) => s + a.completion, 0) / aqarSections.length
      ).toFixed(1),
    [aqarSections]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="AQAR Management"
        subtitle={`Annual Quality Assurance Report (AQAR) compilation, evidence verification, and NAAC portal submission for AY ${academicYear}.`}
        actions={
          <ExportButton
            label="Export AQAR Dossier CSV"
            onClick={() => {
              exportToCSV(
                aqarSections.map((s) => ({
                  Criterion: s.criterion,
                  Section: s.title,
                  Owner: s.owner,
                  DueDate: s.dueDate,
                  Completion: `${s.completion}%`,
                  Documents: s.documentsLinked,
                  Status: s.status,
                })),
                `AQAR_${academicYear}_Status.csv`
              );
              showToast(`AQAR ${academicYear} status exported`);
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Overall AQAR Readiness', value: `${avgCompletion}%`, meta: `AY ${academicYear} filing`, accent: true },
          { label: 'Approved Sections', value: `${aqarSections.filter((s) => s.status === 'Approved').length} / ${aqarSections.length}`, meta: 'Signed by IQAC Director' },
          { label: 'Linked Supporting Files', value: aqarSections.reduce((s, a) => s + a.documentsLinked, 0), meta: 'Verified PDFs & Excel templates' },
          { label: 'Statutory Filing Window', value: 'Dec 31, 2026', meta: 'NAAC HEI portal deadline' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Approved', 'Pending Review', 'In Progress', 'Revision Needed'].map((st) => (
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
                <th className="py-3 px-5">Part / Criterion</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 w-40">Progress</th>
                <th className="py-3 px-4 text-right">Files</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((sec) => (
                <tr key={sec.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900">
                      {sec.criterion} — {sec.title}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{sec.remarks}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{sec.owner}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 tabular-nums">
                    {sec.dueDate}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <ProgressBar
                        value={sec.completion}
                        tone={sec.completion >= 90 ? 'emerald' : 'blue'}
                      />
                      <span className="font-mono text-[11px] text-slate-700 tabular-nums w-9 text-right">
                        {sec.completion}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right tabular-nums text-slate-700">
                    {sec.documentsLinked}
                  </td>
                  <td className={`py-3.5 px-4 ${getStatusColorClass(sec.status)}`}>
                    {sec.status}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    {sec.status !== 'Approved' ? (
                      <button
                        type="button"
                        onClick={() => updateAQARStatus(sec.id, 'Approved', 100)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-md cursor-pointer"
                      >
                        <Check className="w-3 h-3" />
                        <span>Approve</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateAQARStatus(sec.id, 'Pending Review', sec.completion)}
                        className="text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Reopen
                      </button>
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
 * 6. SSR MANAGEMENT
 * ========================================================================== */
export const SSRView: React.FC = () => {
  const { ssrMetrics, updateSSRStatus, showToast } = useIQAC();
  const [filter, setFilter] = useState<string>('All');
  const [editing, setEditing] = useState<SSRMetricItem | null>(null);
  const [noteInput, setNoteInput] = useState('');
  const [statusInput, setStatusInput] = useState<SSRMetricItem['dvvStatus']>('Verified');

  const filtered = useMemo(
    () => (filter === 'All' ? ssrMetrics : ssrMetrics.filter((m) => m.dvvStatus === filter)),
    [ssrMetrics, filter]
  );

  const openEditor = (item: SSRMetricItem) => {
    setEditing(item);
    setNoteInput(item.dvvNote);
    setStatusInput(item.dvvStatus);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateSSRStatus(editing.id, statusInput, noteInput);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="SSR Management & DVV Tracker"
        subtitle="Manage Cycle 3 Self Study Report (SSR) sections, Extended Profile datasets, and NAAC Data Validation & Verification (DVV) responses."
        actions={
          <ExportButton
            label="Export DVV Log"
            onClick={() => {
              exportToCSV(
                ssrMetrics.map((m) => ({
                  Metric: m.metricCode,
                  Section: m.section,
                  Type: m.metricType,
                  Description: m.description,
                  AssignedTo: m.assignedTo,
                  DVVStatus: m.dvvStatus,
                  Note: m.dvvNote,
                })),
                'SSR_DVV_Clarification_Log.csv'
              );
              showToast('SSR DVV tracker exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'IIQA Filing', value: 'Approved', meta: 'Valid for Cycle 3 submission', accent: true },
          { label: 'DVV Verified Metrics', value: ssrMetrics.filter((m) => m.dvvStatus === 'Verified').length, meta: `Out of ${ssrMetrics.length} tracked key metrics` },
          { label: 'Clarifications Raised', value: ssrMetrics.filter((m) => m.dvvStatus === 'Clarification Raised').length, meta: 'Response SLA: 15 days' },
          { label: 'Drafting / Submitted', value: ssrMetrics.filter((m) => m.dvvStatus === 'Drafting' || m.dvvStatus === 'Submitted').length, meta: 'Final QA sign-off active' },
        ]}
      />

      <div className="bg-white border border-slate-200/90 rounded-xl overflow-hidden">
        <div className="p-5 border-b border-slate-100 flex flex-wrap items-center gap-1">
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Verified', 'Clarification Raised', 'Submitted', 'Drafting'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  filter === st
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
                <th className="py-3 px-5">Metric</th>
                <th className="py-3 px-4">SSR Description & DVV Note</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">DVV Status</th>
                <th className="py-3 px-5 text-right">Update</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 font-mono font-semibold text-slate-900">
                    {m.metricCode}
                    <p className="font-sans font-normal text-[11px] text-slate-500">{m.section}</p>
                  </td>
                  <td className="py-3.5 px-4 max-w-md">
                    <p className="font-medium text-slate-900">{m.description}</p>
                    <p className="text-[11px] text-slate-500 mt-0.5">{m.dvvNote}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600">{m.metricType}</td>
                  <td className="py-3.5 px-4 text-slate-700">{m.assignedTo}</td>
                  <td className={`py-3.5 px-4 ${getStatusColorClass(m.dvvStatus)}`}>
                    {m.dvvStatus}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => openEditor(m)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md cursor-pointer"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Respond</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={`Update SSR Metric ${editing?.metricCode ?? ''}`}
        subtitle={editing?.description}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">DVV Status</label>
            <select
              value={statusInput}
              onChange={(e) => setStatusInput(e.target.value as SSRMetricItem['dvvStatus'])}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:border-blue-500 focus:outline-none"
            >
              <option value="Verified">Verified</option>
              <option value="Submitted">Submitted</option>
              <option value="Clarification Raised">Clarification Raised</option>
              <option value="Drafting">Drafting</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              DVV Clarification Response / Audit Note
            </label>
            <textarea
              rows={4}
              value={noteInput}
              onChange={(e) => setNoteInput(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:border-blue-500 focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg cursor-pointer"
            >
              Save Update
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 7. QUALITY INDICATORS
 * ========================================================================== */
export const QualityIndicatorsView: React.FC = () => {
  const { qualityIndicators, showToast } = useIQAC();
  const [cat, setCat] = useState<string>('All');

  const filtered = useMemo(
    () =>
      cat === 'All'
        ? qualityIndicators
        : qualityIndicators.filter((q) => q.category === cat),
    [qualityIndicators, cat]
  );

  const normalizedChart = useMemo(
    () => ({
      labels: filtered.map((q) => q.code),
      datasets: [
        {
          label: 'Achievement vs Target (%)',
          data: filtered.map((q) => {
            if (q.code === 'KPI-STR') {
              return Math.min(100, Math.round((q.targetValue / q.currentValue) * 100));
            }
            return Math.min(100, Math.round((q.currentValue / q.targetValue) * 100));
          }),
          backgroundColor: CHART_PALETTE.primary,
          borderRadius: 6,
          barThickness: 28,
        },
      ],
    }),
    [filtered]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Institutional Quality Indicators"
        subtitle="Benchmark university-wide strategic KPIs across academics, research, student outcomes, governance, and sustainability."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                qualityIndicators.map((q) => ({
                  Code: q.code,
                  Indicator: q.indicator,
                  Category: q.category,
                  Current: `${q.currentValue}${q.unit}`,
                  Target: `${q.targetValue}${q.unit}`,
                  Previous: `${q.previousValue}${q.unit}`,
                  Owner: q.owner,
                })),
                'IQAC_Quality_Indicators.csv'
              );
              showToast('Quality indicators exported');
            }}
          />
        }
      />

      <div className="bg-white border border-slate-200/90 rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Benchmark Target Achievement (%)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Normalized achievement ratio against IQAC Strategic Plan targets
            </p>
          </div>
          <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {['All', 'Academic', 'Research', 'Student Support', 'Governance', 'Sustainability'].map(
              (c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCat(c)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    cat === c
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {c}
                </button>
              )
            )}
          </div>
        </div>
        <div className="h-[230px]">
          <Bar
            data={normalizedChart}
            options={{
              ...baseCartesianOptions,
              scales: {
                ...baseCartesianOptions.scales,
                y: { ...baseCartesianOptions.scales?.y, min: 50, max: 100 },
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
                <th className="py-3 px-5">Code</th>
                <th className="py-3 px-4">Quality Indicator</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4 text-right">Previous AY</th>
                <th className="py-3 px-4 text-right">Current Value</th>
                <th className="py-3 px-4 text-right">Target</th>
                <th className="py-3 px-5">Owner</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-5 font-mono font-semibold text-blue-700">{q.code}</td>
                  <td className="py-3.5 px-4 font-semibold text-slate-900">{q.indicator}</td>
                  <td className="py-3.5 px-4 text-slate-600">{q.category}</td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-slate-500">
                    {q.previousValue}
                    {q.unit}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                    {q.currentValue}
                    {q.unit}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-700">
                    {q.targetValue}
                    {q.unit}
                  </td>
                  <td className="py-3.5 px-5 text-slate-600">{q.owner}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

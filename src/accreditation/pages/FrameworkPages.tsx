import React, { useMemo, useState } from 'react';
import { Bar, Radar } from 'react-chartjs-2';
import { ArrowUpDown, Edit3, Plus, Search } from 'lucide-react';
import '../../iqac/utils/chartSetup';
import { getCartesianOptions, getChartPalette } from '../../iqac/utils/chartSetup';
import { exportToCSV, getStatusColorClass } from '../../iqac/utils/exportUtils';
import {
  EmptyState,
  ExportButton,
  Modal,
  PageHeader,
  PrimaryButton,
  ProgressBar,
  StatStrip,
} from '../../iqac/components/SharedUI';
import { useTheme } from '../../context/ThemeContext';
import { useAccreditation } from '../context/AccreditationContext';
import type { AccreditationBodySetup, AccStatus, ReportDraftItem } from '../types';

const cardCls =
  'bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 rounded-xl transition-colors';
const thRowCls =
  'bg-slate-50/70 dark:bg-[#0D1526] border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400';
const trHoverCls = 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40';
const inputCls =
  'w-full px-3 py-2 text-sm bg-white dark:bg-[#0D1526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700/90 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none';
const inlineSelectCls =
  'text-xs border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 bg-white dark:bg-[#0D1526] cursor-pointer focus:border-blue-500 focus:outline-none';

/* ============================================================================
 * 2. ACCREDITATION SETUP
 * ========================================================================== */
export const AccreditationSetupView: React.FC = () => {
  const { bodies, addAccreditationBody, showToast } = useAccreditation();
  const [modalOpen, setModalOpen] = useState(false);
  const [body, setBody] = useState<AccreditationBodySetup['body']>('NAAC');
  const [cycle, setCycle] = useState('');
  const [coordinator, setCoordinator] = useState('');
  const [target, setTarget] = useState('');
  const [validUntil, setValidUntil] = useState('2028-06-30');
  const [err, setErr] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cycle.trim() || !coordinator.trim() || !target.trim()) {
      setErr('Cycle, Coordinator, and Target Grade/Rank are required.');
      return;
    }
    addAccreditationBody({
      body,
      cycle: cycle.trim(),
      coordinator: coordinator.trim(),
      targetGradeOrRank: target.trim(),
      validUntil,
      progress: 25,
      status: 'In Progress',
    });
    setCycle('');
    setCoordinator('');
    setTarget('');
    setErr('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation Setup & Framework Registry"
        subtitle="Configure active national and international accreditation cycles, nodal coordinators, and target benchmarks for Kaaryan Labs SPSU."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  bodies.map((b) => ({
                    Body: b.body,
                    Cycle: b.cycle,
                    Coordinator: b.coordinator,
                    Target: b.targetGradeOrRank,
                    Progress: `${b.progress}%`,
                    Status: b.status,
                  })),
                  'SPSU_Accreditation_Bodies.csv'
                );
                showToast('Accreditation setup registry exported');
              }}
            />
            <PrimaryButton onClick={() => setModalOpen(true)}>
              <Plus className="w-3.5 h-3.5" />
              <span>Add Accreditation Cycle</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Configured Frameworks', value: bodies.length, meta: 'Statutory & voluntary bodies' },
          { label: 'Mean Readiness', value: `${(bodies.reduce((s, b) => s + b.progress, 0) / bodies.length).toFixed(1)}%`, meta: 'Weighted across active cycles', accent: true },
          { label: 'Compliant / Approved', value: bodies.filter((b) => b.status === 'Compliant' || b.status === 'Approved').length, meta: 'Active valid status' },
          { label: 'Nodal University', value: 'SPSU', meta: 'Kaaryan Labs University ERP' },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Accreditation Body</th>
                <th className="py-3 px-4">Active Cycle</th>
                <th className="py-3 px-4">Nodal Coordinator</th>
                <th className="py-3 px-4">Target Benchmark</th>
                <th className="py-3 px-4 w-40">Progress</th>
                <th className="py-3 px-4">Validity</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {bodies.map((b) => (
                <tr key={b.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-slate-100">
                    <span className="font-mono text-blue-600 dark:text-blue-400 mr-2">{b.id}</span>
                    {b.body}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{b.cycle}</td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{b.coordinator}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-800 dark:text-slate-200">{b.targetGradeOrRank}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={b.progress} tone={b.progress >= 90 ? 'emerald' : 'blue'} />
                      <span className="font-mono text-[11px] tabular-nums w-10 text-right text-slate-700 dark:text-slate-300">
                        {b.progress}%
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400 tabular-nums">{b.validUntil}</td>
                  <td className={`py-3.5 px-5 ${getStatusColorClass(b.status)}`}>{b.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Accreditation Cycle">
        <form onSubmit={handleAdd} className="space-y-4">
          {err && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 rounded-lg px-3 py-2">
              {err}
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Body</label>
              <select
                value={body}
                onChange={(e) => setBody(e.target.value as AccreditationBodySetup['body'])}
                className={inputCls}
              >
                <option value="NAAC">NAAC</option>
                <option value="NBA">NBA</option>
                <option value="NIRF">NIRF</option>
                <option value="UGC-12B / 2(f)">UGC-12B / 2(f)</option>
                <option value="ISO 21001:2018">ISO 21001:2018</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Valid Until</label>
              <input
                type="date"
                value={validUntil}
                onChange={(e) => setValidUntil(e.target.value)}
                className={inputCls}
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Cycle Label *</label>
            <input
              type="text"
              value={cycle}
              onChange={(e) => setCycle(e.target.value)}
              placeholder="e.g., Cycle 4 Preparation (2027–2032)"
              className={inputCls}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Coordinator *</label>
              <input
                type="text"
                value={coordinator}
                onChange={(e) => setCoordinator(e.target.value)}
                placeholder="Dr. Meenakshi Sundaram"
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Target Grade / Rank *</label>
              <input
                type="text"
                value={target}
                onChange={(e) => setTarget(e.target.value)}
                placeholder="NAAC A++ / Top 50"
                className={inputCls}
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg cursor-pointer">Save Cycle</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 3. NAAC ACCREDITATION
 * ========================================================================== */
export const NAACAccreditationView: React.FC = () => {
  const { naacItems, updateNAACStatus, showToast } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);

  const weightedCGPA = useMemo(() => {
    const w = naacItems.reduce((s, c) => s + c.weight, 0);
    const score = naacItems.reduce((s, c) => s + c.estimatedGPA * c.weight, 0);
    return (score / w).toFixed(2);
  }, [naacItems]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="NAAC Accreditation"
        subtitle="Cycle 3 Revised Accreditation Framework (RAF) criteria tracking, estimated GPA projection, and coordinator sign-offs."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                naacItems.map((c) => ({
                  Criterion: c.number,
                  Title: c.title,
                  Weight: c.weight,
                  Completion: `${c.completion}%`,
                  EstimatedGPA: c.estimatedGPA,
                  VerifiedMetrics: `${c.verifiedMetrics}/${c.totalMetrics}`,
                  Lead: c.lead,
                  Status: c.status,
                })),
                'SPSU_NAAC_Cycle3.csv'
              );
              showToast('NAAC criteria report exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Projected NAAC CGPA', value: weightedCGPA, meta: 'A+ Band (3.51 – 3.75)', accent: true },
          { label: 'Average Criteria Progress', value: `${(naacItems.reduce((s, c) => s + c.completion, 0) / naacItems.length).toFixed(1)}%`, meta: 'Across 1,000 total weight' },
          { label: 'Verified Key Metrics', value: `${naacItems.reduce((s, c) => s + c.verifiedMetrics, 0)} / ${naacItems.reduce((s, c) => s + c.totalMetrics, 0)}`, meta: 'QnM & QlM combined' },
          { label: 'Peer Team Visit Window', value: 'Feb 2027', meta: 'IIQA approved' },
        ]}
      />

      <div className={`${cardCls} p-6`}>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
          NAAC Criteria I–VII Completion vs Estimated GPA
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Normalized percentage alongside 4.0-scale GPA (×25)</p>
        <div className="h-[240px]">
          <Bar
            data={{
              labels: naacItems.map((c) => c.number),
              datasets: [
                {
                  label: 'Completion (%)',
                  data: naacItems.map((c) => c.completion),
                  backgroundColor: palette.primary,
                  borderRadius: 6,
                  barThickness: 28,
                },
                {
                  label: 'Est. GPA (×25)',
                  data: naacItems.map((c) => Number((c.estimatedGPA * 25).toFixed(1))),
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
                y: { ...chartOpts.scales.y, min: 55, max: 100 },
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
                <th className="py-3 px-4">Lead Coordinator</th>
                <th className="py-3 px-3 text-right">Weight</th>
                <th className="py-3 px-3 text-right">Metrics</th>
                <th className="py-3 px-3 text-right">Est. GPA</th>
                <th className="py-3 px-4 w-36">Completion</th>
                <th className="py-3 px-5">Workflow Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {naacItems.map((c) => (
                <tr key={c.id} className={trHoverCls}>
                  <td className="py-3.5 px-5">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">{c.number}</span>
                      {c.title}
                    </p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{c.lead}</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400">{c.weight}</td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">
                    {c.verifiedMetrics}/{c.totalMetrics}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                    {c.estimatedGPA.toFixed(2)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={c.completion} tone={c.completion >= 88 ? 'emerald' : 'blue'} />
                      <span className="font-mono text-[11px] tabular-nums w-8 text-right text-slate-700 dark:text-slate-300">{c.completion}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-5">
                    <select
                      aria-label={`Update ${c.number} status`}
                      value={c.status}
                      onChange={(e) => updateNAACStatus(c.id, e.target.value as AccStatus)}
                      className={`${inlineSelectCls} ${getStatusColorClass(c.status)}`}
                    >
                      <option value="Approved">Approved</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Pending Review">Pending Review</option>
                      <option value="Action Required">Action Required</option>
                    </select>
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
 * 4. NBA ACCREDITATION
 * ========================================================================== */
export const NBAAccreditationView: React.FC = () => {
  const { nbaItems, showToast } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);
  const [selectedId, setSelectedId] = useState(nbaItems[0].id);
  const selected = nbaItems.find((p) => p.id === selectedId) ?? nbaItems[0];

  const maxes = [60, 100, 175, 150, 200, 80, 75, 50, 50];

  return (
    <div className="space-y-6">
      <PageHeader
        title="NBA Accreditation"
        subtitle="Washington Accord Tier-I program accreditation scorecard, 1,000-point SAR scoring, and 9-criteria radar diagnostics."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                nbaItems.map((p) => ({
                  Program: p.program,
                  Tier: p.tier,
                  ScoreOutOf1000: p.scoreOutOf1000,
                  SARProgress: `${p.sarProgress}%`,
                  COPOAttainment: `${p.coPoScore}%`,
                  Validity: p.validity,
                  Status: p.status,
                })),
                'SPSU_NBA_Programs.csv'
              );
              showToast('NBA program matrix exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Tier-I Programs Tracked', value: nbaItems.length, meta: 'Engineering UG cohort' },
          { label: 'Mean NBA SAR Score', value: `${Math.round(nbaItems.reduce((s, p) => s + p.scoreOutOf1000, 0) / nbaItems.length)} / 1000`, meta: 'Full 6-yr threshold: 750', accent: true },
          { label: 'Accredited Programs', value: nbaItems.filter((p) => p.status === 'Approved').length, meta: 'Valid through 2028–2029' },
          { label: 'Mean CO-PO Attainment', value: `${(nbaItems.reduce((s, p) => s + p.coPoScore, 0) / nbaItems.length).toFixed(1)}%`, meta: 'Direct + Indirect OBE' },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className={`xl:col-span-7 ${cardCls} overflow-hidden`}>
          <div className="px-6 py-4 border-b border-slate-100 dark:border-slate-800">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">Program-wise NBA Status</h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Click any program to inspect its 9-Criteria SAR profile</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className={thRowCls}>
                  <th className="py-3 px-5">Program</th>
                  <th className="py-3 px-3 text-right">Score</th>
                  <th className="py-3 px-3 text-right">SAR %</th>
                  <th className="py-3 px-3">Validity</th>
                  <th className="py-3 px-5">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                {nbaItems.map((p) => (
                  <tr
                    key={p.id}
                    onClick={() => setSelectedId(p.id)}
                    className={`cursor-pointer transition-colors ${
                      selectedId === p.id
                        ? 'bg-blue-50/60 dark:bg-blue-950/50'
                        : trHoverCls
                    }`}
                  >
                    <td className="py-3.5 px-5">
                      <p className="font-semibold text-slate-900 dark:text-slate-100">{p.program}</p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{p.tier} · CO-PO {p.coPoScore}%</p>
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono font-bold text-slate-900 dark:text-white tabular-nums">
                      {p.scoreOutOf1000}
                    </td>
                    <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{p.sarProgress}%</td>
                    <td className="py-3.5 px-3 font-mono text-slate-600 dark:text-slate-400">{p.validity}</td>
                    <td className={`py-3.5 px-5 ${getStatusColorClass(p.status)}`}>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className={`xl:col-span-5 ${cardCls} p-6`}>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            9-Criteria SAR Profile — {selected.code}
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">
            {selected.program} ({selected.scoreOutOf1000}/1000 points)
          </p>
          <div className="h-[290px]">
            <Radar
              data={{
                labels: ['C1 Vision', 'C2 Curriculum', 'C3 CO-PO', 'C4 Students', 'C5 Faculty', 'C6 Labs', 'C7 CQI', 'C8 First Yr', 'C9 Gov.'],
                datasets: [
                  {
                    label: `${selected.code} Achieved (%)`,
                    data: selected.criteriaBreakdown.map((v, i) => Math.round((v / maxes[i]) * 100)),
                    borderColor: palette.primary,
                    backgroundColor: palette.radarFill,
                    pointBackgroundColor: palette.primary,
                  },
                ],
              }}
              options={{
                responsive: true,
                maintainAspectRatio: false,
                scales: {
                  r: {
                    min: 40,
                    max: 100,
                    ticks: {
                      stepSize: 20,
                      backdropColor: 'transparent',
                      color: palette.tickText,
                      font: { size: 10 },
                    },
                    grid: { color: palette.radarGrid },
                    angleLines: { color: palette.radarAngleLines },
                    pointLabels: { color: palette.radarPointLabels, font: { size: 10 } },
                  },
                },
                plugins: {
                  tooltip: chartOpts.plugins.tooltip,
                  legend: {
                    position: 'bottom',
                    labels: { color: palette.legendText },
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
 * 5. NIRF RANKING
 * ========================================================================== */
export const NIRFRankingView: React.FC = () => {
  const { nirfParams, showToast } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);

  const compositeScore = useMemo(
    () =>
      nirfParams
        .reduce((s, p) => s + (p.score * p.weight) / 100, 0)
        .toFixed(2),
    [nirfParams]
  );

  const prevComposite = useMemo(
    () =>
      nirfParams
        .reduce((s, p) => s + (p.previousScore * p.weight) / 100, 0)
        .toFixed(2),
    [nirfParams]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="NIRF Ranking Analytics"
        subtitle="Monitor India Rankings 2027 weighted scores across TLR (30%), RP (30%), GO (20%), OI (10%), and PR (10%)."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                nirfParams.map((p) => ({
                  Parameter: `${p.code} - ${p.name}`,
                  Weight: `${p.weight}%`,
                  CurrentScore: p.score,
                  PreviousScore: p.previousScore,
                  Target: p.targetScore,
                  LeadUnit: p.leadUnit,
                })),
                'SPSU_NIRF_2027_Scores.csv'
              );
              showToast('NIRF parameter sheet exported');
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: 'Projected NIRF Composite', value: compositeScore, meta: `Up from ${prevComposite} last year`, accent: true },
          { label: 'Target Ranking Band', value: 'Top 75', meta: 'University & Engineering' },
          { label: 'Strongest Parameter', value: 'GO (79.2)', meta: 'Graduation Outcomes' },
          { label: 'DCS Portal Freeze', value: 'Dec 24, 2026', meta: 'Audited sheet uploaded' },
        ]}
      />

      <div className={`${cardCls} p-6`}>
        <h2 className="text-base font-semibold text-slate-900 dark:text-white mb-1">
          NIRF 5-Parameter Performance: Current vs Previous vs Target
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Normalized parameter scores (out of 100)</p>
        <div className="h-[250px]">
          <Bar
            data={{
              labels: nirfParams.map((p) => `${p.code} (${p.weight}%)`),
              datasets: [
                {
                  label: '2027 Projected',
                  data: nirfParams.map((p) => p.score),
                  backgroundColor: palette.primary,
                  borderRadius: 6,
                },
                {
                  label: '2026 Actual',
                  data: nirfParams.map((p) => p.previousScore),
                  backgroundColor: palette.barSecondary,
                  borderRadius: 6,
                },
                {
                  label: 'Top-75 Target',
                  data: nirfParams.map((p) => p.targetScore),
                  backgroundColor: palette.barNeutral,
                  borderRadius: 6,
                },
              ],
            }}
            options={{
              ...chartOpts,
              scales: {
                ...chartOpts.scales,
                y: { ...chartOpts.scales.y, min: 30, max: 100 },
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
                <th className="py-3 px-5">Parameter</th>
                <th className="py-3 px-3 text-right">Weight</th>
                <th className="py-3 px-3 text-right">Prev</th>
                <th className="py-3 px-3 text-right">Projected</th>
                <th className="py-3 px-3 text-right">Target</th>
                <th className="py-3 px-4">Lead Unit</th>
                <th className="py-3 px-5">Key Driver Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {nirfParams.map((p) => (
                <tr key={p.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 font-semibold text-slate-900 dark:text-slate-100">
                    <span className="font-mono text-blue-600 dark:text-blue-400 mr-2">{p.code}</span>
                    {p.name}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono tabular-nums text-slate-700 dark:text-slate-300">{p.weight}%</td>
                  <td className="py-3.5 px-3 text-right font-mono text-slate-500 dark:text-slate-400 tabular-nums">{p.previousScore.toFixed(1)}</td>
                  <td className="py-3.5 px-3 text-right font-mono font-bold text-blue-700 dark:text-blue-400 tabular-nums">{p.score.toFixed(1)}</td>
                  <td className="py-3.5 px-3 text-right font-mono text-emerald-700 dark:text-emerald-400 tabular-nums">{p.targetScore.toFixed(1)}</td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{p.leadUnit}</td>
                  <td className="py-3.5 px-5 text-slate-600 dark:text-slate-400">{p.remarks}</td>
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
 * 6. ACCREDITATION CRITERIA
 * ========================================================================== */
export const AccreditationCriteriaView: React.FC = () => {
  const { criteriaRubric, updateCriterionStatus, showToast } = useAccreditation();
  const [search, setSearch] = useState('');
  const [fwFilter, setFwFilter] = useState<'All' | 'NAAC' | 'NBA' | 'NIRF'>('All');
  const [sortAsc, setSortAsc] = useState(false);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = criteriaRubric.filter((c) => {
      const mF = fwFilter === 'All' || c.framework === fwFilter;
      const mQ =
        !q ||
        c.title.toLowerCase().includes(q) ||
        c.criterionCode.toLowerCase().includes(q) ||
        c.owner.toLowerCase().includes(q);
      return mF && mQ;
    });
    return [...list].sort((a, b) => {
      const pctA = a.achievedScore / a.maxScore;
      const pctB = b.achievedScore / b.maxScore;
      return sortAsc ? pctA - pctB : pctB - pctA;
    });
  }, [criteriaRubric, search, fwFilter, sortAsc]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Unified Accreditation Criteria Rubric"
        subtitle="Cross-map NAAC, NBA, and NIRF evaluation metrics, weightages, evidence completeness, and verification status."
        actions={
          <ExportButton
            onClick={() => {
              exportToCSV(
                criteriaRubric.map((c) => ({
                  Framework: c.framework,
                  Code: c.criterionCode,
                  Title: c.title,
                  Type: c.metricType,
                  Score: `${c.achievedScore}/${c.maxScore}`,
                  Evidence: `${c.evidenceUploaded}/${c.evidenceRequired}`,
                  Status: c.status,
                })),
                'SPSU_Accreditation_Criteria_Rubric.csv'
              );
              showToast('Criteria rubric exported');
            }}
          />
        }
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search criterion code, title, or owner..."
              className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 dark:bg-[#0D1526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700/90 rounded-lg focus:bg-white dark:focus:bg-[#0F192D] focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none"
            />
          </div>
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg">
            {(['All', 'NAAC', 'NBA', 'NIRF'] as const).map((fw) => (
              <button
                key={fw}
                type="button"
                onClick={() => setFwFilter(fw)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  fwFilter === fw
                    ? 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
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
                <th className="py-3 px-5">Framework & Metric</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => setSortAsc((s) => !s)}
                    className="inline-flex items-center gap-1 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Score / Max</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-3 px-4 text-right">Evidence</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filtered.map((c) => (
                <tr key={c.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 max-w-md">
                    <p className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                      {c.framework} · {c.criterionCode}
                    </p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{c.title}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-600 dark:text-slate-400">{c.metricType}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                    {c.achievedScore} / {c.maxScore}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono text-slate-600 dark:text-slate-400 tabular-nums">
                    {c.evidenceUploaded}/{c.evidenceRequired}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{c.owner}</td>
                  <td className="py-3.5 px-5">
                    <select
                      aria-label={`Status for ${c.criterionCode}`}
                      value={c.status}
                      onChange={(e) => updateCriterionStatus(c.id, e.target.value as AccStatus)}
                      className={`${inlineSelectCls} ${getStatusColorClass(c.status)}`}
                    >
                      <option value="Verified">Verified</option>
                      <option value="Approved">Approved</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Pending Review">Pending Review</option>
                      <option value="Action Required">Action Required</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <EmptyState
              title="No criteria match your filter"
              description="Reset the framework tab or search text to see all rubric items."
              actionLabel="Reset Filters"
              onAction={() => {
                setSearch('');
                setFwFilter('All');
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 7, 8, 9. SSR MANAGEMENT / SAR MANAGEMENT / AQAR REPORTS
 * ========================================================================== */
export const ReportSubmissionsView: React.FC<{
  reportType: 'SSR' | 'SAR' | 'AQAR';
}> = ({ reportType }) => {
  const { reportDrafts, updateReportDVV, showToast } = useAccreditation();
  const [editing, setEditing] = useState<ReportDraftItem | null>(null);
  const [dvvState, setDvvState] = useState<ReportDraftItem['dvvState']>('Verified');
  const [notes, setNotes] = useState('');

  const items = useMemo(
    () => reportDrafts.filter((r) => r.type === reportType),
    [reportDrafts, reportType]
  );

  const meta = {
    SSR: {
      title: 'SSR Management (NAAC Self Study Report)',
      subtitle: 'Compile IIQA, Extended Profile, QnM/QlM narratives, and track NAAC Data Validation & Verification (DVV) closures.',
    },
    SAR: {
      title: 'SAR Management (NBA Self Assessment Report)',
      subtitle: 'Track Tier-I engineering program SAR compilation, Part A/B readiness, and pre-visit documentation freezes.',
    },
    AQAR: {
      title: 'AQAR Reports Management',
      subtitle: 'Prepare, review, and publish Annual Quality Assurance Report (AQAR) Part A and Part B bundles.',
    },
  }[reportType];

  const openModal = (item: ReportDraftItem) => {
    setEditing(item);
    setDvvState(item.dvvState);
    setNotes(item.notes);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    updateReportDVV(editing.id, dvvState, notes);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={meta.title}
        subtitle={meta.subtitle}
        actions={
          <ExportButton
            label={`Export ${reportType} Status CSV`}
            onClick={() => {
              exportToCSV(
                items.map((r) => ({
                  Section: r.sectionCode,
                  Title: r.title,
                  Scope: r.programOrScope,
                  Owner: r.owner,
                  Completion: `${r.completion}%`,
                  DueDate: r.dueDate,
                  State: r.dvvState,
                })),
                `SPSU_${reportType}_Management.csv`
              );
              showToast(`${reportType} status exported`);
            }}
          />
        }
      />

      <StatStrip
        items={[
          { label: `${reportType} Sections Tracked`, value: items.length, meta: 'Active statutory modules' },
          { label: 'Mean Readiness', value: `${(items.reduce((s, r) => s + r.completion, 0) / Math.max(1, items.length)).toFixed(1)}%`, meta: 'Verified content coverage', accent: true },
          { label: 'Verified / Submitted', value: items.filter((r) => r.dvvState === 'Verified' || r.dvvState === 'Submitted').length, meta: 'Portal ready' },
          { label: 'Open Clarifications / Drafts', value: items.filter((r) => r.dvvState === 'Clarification Open' || r.dvvState === 'Drafting').length, meta: 'Requires coordinator update' },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Section & Notes</th>
                <th className="py-3 px-4">Program / Scope</th>
                <th className="py-3 px-4">Owner</th>
                <th className="py-3 px-4">Due Date</th>
                <th className="py-3 px-4 w-36">Progress</th>
                <th className="py-3 px-4">DVV / Filing State</th>
                <th className="py-3 px-5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {items.map((r) => (
                <tr key={r.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 max-w-md">
                    <p className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">{r.sectionCode}</p>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{r.title}</p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">{r.notes}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{r.programOrScope}</td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">{r.owner}</td>
                  <td className="py-3.5 px-4 font-mono text-slate-600 dark:text-slate-400 tabular-nums">{r.dueDate}</td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      <ProgressBar value={r.completion} tone={r.completion >= 95 ? 'emerald' : 'blue'} />
                      <span className="font-mono text-[11px] tabular-nums w-8 text-right text-slate-700 dark:text-slate-300">{r.completion}%</span>
                    </div>
                  </td>
                  <td
                    className={`py-3.5 px-4 font-medium ${
                      r.dvvState === 'Verified'
                        ? 'text-emerald-700 dark:text-emerald-400'
                        : r.dvvState === 'Clarification Open'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-blue-700 dark:text-blue-400'
                    }`}
                  >
                    {r.dvvState}
                  </td>
                  <td className="py-3.5 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => openModal(r)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 rounded-md cursor-pointer transition-colors"
                    >
                      <Edit3 className="w-3 h-3" />
                      <span>Update</span>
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
        title={`Update ${editing?.sectionCode ?? ''}`}
        subtitle={editing?.title}
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Submission / DVV State</label>
            <select
              value={dvvState}
              onChange={(e) => setDvvState(e.target.value as ReportDraftItem['dvvState'])}
              className={inputCls}
            >
              <option value="Verified">Verified</option>
              <option value="Submitted">Submitted</option>
              <option value="Clarification Open">Clarification Open</option>
              <option value="Drafting">Drafting</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Reviewer / DVV Remarks</label>
            <textarea
              rows={3}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className={inputCls}
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setEditing(null)} className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg cursor-pointer">Save Changes</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

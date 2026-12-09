import React, { useMemo, useState } from 'react';
import { Bar, Line } from 'react-chartjs-2';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileText,
  Moon,
  Plus,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import '../../iqac/utils/chartSetup';
import { getCartesianOptions, getChartPalette } from '../../iqac/utils/chartSetup';
import { exportToCSV, exportToJSON, getStatusColorClass } from '../../iqac/utils/exportUtils';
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
import type {
  AccreditationSettingsState,
  GapAnalysisItem,
  PeerVisitChecklistItem,
} from '../types';

const cardCls =
  'bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 rounded-xl transition-colors';
const thRowCls =
  'bg-slate-50/70 dark:bg-[#0D1526] border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400';
const trHoverCls = 'hover:bg-slate-50/70 dark:hover:bg-slate-800/40';
const inputCls =
  'w-full px-3 py-2 text-sm bg-white dark:bg-[#0D1526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700/90 rounded-lg focus:border-blue-500 dark:focus:border-blue-400 focus:outline-none';
const segGroupCls =
  'inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg';
const segActiveCls = 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm';
const segInactiveCls = 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100';

/* ============================================================================
 * 21. ACCREDITATION GAP ANALYSIS
 * ========================================================================== */
export const GapAnalysisView: React.FC<{ onLogGap: () => void }> = ({ onLogGap }) => {
  const { gaps, updateGapStatus, showToast } = useAccreditation();
  const [fwFilter, setFwFilter] = useState<'All' | 'NAAC' | 'NBA' | 'NIRF'>('All');
  const [sevFilter, setSevFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  const filtered = useMemo(
    () =>
      gaps.filter(
        (g) =>
          (fwFilter === 'All' || g.framework === fwFilter) &&
          (sevFilter === 'All' || g.severity === sevFilter)
      ),
    [gaps, fwFilter, sevFilter]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation Gap Analysis"
        subtitle="Identify metric shortfalls, quantify NAAC/NBA/NIRF score impact, and drive timely gap closure."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  gaps.map((g) => ({
                    ID: g.id,
                    Framework: g.framework,
                    Criterion: g.criterion,
                    Department: g.department,
                    Severity: g.severity,
                    Impact: g.scoreImpact,
                    Owner: g.owner,
                    TargetDate: g.targetDate,
                    Status: g.status,
                  })),
                  'SPSU_Accreditation_Gap_Analysis.csv'
                );
                showToast('Gap analysis exported');
              }}
            />
            <PrimaryButton onClick={onLogGap}>
              <Plus className="w-3.5 h-3.5" />
              <span>Log Gap</span>
            </PrimaryButton>
          </>
        }
      />

      <StatStrip
        items={[
          { label: 'Total Gaps Tracked', value: gaps.length, meta: 'Across NAAC, NBA & NIRF' },
          { label: 'High Severity Gaps', value: gaps.filter((g) => g.severity === 'High' && g.status !== 'Resolved').length, meta: 'Immediate executive focus', accent: true },
          { label: 'Under Mitigation', value: gaps.filter((g) => g.status === 'Mitigating').length, meta: 'Action plans linked' },
          { label: 'Resolved Gaps', value: gaps.filter((g) => g.status === 'Resolved').length, meta: 'Evidence verified' },
        ]}
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
          <div className={segGroupCls}>
            {(['All', 'NAAC', 'NBA', 'NIRF'] as const).map((fw) => (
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
          <div className={segGroupCls}>
            {(['All', 'High', 'Medium', 'Low'] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSevFilter(s)}
                className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  sevFilter === s ? segActiveCls : segInactiveCls
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={thRowCls}>
                <th className="py-3 px-5">Gap & Criterion</th>
                <th className="py-3 px-4">Department & Owner</th>
                <th className="py-3 px-3">Severity</th>
                <th className="py-3 px-3 text-right">Impact</th>
                <th className="py-3 px-3">Target</th>
                <th className="py-3 px-5">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filtered.map((g) => (
                <tr key={g.id} className={trHoverCls}>
                  <td className="py-3.5 px-5 max-w-md">
                    <p className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                      {g.id} · {g.framework} · {g.criterion}
                    </p>
                    <p className="font-medium text-slate-900 dark:text-slate-100 mt-0.5">{g.gapDescription}</p>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 dark:text-slate-300">
                    {g.department}
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{g.owner}</p>
                  </td>
                  <td
                    className={`py-3.5 px-3 font-semibold ${
                      g.severity === 'High'
                        ? 'text-rose-700 dark:text-rose-400'
                        : g.severity === 'Medium'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {g.severity}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-semibold text-blue-700 dark:text-blue-400 tabular-nums">
                    {g.scoreImpact}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-600 dark:text-slate-400 tabular-nums">{g.targetDate}</td>
                  <td className="py-3.5 px-5">
                    <select
                      aria-label={`Status for ${g.id}`}
                      value={g.status}
                      onChange={(e) =>
                        updateGapStatus(g.id, e.target.value as GapAnalysisItem['status'])
                      }
                      className="text-xs border border-slate-200 dark:border-slate-700 rounded-md px-2 py-1 bg-white dark:bg-[#0D1526] text-slate-800 dark:text-slate-100 cursor-pointer"
                    >
                      <option value="Open">Open</option>
                      <option value="Mitigating">Mitigating</option>
                      <option value="Resolved">Resolved</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filtered.length === 0 && (
            <EmptyState
              title="No gaps match the current filters"
              description="Adjust framework or severity filters to inspect all identified gaps."
              actionLabel="Reset Filters"
              onAction={() => {
                setFwFilter('All');
                setSevFilter('All');
              }}
            />
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 22. ACTION PLAN MANAGEMENT
 * ========================================================================== */
export const ActionPlanView: React.FC<{ onCreatePlan: () => void }> = ({ onCreatePlan }) => {
  const { actionPlans, updateActionPlanProgress, showToast } = useAccreditation();
  const [fwFilter, setFwFilter] = useState('All');

  const filtered = useMemo(
    () =>
      fwFilter === 'All'
        ? actionPlans
        : actionPlans.filter((p) => p.framework === fwFilter),
    [actionPlans, fwFilter]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Action Plan Management"
        subtitle="Track corrective milestones tied directly to NAAC, NBA, and NIRF gap closures."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  actionPlans.map((p) => ({
                    ID: p.id,
                    GapRef: p.gapRef,
                    Title: p.title,
                    Framework: p.framework,
                    Department: p.department,
                    Owner: p.owner,
                    DueDate: p.dueDate,
                    Progress: `${p.progress}%`,
                    Status: p.status,
                  })),
                  'SPSU_Accreditation_Action_Plans.csv'
                );
                showToast('Action plans exported');
              }}
            />
            <PrimaryButton onClick={onCreatePlan}>
              <Plus className="w-3.5 h-3.5" />
              <span>Create Action Plan</span>
            </PrimaryButton>
          </>
        }
      />

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-lg">
        {['All', 'NAAC', 'NBA', 'NIRF', 'Compliance'].map((fw) => (
          <button
            key={fw}
            type="button"
            onClick={() => setFwFilter(fw)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              fwFilter === fw
                ? 'bg-blue-600 dark:bg-blue-500 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {fw}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((plan) => (
          <div
            key={plan.id}
            className={`${cardCls} p-6 flex flex-col justify-between gap-4`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                  {plan.id} · {plan.framework} · Ref {plan.gapRef}
                </span>
                <span className={getStatusColorClass(plan.status)}>{plan.status}</span>
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-white mt-2">{plan.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5">
                {plan.department} · Owner: {plan.owner} · Due {plan.dueDate}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Execution Progress</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                  {plan.progress}%
                </span>
              </div>
              <ProgressBar
                value={plan.progress}
                tone={plan.progress >= 95 ? 'emerald' : 'blue'}
                height="md"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-slate-400 dark:text-slate-500">Set completion milestone</span>
                <div className="flex items-center gap-1.5">
                  {[25, 50, 75, 100].map((v) => (
                    <button
                      key={v}
                      type="button"
                      onClick={() => updateActionPlanProgress(plan.id, v)}
                      className={`px-2 py-0.5 text-[11px] font-mono rounded border cursor-pointer transition-colors ${
                        plan.progress === v
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/70 text-blue-700 dark:text-blue-300 font-semibold'
                          : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      {v}%
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 23. PEER TEAM VISIT PREPARATION
 * ========================================================================== */
export const PeerTeamVisitView: React.FC = () => {
  const { peerChecklist, togglePeerChecklist, addPeerChecklistTask } = useAccreditation();
  const [modalOpen, setModalOpen] = useState(false);
  const [category, setCategory] = useState<PeerVisitChecklistItem['category']>('Documentation Room');
  const [task, setTask] = useState('');
  const [owner, setOwner] = useState('');
  const [dueDate, setDueDate] = useState('2027-01-12');
  const [err, setErr] = useState('');

  const completedCount = peerChecklist.filter((p) => p.completed).length;
  const readinessPct = Math.round((completedCount / Math.max(1, peerChecklist.length)) * 100);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (task.trim().length < 6) {
      setErr('Please enter a descriptive preparation task (minimum 6 characters).');
      return;
    }
    addPeerChecklistTask({
      category,
      task: task.trim(),
      owner: owner.trim() || 'Accreditation Office',
      dueDate,
      completed: false,
    });
    setTask('');
    setOwner('');
    setErr('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Peer Team Visit Preparation"
        subtitle="Coordinate NAAC & NBA on-site inspection logistics, War Room evidence binders, HOD dry runs, and stakeholder interactions."
        actions={
          <PrimaryButton onClick={() => setModalOpen(true)}>
            <Plus className="w-3.5 h-3.5" />
            <span>Add Prep Task</span>
          </PrimaryButton>
        }
      />

      <StatStrip
        items={[
          { label: 'Visit Readiness Score', value: `${readinessPct}%`, meta: `${completedCount} of ${peerChecklist.length} tasks completed`, accent: true },
          { label: 'NAAC Peer Visit Window', value: 'Feb 18–20, 2027', meta: '3-day on-site schedule' },
          { label: 'Mock Dry Run Date', value: 'Dec 28, 2026', meta: 'External advisor review' },
          { label: 'Confirmed Stakeholders', value: '65+', meta: 'Alumni, recruiters & parents' },
        ]}
      />

      <div className={`${cardCls} p-6 space-y-5`}>
        <div className="space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-slate-900 dark:text-white">On-Site Readiness Checklist</span>
            <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
              {readinessPct}% Complete
            </span>
          </div>
          <ProgressBar value={readinessPct} tone={readinessPct >= 80 ? 'emerald' : 'blue'} height="md" />
        </div>

        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {peerChecklist.map((item) => (
            <label
              key={item.id}
              className="py-3.5 flex items-start justify-between gap-4 cursor-pointer hover:bg-slate-50/60 dark:hover:bg-slate-800/40 px-2 rounded-lg transition-colors"
            >
              <div className="flex items-start gap-3 min-w-0">
                <input
                  type="checkbox"
                  checked={item.completed}
                  onChange={() => togglePeerChecklist(item.id)}
                  className="mt-0.5 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0 accent-blue-600"
                />
                <div className="min-w-0">
                  <p className="text-[11px] font-mono text-blue-600 dark:text-blue-400 font-medium">
                    {item.category} · Due {item.dueDate}
                  </p>
                  <p
                    className={`text-xs font-semibold mt-0.5 ${
                      item.completed
                        ? 'line-through text-slate-400 dark:text-slate-500'
                        : 'text-slate-900 dark:text-slate-100'
                    }`}
                  >
                    {item.task}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">Owner: {item.owner}</p>
                </div>
              </div>
              <span
                className={`text-xs font-medium shrink-0 ${
                  item.completed
                    ? 'text-emerald-700 dark:text-emerald-400'
                    : 'text-amber-700 dark:text-amber-400'
                }`}
              >
                {item.completed ? 'Ready' : 'Pending'}
              </span>
            </label>
          ))}
        </div>
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Peer Visit Preparation Task">
        <form onSubmit={handleAdd} className="space-y-4">
          {err && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 rounded-lg px-3 py-2">
              {err}
            </p>
          )}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PeerVisitChecklistItem['category'])}
                className={inputCls}
              >
                <option value="Documentation Room">Documentation Room</option>
                <option value="Department Presentation">Department Presentation</option>
                <option value="Campus & Labs">Campus & Labs</option>
                <option value="Stakeholder Interactions">Stakeholder Interactions</option>
                <option value="Logistics & Protocol">Logistics & Protocol</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Due Date</label>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} className={inputCls} />
            </div>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Preparation Task *</label>
            <input type="text" value={task} onChange={(e) => setTask(e.target.value)} placeholder="e.g., Audit hostel & cafeteria student interaction rooms" className={inputCls} />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Owner</label>
            <input type="text" value={owner} onChange={(e) => setOwner(e.target.value)} placeholder="Dean Student Affairs" className={inputCls} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer">Cancel</button>
            <button type="submit" className="px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg cursor-pointer">Add Task</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

/* ============================================================================
 * 24. ACCREDITATION TIMELINE
 * ========================================================================== */
export const AccreditationTimelineView: React.FC<{ onAddMilestone: () => void }> = ({
  onAddMilestone,
}) => {
  const { timeline, showToast } = useAccreditation();
  const [fwFilter, setFwFilter] = useState('All');

  const filtered = useMemo(
    () =>
      fwFilter === 'All' ? timeline : timeline.filter((t) => t.framework === fwFilter),
    [timeline, fwFilter]
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation Master Timeline"
        subtitle="Unified institutional calendar tracking IIQA, SSR DVV freezes, NIRF DCS submissions, AQAR deadlines, and Peer Team visits."
        actions={
          <>
            <ExportButton
              onClick={() => {
                exportToCSV(
                  timeline.map((t) => ({
                    Framework: t.framework,
                    Milestone: t.title,
                    Date: t.date,
                    DaysLeft: t.daysLeft,
                    Owner: t.owner,
                    Phase: t.phase,
                    Deliverable: t.deliverable,
                  })),
                  'SPSU_Accreditation_Timeline.csv'
                );
                showToast('Accreditation timeline exported');
              }}
            />
            <PrimaryButton onClick={onAddMilestone}>
              <Plus className="w-3.5 h-3.5" />
              <span>Add Milestone</span>
            </PrimaryButton>
          </>
        }
      />

      <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800 rounded-lg">
        {['All', 'NAAC', 'NBA', 'NIRF', 'AQAR'].map((fw) => (
          <button
            key={fw}
            type="button"
            onClick={() => setFwFilter(fw)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              fwFilter === fw
                ? 'bg-blue-600 dark:bg-blue-500 text-white'
                : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {fw}
          </button>
        ))}
      </div>

      <div className={`${cardCls} divide-y divide-slate-100 dark:divide-slate-800/80`}>
        {filtered.map((m) => (
          <div
            key={m.id}
            className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/60 dark:hover:bg-slate-800/40 transition-colors"
          >
            <div className="min-w-0">
              <p className="text-xs font-mono font-semibold text-blue-600 dark:text-blue-400">
                {m.framework} · {m.date} · {m.phase}
              </p>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{m.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Deliverable: {m.deliverable} · Owner: {m.owner}
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              {m.phase === 'Completed' ? (
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-400">Completed</span>
              ) : (
                <>
                  <p
                    className={`text-lg font-mono font-bold tabular-nums ${
                      m.daysLeft <= 15
                        ? 'text-rose-700 dark:text-rose-400'
                        : 'text-slate-900 dark:text-white'
                    }`}
                  >
                    {m.daysLeft} days
                  </p>
                  <p className="text-[11px] text-slate-400 dark:text-slate-500">remaining</p>
                </>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 25. REPORTS & ANALYTICS
 * ========================================================================== */
export const AccReportsAnalyticsView: React.FC = () => {
  const {
    cycle,
    naacItems,
    nbaItems,
    nirfParams,
    deptAccreditation,
    gaps,
    complianceItems,
    showToast,
  } = useAccreditation();
  const { isDark } = useTheme();
  const palette = useMemo(() => getChartPalette(isDark), [isDark]);
  const chartOpts = useMemo(() => getCartesianOptions(isDark), [isDark]);

  const bundles = [
    {
      title: 'NAAC Cycle 3 Executive Readiness Pack',
      desc: 'All 7 criteria completion, estimated GPA projections, and verified metric ratios.',
      onCSV: () => {
        exportToCSV(
          naacItems.map((c) => ({
            Criterion: c.number,
            Title: c.title,
            Completion: `${c.completion}%`,
            GPA: c.estimatedGPA,
            Status: c.status,
          })),
          `SPSU_NAAC_Pack_${cycle}.csv`
        );
        showToast('NAAC Pack CSV downloaded');
      },
      onJSON: () => {
        exportToJSON(naacItems, `SPSU_NAAC_Pack_${cycle}.json`);
        showToast('NAAC Pack JSON downloaded');
      },
    },
    {
      title: 'NBA Tier-I & NIRF 2027 Comparative Dossier',
      desc: 'Program SAR scores (out of 1000) and NIRF 5-parameter weighted benchmarks.',
      onCSV: () => {
        exportToCSV(
          nbaItems.map((p) => ({
            Program: p.program,
            Score: p.scoreOutOf1000,
            SAR: `${p.sarProgress}%`,
            COPO: `${p.coPoScore}%`,
            Status: p.status,
          })),
          `SPSU_NBA_Dossier_${cycle}.csv`
        );
        showToast('NBA Dossier CSV downloaded');
      },
      onJSON: () => {
        exportToJSON({ nbaItems, nirfParams }, `SPSU_NBA_NIRF_${cycle}.json`);
        showToast('NBA & NIRF JSON downloaded');
      },
    },
    {
      title: 'Department Accreditation & Gap Audit Pack',
      desc: 'All 10 department readiness matrices paired with severity-ranked remediation gaps.',
      onCSV: () => {
        exportToCSV(
          deptAccreditation.map((d) => ({
            Department: d.department,
            NAAC: `${d.naacReadiness}%`,
            NBA: `${d.nbaReadiness}%`,
            OpenGaps: d.openGaps,
            Compliance: `${d.complianceScore}%`,
          })),
          `SPSU_Dept_Audit_Pack_${cycle}.csv`
        );
        showToast('Department Audit Pack CSV downloaded');
      },
      onJSON: () => {
        exportToJSON({ deptAccreditation, gaps }, `SPSU_Dept_Gaps_${cycle}.json`);
        showToast('Department & Gaps JSON downloaded');
      },
    },
    {
      title: 'Statutory Compliance Certificate Register',
      desc: 'UGC, AICTE, NAAC, NBA, NIRF, and State Higher Ed regulatory alignment status.',
      onCSV: () => {
        exportToCSV(
          complianceItems.map((c) => ({
            Authority: c.authority,
            Requirement: c.requirement,
            DueDate: c.dueDate,
            CompliancePct: `${c.compliancePct}%`,
            Status: c.status,
          })),
          `SPSU_Compliance_Register_${cycle}.csv`
        );
        showToast('Compliance Register CSV downloaded');
      },
      onJSON: () => {
        exportToJSON(complianceItems, `SPSU_Compliance_Register_${cycle}.json`);
        showToast('Compliance JSON downloaded');
      },
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation Reports & Analytics"
        subtitle="Generate Governing Council and Peer Team analytical charts and downloadable statutory CSV/JSON bundles."
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className={`${cardCls} p-6`}>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            5-Year University Accreditation Growth
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">NAAC, NBA & NIRF readiness progression</p>
          <div className="h-[245px]">
            <Line
              data={{
                labels: ['2022', '2023', '2024', '2025', '2026'],
                datasets: [
                  {
                    label: 'NAAC Readiness %',
                    data: [70, 75, 80, 83.5, 86.4],
                    borderColor: palette.primary,
                    backgroundColor: palette.primarySoft,
                    fill: true,
                    tension: 0.35,
                  },
                  {
                    label: 'NBA Tier-I Mean %',
                    data: [66, 72, 77, 81, 84.2],
                    borderColor: palette.teal,
                    tension: 0.35,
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

        <div className={`${cardCls} p-6`}>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            NIRF Weighted Score Contribution
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 mb-4">Points contributed by TLR, RP, GO, OI & PR</p>
          <div className="h-[245px]">
            <Bar
              data={{
                labels: nirfParams.map((p) => p.code),
                datasets: [
                  {
                    label: 'Weighted Score Points',
                    data: nirfParams.map((p) => Number(((p.score * p.weight) / 100).toFixed(1))),
                    backgroundColor: palette.primary,
                    borderRadius: 6,
                    barThickness: 32,
                  },
                ],
              }}
              options={chartOpts}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {bundles.map((b) => (
          <div
            key={b.title}
            className={`${cardCls} p-6 flex flex-col justify-between gap-4`}
          >
            <div>
              <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
                <FileText className="w-4 h-4" />
                <span className="text-xs font-semibold">Accreditation Export Pack</span>
              </div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">{b.title}</h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{b.desc}</p>
            </div>
            <div className="flex items-center gap-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
              <button
                type="button"
                onClick={b.onCSV}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg cursor-pointer transition-colors"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download CSV</span>
              </button>
              <button
                type="button"
                onClick={b.onJSON}
                className="px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
              >
                Export JSON
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

/* ============================================================================
 * 26. NOTIFICATIONS
 * ========================================================================== */
export const AccNotificationsView: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, setActiveModule } =
    useAccreditation();
  const [filter, setFilter] = useState<'All' | 'Unread' | 'Deadline' | 'Gap' | 'Compliance'>('All');

  const filtered = useMemo(() => {
    if (filter === 'All') return notifications;
    if (filter === 'Unread') return notifications.filter((n) => !n.read);
    return notifications.filter((n) => n.category === filter);
  }, [notifications, filter]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation Notifications"
        subtitle="Track statutory portal deadlines, DVV clarifications, high-severity gaps, and Peer Team Visit schedules."
        actions={
          <button
            type="button"
            onClick={markAllNotificationsRead}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 rounded-lg cursor-pointer transition-colors"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Mark All Read</span>
          </button>
        }
      />

      <div className={`${cardCls} overflow-hidden`}>
        <div className="p-5 border-b border-slate-100 dark:border-slate-800">
          <div className={segGroupCls}>
            {(['All', 'Unread', 'Deadline', 'Gap', 'Compliance'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFilter(t)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  filter === t ? segActiveCls : segInactiveCls
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
          {filtered.map((n) => (
            <div
              key={n.id}
              className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                !n.read
                  ? 'bg-blue-50/35 dark:bg-blue-950/35'
                  : 'bg-white dark:bg-[#111B2E]'
              }`}
            >
              <div className="min-w-0">
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-blue-600 dark:text-blue-400">{n.category}</span> · {n.timestamp}
                  {!n.read && <span className="ml-2 text-blue-700 dark:text-blue-300 font-semibold">· Unread</span>}
                </p>
                <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">{n.title}</h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">{n.message}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {!n.read && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n.id)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg cursor-pointer transition-colors"
                  >
                    Mark Read
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    markNotificationRead(n.id);
                    setActiveModule(n.targetModule);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 rounded-lg cursor-pointer transition-colors"
                >
                  <span>Open Module</span>
                  <ExternalLink className="w-3 h-3" />
                </button>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <EmptyState
              title="No matching alerts"
              description="You have cleared all notifications in this category."
              actionLabel="View All"
              onAction={() => setFilter('All')}
            />
          )}
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 27. SETTINGS
 * ========================================================================== */
export const AccSettingsView: React.FC = () => {
  const { settings, updateSettings } = useAccreditation();
  const { theme, setTheme } = useTheme();
  const [form, setForm] = useState<AccreditationSettingsState>(settings);
  const [err, setErr] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.universityName.trim() || !form.accreditationEmail.includes('@')) {
      setErr('Please provide a valid university name and institutional email address.');
      return;
    }
    setErr('');
    updateSettings(form);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation ERP Settings"
        subtitle="Configure Kaaryan Labs SPSU University accreditation metadata, readiness thresholds, display appearance, and statutory governance controls."
      />

      {/* Display Theme Appearance Control */}
      <div className={`${cardCls} p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}>
        <div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Interface Appearance
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Choose between soft-blue Light Mode and deep-navy Dark Mode. Saved automatically for future visits.
          </p>
        </div>
        <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              theme === 'light'
                ? 'bg-white text-blue-700 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Sun className="w-3.5 h-3.5" />
            <span>Light Mode</span>
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer transition-colors ${
              theme === 'dark'
                ? 'bg-[#192844] text-blue-300 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Moon className="w-3.5 h-3.5" />
            <span>Dark Mode</span>
          </button>
        </div>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className={`xl:col-span-7 ${cardCls} p-6 space-y-5`}>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
            Institutional Configuration
          </h2>
          {err && (
            <p className="text-xs font-medium text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/70 rounded-lg px-3 py-2">
              {err}
            </p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">University Name</label>
              <input
                type="text"
                value={form.universityName}
                onChange={(e) => setForm({ ...form, universityName: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">ERP Campus Code</label>
              <input
                type="text"
                value={form.campusCode}
                onChange={(e) => setForm({ ...form, campusCode: e.target.value })}
                className={`${inputCls} font-mono`}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Accreditation Office Email</label>
              <input
                type="email"
                value={form.accreditationEmail}
                onChange={(e) => setForm({ ...form, accreditationEmail: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">NAAC Current Cycle</label>
              <input
                type="text"
                value={form.naacCurrentCycle}
                onChange={(e) => setForm({ ...form, naacCurrentCycle: e.target.value })}
                className={inputCls}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">NIRF Ranking Category</label>
              <input
                type="text"
                value={form.nirfCategory}
                onChange={(e) => setForm({ ...form, nirfCategory: e.target.value })}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Readiness Alert Threshold (%)
              </label>
              <input
                type="number"
                min={50}
                max={100}
                value={form.readinessThreshold}
                onChange={(e) => setForm({ ...form, readinessThreshold: Number(e.target.value) })}
                className={`${inputCls} tabular-nums`}
              />
            </div>
          </div>
        </div>

        <div className={`xl:col-span-5 ${cardCls} p-6 flex flex-col justify-between gap-6`}>
          <div className="space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white pb-3 border-b border-slate-100 dark:border-slate-800">
              Compliance Automation & Controls
            </h2>
            {[
              {
                key: 'autoEscalateGaps' as const,
                title: 'Auto-Escalate Overdue High-Severity Gaps',
                desc: 'Notify Dean Academics and IQAC Director when High-severity gaps approach 7 days to deadline.',
              },
              {
                key: 'requireHODSignoff' as const,
                title: 'Mandatory HOD Digital Sign-Off on Evidence',
                desc: 'Require department head verification before locking SSR or SAR supporting files.',
              },
              {
                key: 'enableDVVAlerts' as const,
                title: 'Real-Time NAAC DVV Clarification Alerts',
                desc: 'Dispatch immediate notifications when NAAC or NBA clarification notes are logged.',
              },
            ].map((t) => (
              <label key={t.key} className="flex items-start justify-between gap-4 py-2 cursor-pointer">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">{t.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-relaxed">{t.desc}</p>
                </div>
                <input
                  type="checkbox"
                  checked={form[t.key]}
                  onChange={(e) => setForm({ ...form, [t.key]: e.target.checked })}
                  className="mt-1 h-4 w-4 rounded border-slate-300 dark:border-slate-600 text-blue-600 focus:ring-blue-500 cursor-pointer shrink-0 accent-blue-600"
                />
              </label>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Role: Director – Accreditation</span>
            </span>
            <button
              type="submit"
              className="px-5 py-2.5 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg cursor-pointer transition-colors"
            >
              Save Settings
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

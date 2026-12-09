import React, { useMemo, useState } from 'react';
import { Bar, Radar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import {
  AlertCircle,
  ArrowDown,
  ArrowRight,
  ArrowUp,
  ArrowUpDown,
  Award,
  Calendar,
  CalendarClock,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Download,
  FileBarChart2,
  FileText,
  FlaskConical,
  Layers,
  Lightbulb,
  ListChecks,
  RefreshCw,
  Search,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
  UploadCloud,
  Users,
} from 'lucide-react';
import '../../iqac/utils/chartSetup';
import { getCartesianOptions, getChartPalette } from '../../iqac/utils/chartSetup';
import { exportToCSV, getStatusColorClass } from '../../iqac/utils/exportUtils';
import { ProgressBar } from '../../iqac/components/SharedUI';
import { useTheme } from '../../context/ThemeContext';
import { useAccreditation } from '../context/AccreditationContext';
import type { AccreditationModuleId, DepartmentAccreditationItem } from '../types';

type DateRangeKey = 'all' | 'last-7d' | 'last-30d' | 'next-30d' | 'next-60d';
type TaskCategory = 'all' | 'approvals' | 'actions' | 'deadlines' | 'documents' | 'audit';
type TaskPriority = 'High' | 'Medium' | 'Low';
type DeptSortKey = 'department' | 'naacReadiness' | 'nbaReadiness' | 'researchScore' | 'overallQuality';

interface PendingTaskItem {
  id: string;
  category: Exclude<TaskCategory, 'all'>;
  categoryLabel: string;
  title: string;
  meta: string;
  dueDate: string;
  priority: TaskPriority;
  overdue: boolean;
  targetModule: AccreditationModuleId;
  actionType?: 'verify-doc' | 'advance-plan' | 'toggle-audit';
  sourceId: string;
}

interface DepartmentRowComputed {
  item: DepartmentAccreditationItem;
  auditStatus: string;
  researchScore: number | null;
  researchDetail: string | null;
  overallQuality: number;
}

const DATE_RANGE_OPTIONS: { value: DateRangeKey; label: string }[] = [
  { value: 'all', label: 'Full Academic Cycle' },
  { value: 'last-7d', label: 'Last 7 Days' },
  { value: 'last-30d', label: 'Last 30 Days' },
  { value: 'next-30d', label: 'Upcoming 30 Days' },
  { value: 'next-60d', label: 'Upcoming 60 Days' },
];

function getTodayMidnight(): Date {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate());
}

function parseISODate(dateStr: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (!m) return null;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isNaN(d.getTime()) ? null : d;
}

function dayDiffFromToday(dateStr: string): number | null {
  const parsed = parseISODate(dateStr);
  if (!parsed) return null;
  const diffMs = parsed.getTime() - getTodayMidnight().getTime();
  return Math.round(diffMs / (1000 * 60 * 60 * 24));
}

function dateMatchesRange(dateStr: string, range: DateRangeKey): boolean {
  if (range === 'all') return true;
  const diff = dayDiffFromToday(dateStr);
  if (diff === null) return true;
  if (range === 'last-7d') return diff >= -7 && diff <= 0;
  if (range === 'last-30d') return diff >= -30 && diff <= 0;
  if (range === 'next-30d') return diff >= 0 && diff <= 30;
  if (range === 'next-60d') return diff >= 0 && diff <= 60;
  return true;
}

function activityTimestampMatchesRange(ts: string, range: DateRangeKey): boolean {
  if (range === 'all' || range === 'next-30d' || range === 'next-60d') return true;
  const lower = ts.toLowerCase();
  if (lower.includes('just now') || lower.includes('today') || lower.includes('yesterday')) {
    return true;
  }
  const monthMap: Record<string, number> = {
    jan: 0,
    feb: 1,
    mar: 2,
    apr: 3,
    may: 4,
    jun: 5,
    jul: 6,
    aug: 7,
    sep: 8,
    oct: 9,
    nov: 10,
    dec: 11,
  };
  const m = /^([A-Za-z]{3})\s+(\d{1,2})/.exec(ts.trim());
  if (!m) return true;
  const monthIdx = monthMap[m[1].toLowerCase()];
  if (monthIdx === undefined) return true;
  const today = getTodayMidnight();
  const parsed = new Date(today.getFullYear(), monthIdx, Number(m[2]));
  const diff = Math.round((parsed.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (range === 'last-7d') return diff >= -7 && diff <= 0;
  if (range === 'last-30d') return diff >= -30 && diff <= 0;
  return true;
}

function parsePercentNumber(raw: string): number | null {
  const cleaned = raw.replace(/[^0-9.-]/g, '');
  const num = Number.parseFloat(cleaned);
  return Number.isFinite(num) ? num : null;
}

function classifyActivityType(action: string, unit: string): string {
  const combined = `${action} ${unit}`.toLowerCase();
  if (combined.includes('upload') || combined.includes('dossier') || combined.includes('evidence')) {
    return 'Document Upload';
  }
  if (combined.includes('approved') || combined.includes('verified')) {
    return 'Approval & Verification';
  }
  if (combined.includes('audit') || combined.includes('compliance')) {
    return 'Audit & Compliance';
  }
  if (combined.includes('completed') || combined.includes('progress') || combined.includes('action plan')) {
    return 'Progress Update';
  }
  return 'Module Update';
}

function matchDepartmentName(deptName: string, deptCode: string, candidate: string): boolean {
  const a = deptName.toLowerCase();
  const b = candidate.toLowerCase();
  if (a === b) return true;
  if (b === deptCode.toLowerCase()) return true;
  if (a.includes(b) || b.includes(a)) return true;
  const prefixA = a.split('&')[0].trim();
  const prefixB = b.split('&')[0].trim();
  if (prefixA.length >= 5 && prefixB.length >= 5 && (prefixA.includes(prefixB) || prefixB.includes(prefixA))) {
    return true;
  }
  return false;
}

export const AccreditationDashboardView: React.FC<{
  onOpenModal: (modal: 'upload' | 'gap' | 'action-plan' | 'milestone') => void;
}> = ({ onOpenModal }) => {
  const {
    cycle,
    setActiveModule,
    naacItems,
    nbaItems,
    nirfParams,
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
    activities,
    settings,
    updateEvidenceStatus,
    updateActionPlanProgress,
    togglePeerChecklist,
    showToast,
  } = useAccreditation();
  const { isDark } = useTheme();

  const chartPalette = useMemo(() => getChartPalette(isDark), [isDark]);
  const cartesianOptions = useMemo(() => getCartesianOptions(isDark), [isDark]);

  // Header & interactive view state
  const [dateRange, setDateRange] = useState<DateRangeKey>('all');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [lastRefreshedAt, setLastRefreshedAt] = useState<string>(() =>
    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  );

  // Pending tasks filters
  const [taskCategory, setTaskCategory] = useState<TaskCategory>('all');
  const [priorityFilter, setPriorityFilter] = useState<'All' | TaskPriority>('All');

  // Department table filters & sort
  const [deptSearch, setDeptSearch] = useState('');
  const [deptStatusFilter, setDeptStatusFilter] = useState<string>('All');
  const [deptReadinessFilter, setDeptReadinessFilter] = useState<'all' | 'ready' | 'focus'>('all');
  const [deptSortKey, setDeptSortKey] = useState<DeptSortKey>('overallQuality');
  const [deptSortDir, setDeptSortDir] = useState<'asc' | 'desc'>('desc');

  // Dynamic Academic Year formatted from active ERP cycle
  const formattedAcademicYear = useMemo(() => {
    const parts = cycle.split('-');
    if (parts.length === 2) return `AY ${parts[0]}–${parts[1]}`;
    return `AY ${cycle}`;
  }, [cycle]);

  // Core computed metrics from live centralized state
  const naacMetrics = useMemo(() => {
    if (naacItems.length === 0) return null;
    const avgCompletion = naacItems.reduce((s, c) => s + c.completion, 0) / naacItems.length;
    const totalWeight = naacItems.reduce((s, c) => s + c.weight, 0);
    const weightedCGPA =
      totalWeight > 0
        ? naacItems.reduce((s, c) => s + c.estimatedGPA * c.weight, 0) / totalWeight
        : 0;
    const verified = naacItems.reduce((s, c) => s + c.verifiedMetrics, 0);
    const total = naacItems.reduce((s, c) => s + c.totalMetrics, 0);
    return {
      avgCompletion: Number(avgCompletion.toFixed(1)),
      weightedCGPA: Number(weightedCGPA.toFixed(2)),
      verified,
      total,
    };
  }, [naacItems]);

  const nbaMetrics = useMemo(() => {
    if (nbaItems.length === 0) return null;
    const avgSar = nbaItems.reduce((s, p) => s + p.sarProgress, 0) / nbaItems.length;
    const avgCoPo = nbaItems.reduce((s, p) => s + p.coPoScore, 0) / nbaItems.length;
    const approvedCount = nbaItems.filter((p) => p.status === 'Approved').length;
    return {
      avgSar: Number(avgSar.toFixed(1)),
      avgCoPo: Number(avgCoPo.toFixed(1)),
      approvedCount,
      total: nbaItems.length,
    };
  }, [nbaItems]);

  const complianceAvg = useMemo(() => {
    if (complianceItems.length === 0) return null;
    return Number(
      (
        complianceItems.reduce((s, c) => s + c.compliancePct, 0) / complianceItems.length
      ).toFixed(1)
    );
  }, [complianceItems]);

  const nirfComposite = useMemo(() => {
    if (nirfParams.length === 0) return null;
    const totalWeight = nirfParams.reduce((s, p) => s + p.weight, 0);
    if (totalWeight === 0) return null;
    const current = nirfParams.reduce((s, p) => s + (p.score * p.weight) / totalWeight, 0);
    const previous = nirfParams.reduce((s, p) => s + (p.previousScore * p.weight) / totalWeight, 0);
    const rp = nirfParams.find((p) => p.code === 'RP') ?? null;
    return {
      current: Number(current.toFixed(1)),
      previous: Number(previous.toFixed(1)),
      delta: Number((current - previous).toFixed(1)),
      rpDelta: rp ? Number((rp.score - rp.previousScore).toFixed(1)) : null,
      rpCurrent: rp?.score ?? null,
    };
  }, [nirfParams]);

  const domainStats = useMemo(() => {
    const byDomain = (dom: 'Academic' | 'Research' | 'Faculty' | 'Student' | 'Infrastructure') => {
      const rows = domainAssessments.filter((d) => d.domain === dom);
      if (rows.length === 0) return null;
      const avg = Number((rows.reduce((s, r) => s + r.score, 0) / rows.length).toFixed(1));
      const approved = rows.filter((r) => r.status === 'Approved' || r.status === 'Verified').length;
      return { avg, approved, total: rows.length, rows };
    };
    const academic = byDomain('Academic');
    const research = byDomain('Research');
    const faculty = byDomain('Faculty');
    const student = byDomain('Student');
    const infrastructure = byDomain('Infrastructure');
    const overall =
      domainAssessments.length > 0
        ? Number(
            (
              domainAssessments.reduce((s, r) => s + r.score, 0) / domainAssessments.length
            ).toFixed(1)
          )
        : null;
    return { academic, research, faculty, student, infrastructure, overall };
  }, [domainAssessments]);

  // Real YoY Faculty PhD delta from institutionalData
  const facultyPhdDelta = useMemo(() => {
    const rec = institutionalData.find((r) => r.metricName.toLowerCase().includes('ph.d.'));
    if (!rec) return null;
    const cur = parsePercentNumber(rec.ay2025_26);
    const prev = parsePercentNumber(rec.ay2024_25);
    if (cur === null || prev === null) return null;
    return Number((cur - prev).toFixed(1));
  }, [institutionalData]);

  // Academic Audit completion derived from Academic domain indicators + Peer Visit audit checks
  const academicAuditMetrics = useMemo(() => {
    const acadRows = domainStats.academic?.rows ?? [];
    const totalChecks = acadRows.length + peerChecklist.length;
    if (totalChecks === 0) return null;
    const completedAcad = acadRows.filter(
      (r) => r.status === 'Approved' || r.status === 'Verified'
    ).length;
    const completedPeer = peerChecklist.filter((p) => p.completed).length;
    const completedTotal = completedAcad + completedPeer;
    const completionPct = Number(((completedTotal / totalChecks) * 100).toFixed(1));
    return {
      completionPct,
      completedTotal,
      totalChecks,
      completedAcad,
      totalAcad: acadRows.length,
      completedPeer,
      totalPeer: peerChecklist.length,
    };
  }, [domainStats.academic, peerChecklist]);

  // Quality Initiatives derived from active corrective & quality actionPlans
  const qualityInitiativesMetrics = useMemo(() => {
    if (actionPlans.length === 0) return null;
    const completed = actionPlans.filter((a) => a.status === 'Completed' || a.progress >= 100).length;
    const active = actionPlans.length - completed;
    const avgProgress = Number(
      (actionPlans.reduce((s, a) => s + a.progress, 0) / actionPlans.length).toFixed(1)
    );
    return { total: actionPlans.length, completed, active, avgProgress };
  }, [actionPlans]);

  // Overall Accreditation Score (live composite across NAAC, NBA, Compliance & Quality Domains)
  const overallAccreditationScore = useMemo(() => {
    const parts: number[] = [];
    if (naacMetrics) parts.push(naacMetrics.avgCompletion);
    if (nbaMetrics) parts.push(nbaMetrics.avgSar);
    if (complianceAvg !== null) parts.push(complianceAvg);
    if (domainStats.overall !== null) parts.push(domainStats.overall);
    if (parts.length === 0) return null;
    return Number((parts.reduce((s, v) => s + v, 0) / parts.length).toFixed(1));
  }, [naacMetrics, nbaMetrics, complianceAvg, domainStats.overall]);

  // Pending Tasks & Approvals unified from live application state
  const allPendingTasks = useMemo<PendingTaskItem[]>(() => {
    const items: PendingTaskItem[] = [];

    // 1. Pending Approvals (DVV Clarifications / Submitted report sections & Pending compliance reviews)
    reportDrafts
      .filter((r) => r.dvvState === 'Clarification Open' || r.dvvState === 'Submitted')
      .forEach((r) => {
        const diff = dayDiffFromToday(r.dueDate);
        const overdue = diff !== null && diff < 0;
        const priority: TaskPriority =
          r.dvvState === 'Clarification Open' || overdue || (diff !== null && diff <= 14)
            ? 'High'
            : 'Medium';
        items.push({
          id: `approval-${r.id}`,
          category: 'approvals',
          categoryLabel: 'Pending Approval',
          title: `${r.sectionCode}: ${r.title}`,
          meta: `${r.type} · ${r.dvvState} · ${r.owner}`,
          dueDate: r.dueDate,
          priority,
          overdue,
          targetModule: r.type === 'SSR' ? 'ssr' : r.type === 'SAR' ? 'sar' : 'aqar',
          sourceId: r.id,
        });
      });

    complianceItems
      .filter((c) => c.status === 'Pending Review' || c.status === 'Action Required')
      .forEach((c) => {
        const diff = dayDiffFromToday(c.dueDate);
        const overdue = diff !== null && diff < 0;
        items.push({
          id: `comp-${c.id}`,
          category: 'approvals',
          categoryLabel: 'Pending Approval',
          title: `${c.authority}: ${c.requirement}`,
          meta: `${c.responsibleOffice} · ${c.compliancePct}% compliant`,
          dueDate: c.dueDate,
          priority: c.status === 'Action Required' || overdue ? 'High' : 'Medium',
          overdue,
          targetModule: 'compliance',
          sourceId: c.id,
        });
      });

    // 2. Active / Overdue Action Items
    actionPlans
      .filter((a) => a.status !== 'Completed' && a.progress < 100)
      .forEach((a) => {
        const diff = dayDiffFromToday(a.dueDate);
        const overdue = diff !== null && diff < 0;
        const priority: TaskPriority =
          overdue || (diff !== null && diff <= 10) || a.progress < 60
            ? 'High'
            : diff !== null && diff <= 25
            ? 'Medium'
            : 'Low';
        items.push({
          id: `action-${a.id}`,
          category: 'actions',
          categoryLabel: overdue ? 'Overdue Action' : 'Action Item',
          title: a.title,
          meta: `${a.framework} · ${a.department} · ${a.progress}% complete`,
          dueDate: a.dueDate,
          priority,
          overdue,
          targetModule: 'action-plan',
          actionType: 'advance-plan',
          sourceId: a.id,
        });
      });

    // 3. Upcoming Accreditation Deadlines
    timeline
      .filter((t) => t.phase !== 'Completed')
      .forEach((t) => {
        const diff = dayDiffFromToday(t.date);
        const overdue = diff !== null && diff < 0;
        const priority: TaskPriority =
          overdue || t.daysLeft <= 15 ? 'High' : t.daysLeft <= 30 ? 'Medium' : 'Low';
        items.push({
          id: `deadline-${t.id}`,
          category: 'deadlines',
          categoryLabel: 'Accreditation Deadline',
          title: t.title,
          meta: `${t.framework} · ${t.deliverable} · ${t.daysLeft}d remaining`,
          dueDate: t.date,
          priority,
          overdue,
          targetModule: 'timeline',
          sourceId: t.id,
        });
      });

    // 4. Pending Document Submissions
    evidenceDocs
      .filter((d) => d.status !== 'Verified')
      .forEach((d) => {
        items.push({
          id: `doc-${d.id}`,
          category: 'documents',
          categoryLabel: 'Document Submission',
          title: `${d.code}: ${d.title}`,
          meta: `${d.framework} · ${d.department} · ${d.status}`,
          dueDate: d.uploadedDate,
          priority: d.status === 'Missing Evidence' ? 'High' : 'Medium',
          overdue: d.status === 'Missing Evidence',
          targetModule: 'evidence-repository',
          actionType: 'verify-doc',
          sourceId: d.id,
        });
      });

    // 5. Academic Audit Tasks
    peerChecklist
      .filter((p) => !p.completed)
      .forEach((p) => {
        const diff = dayDiffFromToday(p.dueDate);
        const overdue = diff !== null && diff < 0;
        const priority: TaskPriority =
          overdue || (diff !== null && diff <= 16)
            ? 'High'
            : diff !== null && diff <= 28
            ? 'Medium'
            : 'Low';
        items.push({
          id: `audit-${p.id}`,
          category: 'audit',
          categoryLabel: 'Academic Audit Task',
          title: p.task,
          meta: `${p.category} · ${p.owner}`,
          dueDate: p.dueDate,
          priority,
          overdue,
          targetModule: 'peer-team-visit',
          actionType: 'toggle-audit',
          sourceId: p.id,
        });
      });

    domainAssessments
      .filter((d) => d.domain === 'Academic' && d.status !== 'Approved' && d.status !== 'Verified')
      .forEach((d) => {
        items.push({
          id: `acad-${d.id}`,
          category: 'audit',
          categoryLabel: 'Academic Audit Task',
          title: `${d.department}: ${d.indicator}`,
          meta: `Actual ${d.actual} vs Benchmark ${d.benchmark} · ${d.status}`,
          dueDate: '2026-12-22',
          priority: d.status === 'Action Required' ? 'High' : 'Medium',
          overdue: false,
          targetModule: 'academic-assessment',
          sourceId: d.id,
        });
      });

    const priorityRank: Record<TaskPriority, number> = { High: 0, Medium: 1, Low: 2 };
    return items.sort((a, b) => {
      if (a.overdue !== b.overdue) return a.overdue ? -1 : 1;
      if (priorityRank[a.priority] !== priorityRank[b.priority]) {
        return priorityRank[a.priority] - priorityRank[b.priority];
      }
      return a.dueDate.localeCompare(b.dueDate);
    });
  }, [reportDrafts, complianceItems, actionPlans, timeline, evidenceDocs, peerChecklist, domainAssessments]);

  const filteredPendingTasks = useMemo(() => {
    return allPendingTasks.filter((t) => {
      if (taskCategory !== 'all' && t.category !== taskCategory) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      return dateMatchesRange(t.dueDate, dateRange);
    });
  }, [allPendingTasks, taskCategory, priorityFilter, dateRange]);

  const filteredActivities = useMemo(() => {
    return activities.filter((act) => activityTimestampMatchesRange(act.timestamp, dateRange));
  }, [activities, dateRange]);

  // Pending Action Items KPI stats (always live from full state)
  const pendingActionSummary = useMemo(() => {
    const openPlans = actionPlans.filter((a) => a.status !== 'Completed' && a.progress < 100).length;
    const pendingDocs = evidenceDocs.filter((d) => d.status !== 'Verified').length;
    const openGaps = gaps.filter((g) => g.status !== 'Resolved').length;
    const highCount = allPendingTasks.filter((t) => t.priority === 'High').length;
    const totalPending = openPlans + pendingDocs + openGaps;
    const totalTracked = actionPlans.length + evidenceDocs.length + gaps.length;
    const resolvedPct =
      totalTracked > 0
        ? Number((((totalTracked - totalPending) / totalTracked) * 100).toFixed(1))
        : null;
    return { totalPending, openPlans, pendingDocs, openGaps, highCount, resolvedPct };
  }, [actionPlans, evidenceDocs, gaps, allPendingTasks]);

  // 8 KPI Summary Cards — strictly derived from live centralized ERP state
  const kpiCards = useMemo(() => {
    const threshold = settings.readinessThreshold;
    return [
      {
        id: 'overall',
        label: 'Overall Accreditation Score',
        icon: Award,
        value: overallAccreditationScore !== null ? `${overallAccreditationScore}%` : 'No data available',
        progress: overallAccreditationScore,
        trendLabel:
          overallAccreditationScore !== null
            ? `${overallAccreditationScore >= threshold ? '+' : ''}${(
                overallAccreditationScore - threshold
              ).toFixed(1)}% vs ${threshold}% target`
            : 'No data available',
        trendPositive: overallAccreditationScore !== null ? overallAccreditationScore >= threshold : null,
        comparison:
          nirfComposite !== null
            ? `NIRF composite ${nirfComposite.delta >= 0 ? '+' : ''}${nirfComposite.delta} pts YoY`
            : 'No prior period data',
        target: 'accreditation-setup' as AccreditationModuleId,
      },
      {
        id: 'naac',
        label: 'NAAC Accreditation Progress',
        icon: ShieldCheck,
        value: naacMetrics ? `${naacMetrics.avgCompletion}%` : 'No data available',
        progress: naacMetrics?.avgCompletion ?? null,
        trendLabel: naacMetrics
          ? `${naacMetrics.avgCompletion >= threshold ? '+' : ''}${(
              naacMetrics.avgCompletion - threshold
            ).toFixed(1)}% vs ${threshold}% target`
          : 'No data available',
        trendPositive: naacMetrics ? naacMetrics.avgCompletion >= threshold : null,
        comparison: naacMetrics
          ? `Est. CGPA ${naacMetrics.weightedCGPA} · ${naacMetrics.verified}/${naacMetrics.total} metrics verified`
          : 'No data available',
        target: 'naac' as AccreditationModuleId,
      },
      {
        id: 'nba',
        label: 'NBA Accreditation Progress',
        icon: Layers,
        value: nbaMetrics ? `${nbaMetrics.avgSar}%` : 'No data available',
        progress: nbaMetrics?.avgSar ?? null,
        trendLabel: nbaMetrics
          ? `${nbaMetrics.avgSar >= threshold ? '+' : ''}${(nbaMetrics.avgSar - threshold).toFixed(
              1
            )}% vs ${threshold}% target`
          : 'No data available',
        trendPositive: nbaMetrics ? nbaMetrics.avgSar >= threshold : null,
        comparison: nbaMetrics
          ? `${nbaMetrics.approvedCount}/${nbaMetrics.total} Tier-I approved · CO-PO ${nbaMetrics.avgCoPo}%`
          : 'No data available',
        target: 'nba' as AccreditationModuleId,
      },
      {
        id: 'audit',
        label: 'Academic Audit Completion',
        icon: ClipboardCheck,
        value: academicAuditMetrics ? `${academicAuditMetrics.completionPct}%` : 'No data available',
        progress: academicAuditMetrics?.completionPct ?? null,
        trendLabel: academicAuditMetrics
          ? `${academicAuditMetrics.completedTotal} of ${academicAuditMetrics.totalChecks} checks closed`
          : 'No data available',
        trendPositive: academicAuditMetrics ? academicAuditMetrics.completionPct >= 60 : null,
        comparison: academicAuditMetrics
          ? `${academicAuditMetrics.completedAcad}/${academicAuditMetrics.totalAcad} academic · ${academicAuditMetrics.completedPeer}/${academicAuditMetrics.totalPeer} peer-visit`
          : 'No prior period data',
        target: 'academic-assessment' as AccreditationModuleId,
      },
      {
        id: 'initiatives',
        label: 'Quality Initiatives',
        icon: Lightbulb,
        value: qualityInitiativesMetrics ? String(qualityInitiativesMetrics.total) : 'No data available',
        progress: qualityInitiativesMetrics?.avgProgress ?? null,
        trendLabel: qualityInitiativesMetrics
          ? `${qualityInitiativesMetrics.avgProgress}% avg execution`
          : 'No data available',
        trendPositive: qualityInitiativesMetrics ? qualityInitiativesMetrics.avgProgress >= 70 : null,
        comparison: qualityInitiativesMetrics
          ? `${qualityInitiativesMetrics.completed} completed · ${qualityInitiativesMetrics.active} in progress`
          : 'No data available',
        target: 'action-plan' as AccreditationModuleId,
      },
      {
        id: 'research',
        label: 'Research & Innovation Performance',
        icon: FlaskConical,
        value: domainStats.research ? `${domainStats.research.avg}%` : 'No data available',
        progress: domainStats.research?.avg ?? null,
        trendLabel:
          nirfComposite?.rpDelta !== null && nirfComposite?.rpDelta !== undefined
            ? `${nirfComposite.rpDelta >= 0 ? '+' : ''}${nirfComposite.rpDelta} pts NIRF RP YoY`
            : 'No prior period data',
        trendPositive:
          nirfComposite?.rpDelta !== null && nirfComposite?.rpDelta !== undefined
            ? nirfComposite.rpDelta >= 0
            : null,
        comparison: domainStats.research
          ? `${domainStats.research.approved}/${domainStats.research.total} indicators verified`
          : 'No data available',
        target: 'research-assessment' as AccreditationModuleId,
      },
      {
        id: 'faculty',
        label: 'Faculty Assessment Progress',
        icon: Users,
        value: domainStats.faculty ? `${domainStats.faculty.avg}%` : 'No data available',
        progress: domainStats.faculty?.avg ?? null,
        trendLabel:
          facultyPhdDelta !== null
            ? `${facultyPhdDelta >= 0 ? '+' : ''}${facultyPhdDelta}% Ph.D. ratio YoY`
            : 'No prior period data',
        trendPositive: facultyPhdDelta !== null ? facultyPhdDelta >= 0 : null,
        comparison: domainStats.faculty
          ? `${domainStats.faculty.approved}/${domainStats.faculty.total} benchmarks met`
          : 'No data available',
        target: 'faculty-assessment' as AccreditationModuleId,
      },
      {
        id: 'pending',
        label: 'Pending Action Items',
        icon: AlertCircle,
        value: String(pendingActionSummary.totalPending),
        progress: pendingActionSummary.resolvedPct,
        trendLabel: `${pendingActionSummary.highCount} high-priority items`,
        trendPositive: pendingActionSummary.highCount === 0,
        comparison: `${pendingActionSummary.openPlans} plans · ${pendingActionSummary.pendingDocs} docs · ${pendingActionSummary.openGaps} gaps`,
        target: 'action-plan' as AccreditationModuleId,
      },
    ];
  }, [
    settings.readinessThreshold,
    overallAccreditationScore,
    nirfComposite,
    naacMetrics,
    nbaMetrics,
    academicAuditMetrics,
    qualityInitiativesMetrics,
    domainStats.research,
    domainStats.faculty,
    facultyPhdDelta,
    pendingActionSummary,
  ]);

  // Charts Data (Section 3: Accreditation Performance Overview)
  const naacCriterionChartData = useMemo(
    () => ({
      labels: naacItems.map((c) => `${c.number.replace('Criterion ', 'C')}: ${c.title.split(' ')[0]}`),
      datasets: [
        {
          label: 'Completion (%)',
          data: naacItems.map((c) => c.completion),
          backgroundColor: naacItems.map((c) =>
            c.completion >= settings.readinessThreshold ? chartPalette.primary : chartPalette.barSoft
          ),
          borderRadius: 6,
          barThickness: 18,
        },
      ],
    }),
    [naacItems, settings.readinessThreshold, chartPalette]
  );

  const horizontalChartOptions: ChartOptions<'bar'> = useMemo(
    () => ({
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top',
          align: 'end',
          labels: {
            boxWidth: 10,
            usePointStyle: true,
            color: chartPalette.legendText,
            font: { size: 11 },
          },
        },
        tooltip: {
          ...cartesianOptions.plugins.tooltip,
          callbacks: {
            label: (ctx) => {
              const item = naacItems[ctx.dataIndex];
              if (!item) return ` ${ctx.formattedValue}%`;
              return ` ${item.completion}% · Est. GPA ${item.estimatedGPA.toFixed(2)} (${item.verifiedMetrics}/${item.totalMetrics} metrics)`;
            },
          },
        },
      },
      scales: {
        x: {
          min: 50,
          max: 100,
          grid: { color: chartPalette.gridLine },
          border: { display: false },
          ticks: {
            color: chartPalette.tickText,
            font: { size: 11 },
            callback: (v) => `${v}%`,
          },
        },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: chartPalette.yTickStrong, font: { size: 11, weight: 500 } },
        },
      },
    }),
    [cartesianOptions, chartPalette, naacItems]
  );

  const nbaProgramChartData = useMemo(
    () => ({
      labels: nbaItems.map((p) => p.code),
      datasets: [
        {
          label: 'SAR Progress (%)',
          data: nbaItems.map((p) => p.sarProgress),
          backgroundColor: chartPalette.primary,
          borderRadius: 5,
          barPercentage: 0.6,
        },
        {
          label: 'CO-PO Attainment (%)',
          data: nbaItems.map((p) => p.coPoScore),
          backgroundColor: chartPalette.barSecondary,
          borderRadius: 5,
          barPercentage: 0.6,
        },
      ],
    }),
    [nbaItems, chartPalette]
  );

  const deptProgressChartData = useMemo(
    () => ({
      labels: deptAccreditation.map((d) => d.code),
      datasets: [
        {
          label: 'NAAC Readiness (%)',
          data: deptAccreditation.map((d) => d.naacReadiness),
          backgroundColor: chartPalette.primary,
          borderRadius: 5,
          barPercentage: 0.62,
        },
        {
          label: 'NBA Readiness (%)',
          data: deptAccreditation.map((d) => d.nbaReadiness),
          backgroundColor: chartPalette.teal,
          borderRadius: 5,
          barPercentage: 0.62,
        },
      ],
    }),
    [deptAccreditation, chartPalette]
  );

  const institutionalQualityRadarData = useMemo(
    () => ({
      labels: ['Academic', 'Research', 'Faculty', 'Student', 'Infrastructure'],
      datasets: [
        {
          label: `SPSU Quality Index (${domainStats.overall ?? 0}%)`,
          data: [
            domainStats.academic?.avg ?? 0,
            domainStats.research?.avg ?? 0,
            domainStats.faculty?.avg ?? 0,
            domainStats.student?.avg ?? 0,
            domainStats.infrastructure?.avg ?? 0,
          ],
          borderColor: chartPalette.primary,
          backgroundColor: chartPalette.radarFill,
          pointBackgroundColor: chartPalette.primary,
          borderWidth: 2,
        },
        {
          label: `Target Benchmark (${settings.readinessThreshold}%)`,
          data: [
            settings.readinessThreshold,
            settings.readinessThreshold,
            settings.readinessThreshold,
            settings.readinessThreshold,
            settings.readinessThreshold,
          ],
          borderColor: chartPalette.radarTarget,
          borderDash: [4, 4],
          backgroundColor: 'transparent',
          pointRadius: 2,
        },
      ],
    }),
    [domainStats, settings.readinessThreshold, chartPalette]
  );

  // Section 4: Quality & Compliance Overview (6 modules with live status)
  const complianceOverviewCards = useMemo(() => {
    const aqarSections = reportDrafts.filter((r) => r.type === 'AQAR');
    const aqarAvg =
      aqarSections.length > 0
        ? Number((aqarSections.reduce((s, r) => s + r.completion, 0) / aqarSections.length).toFixed(1))
        : null;
    const aqarVerified = aqarSections.filter((r) => r.dvvState === 'Verified' || r.dvvState === 'Submitted').length;

    const ssrSections = reportDrafts.filter((r) => r.type === 'SSR');
    const ssrAvg =
      ssrSections.length > 0
        ? Number((ssrSections.reduce((s, r) => s + r.completion, 0) / ssrSections.length).toFixed(1))
        : null;
    const ssrClarifications = ssrSections.filter((r) => r.dvvState === 'Clarification Open').length;

    const openGaps = gaps.filter((g) => g.status !== 'Resolved').length;
    const highGaps = gaps.filter((g) => g.status !== 'Resolved' && g.severity === 'High').length;
    const resolvedGapPct =
      gaps.length > 0 ? Number((((gaps.length - openGaps) / gaps.length) * 100).toFixed(1)) : null;

    return [
      {
        title: 'AQAR Submission Status',
        value: aqarAvg !== null ? `${aqarAvg}%` : 'No data available',
        status: aqarAvg !== null && aqarAvg >= 90 ? 'On Track' : 'In Progress',
        detail:
          aqarSections.length > 0
            ? `${aqarVerified} of ${aqarSections.length} bundles verified or submitted`
            : 'No AQAR drafts indexed',
        progress: aqarAvg,
        tone: (aqarAvg !== null && aqarAvg >= 90 ? 'emerald' : 'blue') as 'emerald' | 'blue' | 'amber',
        target: 'aqar' as AccreditationModuleId,
      },
      {
        title: 'SSR Preparation Progress',
        value: ssrAvg !== null ? `${ssrAvg}%` : 'No data available',
        status: ssrClarifications > 0 ? 'Clarification Open' : 'Verified',
        detail:
          ssrSections.length > 0
            ? `${ssrSections.length} sections tracked · ${ssrClarifications} DVV clarifications open`
            : 'No SSR sections indexed',
        progress: ssrAvg,
        tone: (ssrClarifications > 0 ? 'amber' : 'emerald') as 'emerald' | 'blue' | 'amber',
        target: 'ssr' as AccreditationModuleId,
      },
      {
        title: 'Academic Audit Status',
        value: academicAuditMetrics ? `${academicAuditMetrics.completionPct}%` : 'No data available',
        status:
          academicAuditMetrics && academicAuditMetrics.completionPct >= 80
            ? 'Approved'
            : 'In Progress',
        detail: academicAuditMetrics
          ? `${academicAuditMetrics.completedAcad}/${academicAuditMetrics.totalAcad} academic indicators · ${academicAuditMetrics.completedPeer}/${academicAuditMetrics.totalPeer} visit checks`
          : 'No audit records available',
        progress: academicAuditMetrics?.completionPct ?? null,
        tone: (academicAuditMetrics && academicAuditMetrics.completionPct >= 80 ? 'emerald' : 'blue') as
          | 'emerald'
          | 'blue'
          | 'amber',
        target: 'academic-assessment' as AccreditationModuleId,
      },
      {
        title: 'Institutional Quality Indicators',
        value: domainStats.overall !== null ? `${domainStats.overall}/100` : 'No data available',
        status:
          domainStats.overall !== null && domainStats.overall >= settings.readinessThreshold
            ? 'Compliant'
            : 'In Progress',
        detail:
          domainAssessments.length > 0
            ? `${domainAssessments.filter((d) => d.status === 'Approved' || d.status === 'Verified').length} of ${domainAssessments.length} indicators meeting benchmark`
            : 'No indicators recorded',
        progress: domainStats.overall,
        tone: 'blue' as const,
        target: 'quality-indicators' as AccreditationModuleId,
      },
      {
        title: 'Accreditation Gap Analysis',
        value: gaps.length > 0 ? `${openGaps} Open` : 'No data available',
        status: highGaps > 0 ? 'Action Required' : 'Compliant',
        detail:
          gaps.length > 0
            ? `${highGaps} high-severity · ${gaps.length - openGaps} of ${gaps.length} resolved`
            : 'No gaps logged',
        progress: resolvedGapPct,
        tone: (highGaps > 0 ? 'amber' : 'emerald') as 'emerald' | 'blue' | 'amber',
        target: 'gap-analysis' as AccreditationModuleId,
      },
      {
        title: 'Action Plan Completion Status',
        value: qualityInitiativesMetrics ? `${qualityInitiativesMetrics.avgProgress}%` : 'No data available',
        status:
          qualityInitiativesMetrics && qualityInitiativesMetrics.avgProgress >= 85
            ? 'Completed'
            : 'In Progress',
        detail: qualityInitiativesMetrics
          ? `${qualityInitiativesMetrics.completed} of ${qualityInitiativesMetrics.total} corrective plans completed`
          : 'No action plans recorded',
        progress: qualityInitiativesMetrics?.avgProgress ?? null,
        tone: (qualityInitiativesMetrics && qualityInitiativesMetrics.avgProgress >= 85
          ? 'emerald'
          : 'blue') as 'emerald' | 'blue' | 'amber',
        target: 'action-plan' as AccreditationModuleId,
      },
    ];
  }, [
    reportDrafts,
    gaps,
    academicAuditMetrics,
    domainStats.overall,
    domainAssessments,
    settings.readinessThreshold,
    qualityInitiativesMetrics,
  ]);

  // Section 7: Department-wise Performance rows (strictly real data; "No data available" where unmatched)
  const departmentRows = useMemo<DepartmentRowComputed[]>(() => {
    return deptAccreditation.map((item) => {
      const researchMatch = domainAssessments.find(
        (r) => r.domain === 'Research' && matchDepartmentName(item.department, item.code, r.department)
      );
      const academicMatch = domainAssessments.find(
        (r) => r.domain === 'Academic' && matchDepartmentName(item.department, item.code, r.department)
      );
      const docPct =
        item.docsRequired > 0 ? (item.docsSubmitted / item.docsRequired) * 100 : item.complianceScore;
      const overallQuality = Number(
        ((item.naacReadiness + item.nbaReadiness + item.complianceScore + docPct) / 4).toFixed(1)
      );
      return {
        item,
        auditStatus: academicMatch ? academicMatch.status : item.status,
        researchScore: researchMatch ? researchMatch.score : null,
        researchDetail: researchMatch ? `${researchMatch.actual} (${researchMatch.indicator})` : null,
        overallQuality,
      };
    });
  }, [deptAccreditation, domainAssessments]);

  const filteredDepartmentRows = useMemo(() => {
    const q = deptSearch.trim().toLowerCase();
    const filtered = departmentRows.filter((row) => {
      const { item, auditStatus } = row;
      if (
        q &&
        !item.department.toLowerCase().includes(q) &&
        !item.code.toLowerCase().includes(q) &&
        !item.hod.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (deptStatusFilter !== 'All' && auditStatus !== deptStatusFilter && item.status !== deptStatusFilter) {
        return false;
      }
      if (deptReadinessFilter === 'ready' && item.naacReadiness < settings.readinessThreshold) {
        return false;
      }
      if (deptReadinessFilter === 'focus' && item.naacReadiness >= settings.readinessThreshold) {
        return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      const dir = deptSortDir === 'asc' ? 1 : -1;
      if (deptSortKey === 'department') {
        return a.item.department.localeCompare(b.item.department) * dir;
      }
      if (deptSortKey === 'naacReadiness') {
        return (a.item.naacReadiness - b.item.naacReadiness) * dir;
      }
      if (deptSortKey === 'nbaReadiness') {
        return (a.item.nbaReadiness - b.item.nbaReadiness) * dir;
      }
      if (deptSortKey === 'researchScore') {
        const av = a.researchScore ?? -1;
        const bv = b.researchScore ?? -1;
        return (av - bv) * dir;
      }
      return (a.overallQuality - b.overallQuality) * dir;
    });
  }, [
    departmentRows,
    deptSearch,
    deptStatusFilter,
    deptReadinessFilter,
    deptSortKey,
    deptSortDir,
    settings.readinessThreshold,
  ]);

  const handleSort = (key: DeptSortKey) => {
    if (deptSortKey === key) {
      setDeptSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setDeptSortKey(key);
      setDeptSortDir(key === 'department' ? 'asc' : 'desc');
    }
  };

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setLastRefreshedAt(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setIsRefreshing(false);
      showToast('Dashboard synchronized with live accreditation modules', 'info');
    }, 320);
  };

  const handleExportDepartments = () => {
    exportToCSV(
      filteredDepartmentRows.map((row) => ({
        Code: row.item.code,
        Department: row.item.department,
        HOD: row.item.hod,
        NAACProgress: `${row.item.naacReadiness}%`,
        NBAProgress: `${row.item.nbaReadiness}%`,
        AcademicAuditStatus: row.auditStatus,
        ResearchPerformance:
          row.researchScore !== null ? `${row.researchScore}/100` : 'No data available',
        OverallQualityScore: `${row.overallQuality}%`,
      })),
      `SPSU_Department_Accreditation_Performance_${cycle}.csv`
    );
    showToast('Department performance table exported as CSV');
  };

  const quickActions: {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
    onClick: () => void;
  }[] = [
    {
      label: 'Create New Academic Audit',
      description: 'Open academic indicators & audit workspace',
      icon: ClipboardCheck,
      onClick: () => setActiveModule('academic-assessment'),
    },
    {
      label: 'Add Quality Initiative',
      description: 'Review benchmarks & register quality targets',
      icon: Lightbulb,
      onClick: () => setActiveModule('quality-indicators'),
    },
    {
      label: 'Upload Accreditation Document',
      description: 'Attach DVV, SSR, or SAR evidence files',
      icon: UploadCloud,
      onClick: () => onOpenModal('upload'),
    },
    {
      label: 'Create Action Plan',
      description: 'Assign corrective milestone for open gaps',
      icon: ListChecks,
      onClick: () => onOpenModal('action-plan'),
    },
    {
      label: 'Schedule IQAC Meeting',
      description: 'Add review session or portal freeze date',
      icon: CalendarClock,
      onClick: () => onOpenModal('milestone'),
    },
    {
      label: 'Generate Accreditation Report',
      description: 'Compile NAAC, NBA, NIRF & compliance packs',
      icon: FileBarChart2,
      onClick: () => setActiveModule('reports'),
    },
  ];

  const cardSurface =
    'bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 rounded-xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none transition-colors';

  const priorityTextCls = (p: TaskPriority) =>
    p === 'High'
      ? 'text-rose-700 dark:text-rose-400 font-semibold'
      : p === 'Medium'
      ? 'text-amber-700 dark:text-amber-400 font-semibold'
      : 'text-slate-600 dark:text-slate-400 font-medium';

  const renderSortIcon = (key: DeptSortKey) => {
    if (deptSortKey !== key) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />;
    }
    return deptSortDir === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400" />
    );
  };

  return (
    <div className="space-y-6">
      {/* 1. Dashboard Header */}
      <header className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 pb-5 border-b border-slate-200/80 dark:border-slate-800/90">
        <div className="min-w-0">
          <h1 className="text-2xl sm:text-[26px] font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
            Accreditation & Quality Dashboard
          </h1>
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
            <span>Institutional Accreditation Overview</span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="font-medium text-blue-700 dark:text-blue-400 tabular-nums">
              {formattedAcademicYear}
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="tabular-nums">{settings.naacCurrentCycle}</span>
            <span aria-hidden="true" className="hidden sm:inline text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span className="hidden sm:inline text-xs tabular-nums">
              Synced {lastRefreshedAt}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex items-center gap-2 px-3 py-2 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700/90 rounded-lg text-xs text-slate-700 dark:text-slate-200">
            <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
            <label htmlFor="dashboard-date-range" className="sr-only">
              Date range filter
            </label>
            <select
              id="dashboard-date-range"
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as DateRangeKey)}
              className="bg-transparent font-medium text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer"
            >
              {DATE_RANGE_OPTIONS.map((opt) => (
                <option
                  key={opt.value}
                  value={opt.value}
                  className="bg-white dark:bg-[#111B2E] text-slate-900 dark:text-slate-100"
                >
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700/90 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0 disabled:opacity-60"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-blue-600 dark:text-blue-400 ${
                isRefreshing ? 'animate-spin' : ''
              }`}
            />
            <span>Refresh Dashboard</span>
          </button>

          <button
            type="button"
            onClick={() => onOpenModal('upload')}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Evidence</span>
          </button>
        </div>
      </header>

      {/* 2. KPI Summary Cards (8 Interactive Cards) */}
      <section aria-label="Institutional Accreditation KPIs">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => setActiveModule(card.target)}
                className="group text-left bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 hover:border-blue-300 dark:hover:border-blue-500/60 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none hover:shadow-[0_6px_16px_rgba(37,99,235,0.08)] dark:hover:bg-[#152238] transition-all duration-150 cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span className="w-8 h-8 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                        <Icon className="w-4 h-4" />
                      </span>
                      <p className="text-xs font-medium text-slate-600 dark:text-slate-300 leading-snug line-clamp-2">
                        {card.label}
                      </p>
                    </div>
                    <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0 mt-1" />
                  </div>

                  <div className="mt-3.5 flex items-baseline justify-between gap-2">
                    <p
                      className={`text-2xl font-bold tracking-tight tabular-nums ${
                        card.value === 'No data available'
                          ? 'text-slate-400 dark:text-slate-500 text-base font-medium'
                          : card.id === 'overall' || card.id === 'naac' || card.id === 'nba'
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {card.value}
                    </p>
                    <span
                      className={`inline-flex items-center gap-1 text-[11px] font-medium tabular-nums shrink-0 ${
                        card.trendPositive === true
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : card.trendPositive === false
                          ? 'text-amber-700 dark:text-amber-400'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {card.trendPositive === true && <TrendingUp className="w-3 h-3" />}
                      {card.trendPositive === false && <TrendingDown className="w-3 h-3" />}
                      <span>{card.trendLabel}</span>
                    </span>
                  </div>

                  {card.progress !== null && (
                    <div className="mt-3">
                      <ProgressBar
                        value={card.progress}
                        tone={
                          card.id === 'pending'
                            ? card.progress >= 70
                              ? 'emerald'
                              : 'amber'
                            : card.progress >= settings.readinessThreshold
                            ? 'emerald'
                            : 'blue'
                        }
                      />
                    </div>
                  )}
                </div>

                <p className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-500 dark:text-slate-400 truncate tabular-nums">
                  {card.comparison}
                </p>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Accreditation Performance Overview (Large 4-Chart Section) */}
      <section aria-label="Accreditation Performance Overview" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Accreditation Performance Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Live NAAC criterion verification, NBA program attainment, departmental readiness, and composite quality score
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            <span>
              NAAC Est. CGPA:{' '}
              <strong className="font-mono text-slate-900 dark:text-white">
                {naacMetrics ? `${naacMetrics.weightedCGPA} / 4.00` : 'No data available'}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Quality Index:{' '}
              <strong className="font-mono text-blue-600 dark:text-blue-400">
                {domainStats.overall !== null ? `${domainStats.overall}%` : 'No data available'}
              </strong>
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* NAAC Criterion-wise Performance Chart */}
          <div className={`xl:col-span-6 ${cardSurface}`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  NAAC Criterion-wise Performance
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Completion % and verified metrics across Criteria I–VII
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('naac')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                Open NAAC
              </button>
            </div>
            {naacItems.length > 0 ? (
              <div className="h-[265px]">
                <Bar data={naacCriterionChartData} options={horizontalChartOptions} />
              </div>
            ) : (
              <div className="h-[265px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                No data available
              </div>
            )}
          </div>

          {/* NBA Program-wise Performance Chart */}
          <div className={`xl:col-span-6 ${cardSurface}`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  NBA Program-wise Performance
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Tier-I SAR readiness vs CO-PO attainment across {nbaItems.length} engineering programs
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('nba')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                Open NBA
              </button>
            </div>
            {nbaItems.length > 0 ? (
              <div className="h-[265px]">
                <Bar
                  data={nbaProgramChartData}
                  options={{
                    ...cartesianOptions,
                    scales: {
                      ...cartesianOptions.scales,
                      y: { ...cartesianOptions.scales.y, min: 60, max: 100 },
                    },
                  }}
                />
              </div>
            ) : (
              <div className="h-[265px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                No data available
              </div>
            )}
          </div>

          {/* Department-wise Accreditation Progress Chart */}
          <div className={`xl:col-span-7 ${cardSurface}`}>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Department-wise Accreditation Progress
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Comparative NAAC and NBA readiness across all {deptAccreditation.length} departments
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('department-accreditation')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                All Departments
              </button>
            </div>
            {deptAccreditation.length > 0 ? (
              <div className="h-[265px]">
                <Bar
                  data={deptProgressChartData}
                  options={{
                    ...cartesianOptions,
                    scales: {
                      ...cartesianOptions.scales,
                      y: { ...cartesianOptions.scales.y, min: 60, max: 100 },
                    },
                  }}
                />
              </div>
            ) : (
              <div className="h-[265px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                No data available
              </div>
            )}
          </div>

          {/* Overall Institutional Quality Score Radar */}
          <div className={`xl:col-span-5 ${cardSurface} flex flex-col justify-between`}>
            <div className="flex items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-white">
                  Overall Institutional Quality Score
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                  Composite score:{' '}
                  <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums">
                    {overallAccreditationScore !== null
                      ? `${overallAccreditationScore}%`
                      : 'No data available'}
                  </span>{' '}
                  · 5 domain pillars vs {settings.readinessThreshold}% target
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('quality-indicators')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
              >
                Indicators
              </button>
            </div>
            {domainAssessments.length > 0 ? (
              <div className="h-[265px]">
                <Radar
                  data={institutionalQualityRadarData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    plugins: {
                      tooltip: cartesianOptions.plugins.tooltip,
                      legend: {
                        position: 'bottom',
                        labels: {
                          boxWidth: 10,
                          color: chartPalette.legendText,
                          font: { size: 11 },
                        },
                      },
                    },
                    scales: {
                      r: {
                        min: 55,
                        max: 100,
                        ticks: {
                          stepSize: 15,
                          backdropColor: 'transparent',
                          color: chartPalette.tickText,
                          font: { size: 10 },
                        },
                        grid: { color: chartPalette.radarGrid },
                        angleLines: { color: chartPalette.radarAngleLines },
                        pointLabels: {
                          color: chartPalette.radarPointLabels,
                          font: { size: 11 },
                        },
                      },
                    },
                  }}
                />
              </div>
            ) : (
              <div className="h-[265px] flex items-center justify-center text-xs text-slate-500 dark:text-slate-400">
                No data available
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Quality & Compliance Overview (6 Status Cards) */}
      <section aria-label="Quality and Compliance Overview" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">
              Quality & Compliance Overview
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time statutory submissions, audits, quality indicators, gap tracking, and corrective plans
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveModule('compliance')}
            className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer self-start sm:self-auto"
          >
            View Compliance Matrix
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {complianceOverviewCards.map((item) => (
            <button
              key={item.title}
              type="button"
              onClick={() => setActiveModule(item.target)}
              className="group text-left bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 hover:border-blue-300 dark:hover:border-blue-500/60 rounded-xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none hover:bg-slate-50/40 dark:hover:bg-[#152238] transition-all cursor-pointer"
            >
              <div className="flex items-start justify-between gap-3">
                <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <span className={`text-xs shrink-0 ${getStatusColorClass(item.status)}`}>
                  {item.status}
                </span>
              </div>
              <div className="mt-3 flex items-baseline justify-between gap-2">
                <span className="text-xl font-bold font-mono text-slate-900 dark:text-white tabular-nums">
                  {item.value}
                </span>
                <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 dark:text-blue-400 group-hover:translate-x-0.5 transition-transform">
                  <span>Open</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
              {item.progress !== null && (
                <div className="mt-3">
                  <ProgressBar value={item.progress} tone={item.tone} />
                </div>
              )}
              <p className="mt-2.5 text-xs text-slate-500 dark:text-slate-400">{item.detail}</p>
            </button>
          ))}
        </div>
      </section>

      {/* 5. Pending Tasks & Approvals + 6. Recent Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Pending Tasks & Approvals */}
        <section
          aria-label="Pending Tasks and Approvals"
          className={`xl:col-span-7 ${cardSurface} flex flex-col`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Pending Tasks & Approvals
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                {filteredPendingTasks.length} actionable item
                {filteredPendingTasks.length === 1 ? '' : 's'}
                {dateRange !== 'all' ? ` in selected date range` : ' across active ERP modules'}
              </p>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-auto">
              <label htmlFor="task-priority-filter" className="sr-only">
                Filter by priority
              </label>
              <select
                id="task-priority-filter"
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value as 'All' | TaskPriority)}
                className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-[#0D1526] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 rounded-lg focus:outline-none focus:border-blue-500 cursor-pointer"
              >
                <option value="All">All Priorities</option>
                <option value="High">High Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="Low">Low Priority</option>
              </select>
            </div>
          </div>

          {/* Interactive Category Filter Tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg overflow-x-auto mb-4">
            {(
              [
                ['all', 'All'],
                ['approvals', 'Approvals'],
                ['actions', 'Action Items'],
                ['deadlines', 'Deadlines'],
                ['documents', 'Documents'],
                ['audit', 'Audit Tasks'],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTaskCategory(key)}
                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  taskCategory === key
                    ? 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
            {filteredPendingTasks.slice(0, 7).map((task) => (
              <div
                key={task.id}
                className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                    <span className={priorityTextCls(task.priority)}>
                      {task.priority} Priority
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span className="text-slate-500 dark:text-slate-400">{task.categoryLabel}</span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
                      ·
                    </span>
                    <span
                      className={`font-mono tabular-nums ${
                        task.overdue
                          ? 'text-rose-700 dark:text-rose-400 font-semibold'
                          : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {task.overdue ? `Overdue (${task.dueDate})` : `Due ${task.dueDate}`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveModule(task.targetModule)}
                    className="mt-1 text-left text-xs font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer line-clamp-1"
                  >
                    {task.title}
                  </button>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                    {task.meta}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {task.actionType === 'verify-doc' && (
                    <button
                      type="button"
                      onClick={() => updateEvidenceStatus(task.sourceId, 'Verified')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-md cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <Check className="w-3 h-3" />
                      <span>Verify</span>
                    </button>
                  )}
                  {task.actionType === 'advance-plan' && (
                    <button
                      type="button"
                      onClick={() => {
                        const found = actionPlans.find((a) => a.id === task.sourceId);
                        if (found) {
                          updateActionPlanProgress(found.id, Math.min(100, found.progress + 15));
                        }
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/70 border border-blue-200 dark:border-blue-800/80 hover:bg-blue-100 dark:hover:bg-blue-900/70 rounded-md cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <span>+15%</span>
                    </button>
                  )}
                  {task.actionType === 'toggle-audit' && (
                    <button
                      type="button"
                      onClick={() => togglePeerChecklist(task.sourceId)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 rounded-md cursor-pointer transition-colors whitespace-nowrap"
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Mark Done</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setActiveModule(task.targetModule)}
                    className="px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}

            {filteredPendingTasks.length === 0 && (
              <div className="py-10 text-center">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  No pending tasks match the selected filters.
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Try switching to Full Academic Cycle or resetting the priority filter.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Recent Activities */}
        <section
          aria-label="Recent Activities"
          className={`xl:col-span-5 ${cardSurface} flex flex-col`}
        >
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Recent Activities
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Live updates from uploads, approvals, audits, and progress changes
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('notifications')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer whitespace-nowrap shrink-0"
            >
              All Alerts
            </button>
          </div>

          {filteredActivities.length > 0 ? (
            <ol className="divide-y divide-slate-100 dark:divide-slate-800/80 flex-1">
              {filteredActivities.slice(0, 7).map((act) => {
                const activityType = classifyActivityType(act.action, act.unit);
                return (
                  <li key={act.id} className="py-3 first:pt-0 last:pb-0">
                    <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-medium text-blue-600 dark:text-blue-400">
                        {activityType}
                      </span>
                      <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                        {act.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug">
                      {act.action}
                    </p>
                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                      {act.actor} · {act.unit}
                    </p>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="py-10 text-center flex-1 flex flex-col items-center justify-center">
              <FileText className="w-5 h-5 text-slate-400 dark:text-slate-600 mb-2" />
              <p className="text-xs font-medium text-slate-700 dark:text-slate-300">
                No data available for this date range
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                New uploads, verifications, and module updates appear here automatically.
              </p>
            </div>
          )}
        </section>
      </div>

      {/* 7. Department-wise Performance Table */}
      <section aria-label="Department-wise Performance" className={cardSurface}>
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Department-wise Performance
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
              Showing {filteredDepartmentRows.length} of {deptAccreditation.length} university
              departments · Click column headers to sort
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 sm:flex-initial min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={deptSearch}
                onChange={(e) => setDeptSearch(e.target.value)}
                placeholder="Search department or HOD..."
                aria-label="Search departments"
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#0D1526] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-slate-700/90 rounded-lg focus:outline-none focus:border-blue-500 dark:focus:border-blue-400"
              />
            </div>

            <select
              aria-label="Filter by audit status"
              value={deptStatusFilter}
              onChange={(e) => setDeptStatusFilter(e.target.value)}
              className="px-2.5 py-1.5 text-xs bg-slate-50 dark:bg-[#0D1526] text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700/90 rounded-lg focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="All">All Statuses</option>
              <option value="Approved">Approved</option>
              <option value="Pending Review">Pending Review</option>
              <option value="In Progress">In Progress</option>
              <option value="Action Required">Action Required</option>
            </select>

            <div className="inline-flex items-center p-0.5 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg">
              {(
                [
                  ['all', 'All'],
                  ['ready', `≥${settings.readinessThreshold}%`],
                  ['focus', `<${settings.readinessThreshold}%`],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDeptReadinessFilter(k)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors tabular-nums ${
                    deptReadinessFilter === k
                      ? 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={handleExportDepartments}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0D1526] border border-slate-200 dark:border-slate-700/90 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        <div className="overflow-x-auto -mx-5 sm:-mx-6 px-5 sm:px-6">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <th className="py-3 pr-4">
                  <button
                    type="button"
                    onClick={() => handleSort('department')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Department Name</span>
                    {renderSortIcon('department')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('naacReadiness')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>NAAC Progress</span>
                    {renderSortIcon('naacReadiness')}
                  </button>
                </th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('nbaReadiness')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>NBA Progress</span>
                    {renderSortIcon('nbaReadiness')}
                  </button>
                </th>
                <th className="py-3 px-3">Academic Audit Status</th>
                <th className="py-3 px-3">
                  <button
                    type="button"
                    onClick={() => handleSort('researchScore')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer"
                  >
                    <span>Research Performance</span>
                    {renderSortIcon('researchScore')}
                  </button>
                </th>
                <th className="py-3 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('overallQuality')}
                    className="inline-flex items-center gap-1.5 hover:text-slate-900 dark:hover:text-white cursor-pointer ml-auto"
                  >
                    <span>Overall Quality Score</span>
                    {renderSortIcon('overallQuality')}
                  </button>
                </th>
                <th className="py-3 pl-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
              {filteredDepartmentRows.map(({ item, auditStatus, researchScore, researchDetail, overallQuality }) => (
                <tr
                  key={item.id}
                  className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                >
                  <td className="py-3.5 pr-4">
                    <p className="font-semibold text-slate-900 dark:text-slate-100">
                      <span className="font-mono text-blue-600 dark:text-blue-400 mr-2">
                        {item.code}
                      </span>
                      {item.department}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {item.hod} · Docs {item.docsSubmitted}/{item.docsRequired} · {item.openGaps}{' '}
                      open gap{item.openGaps === 1 ? '' : 's'}
                    </p>
                  </td>
                  <td className="py-3.5 px-3 w-36">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {item.naacReadiness}%
                      </span>
                    </div>
                    <ProgressBar
                      value={item.naacReadiness}
                      tone={item.naacReadiness >= settings.readinessThreshold ? 'emerald' : 'blue'}
                    />
                  </td>
                  <td className="py-3.5 px-3 w-36">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                        {item.nbaReadiness}%
                      </span>
                    </div>
                    <ProgressBar
                      value={item.nbaReadiness}
                      tone={item.nbaReadiness >= settings.readinessThreshold ? 'blue' : 'amber'}
                    />
                  </td>
                  <td className="py-3.5 px-3">
                    <span className={`font-medium ${getStatusColorClass(auditStatus)}`}>
                      {auditStatus}
                    </span>
                  </td>
                  <td className="py-3.5 px-3">
                    {researchScore !== null ? (
                      <div>
                        <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 tabular-nums">
                          {researchScore}/100
                        </span>
                        {researchDetail && (
                          <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[190px]">
                            {researchDetail}
                          </p>
                        )}
                      </div>
                    ) : (
                      <span className="text-[11px] text-slate-400 dark:text-slate-500">
                        No data available
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-3 text-right">
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        overallQuality >= 90
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : overallQuality >= settings.readinessThreshold
                          ? 'text-blue-600 dark:text-blue-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {overallQuality}%
                    </span>
                  </td>
                  <td className="py-3.5 pl-3 text-right">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveModule('department-accreditation');
                        showToast(`Opened ${item.department} accreditation scorecard`, 'info');
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-blue-950/60 rounded-md transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>View Details</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
              {filteredDepartmentRows.length === 0 && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-xs text-slate-500 dark:text-slate-400"
                  >
                    No departments match your current search or filter criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* 8. Quick Actions */}
      <section aria-label="Quick Actions" className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900 dark:text-white">Quick Actions</h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Direct shortcuts into existing accreditation workflows and submission forms
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickActions.map((qa) => {
            const Icon = qa.icon;
            return (
              <button
                key={qa.label}
                type="button"
                onClick={qa.onClick}
                className="group text-left bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 hover:border-blue-300 dark:hover:border-blue-500/60 rounded-xl p-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none hover:shadow-[0_4px_12px_rgba(37,99,235,0.08)] dark:hover:bg-[#152238] transition-all cursor-pointer flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                      {qa.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                      {qa.description}
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 dark:text-slate-600 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};

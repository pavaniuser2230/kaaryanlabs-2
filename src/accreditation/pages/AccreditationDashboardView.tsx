import React, { useMemo, useState } from 'react';
import { Bar, Doughnut, Line, Radar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import { ArrowRight, Check, Download, UploadCloud } from 'lucide-react';
import '../../iqac/utils/chartSetup';
import { getCartesianOptions, getChartPalette } from '../../iqac/utils/chartSetup';
import { exportToCSV, getStatusColorClass } from '../../iqac/utils/exportUtils';
import { PageHeader, ProgressBar } from '../../iqac/components/SharedUI';
import { useTheme } from '../../context/ThemeContext';
import { useAccreditation } from '../context/AccreditationContext';
import type { AccreditationModuleId } from '../types';

export const AccreditationDashboardView: React.FC<{
  onOpenModal: (modal: 'upload' | 'gap' | 'action-plan' | 'milestone') => void;
}> = ({ onOpenModal }) => {
  const {
    cycle,
    setActiveModule,
    bodies,
    naacItems,
    nbaItems,
    deptAccreditation,
    complianceItems,
    evidenceDocs,
    gaps,
    actionPlans,
    timeline,
    activities,
    updateEvidenceStatus,
    updateActionPlanProgress,
    showToast,
  } = useAccreditation();
  const { isDark } = useTheme();

  const chartPalette = useMemo(() => getChartPalette(isDark), [isDark]);
  const cartesianOptions = useMemo(() => getCartesianOptions(isDark), [isDark]);

  const [overviewTab, setOverviewTab] = useState<'trend' | 'frameworks'>('trend');
  const [deptFilter, setDeptFilter] = useState<'all' | 'ready' | 'focus'>('all');

  const cycleShift = cycle === '2025-26' ? 0 : cycle === '2024-25' ? -3.8 : -7.9;

  const naacProgress = useMemo(() => {
    const avg = naacItems.reduce((s, c) => s + c.completion, 0) / naacItems.length;
    return Number(Math.max(55, Math.min(100, avg + cycleShift)).toFixed(1));
  }, [naacItems, cycleShift]);

  const nbaProgress = useMemo(() => {
    const avg = nbaItems.reduce((s, p) => s + p.sarProgress, 0) / nbaItems.length;
    return Number(Math.max(55, Math.min(100, avg + cycleShift)).toFixed(1));
  }, [nbaItems, cycleShift]);

  const criteriaCompletion = useMemo(() => {
    const verified = naacItems.reduce((s, c) => s + c.verifiedMetrics, 0);
    const total = naacItems.reduce((s, c) => s + c.totalMetrics, 0);
    const pct = total > 0 ? (verified / total) * 100 : 87.8;
    return Number(Math.max(55, Math.min(100, pct + cycleShift * 0.6)).toFixed(1));
  }, [naacItems, cycleShift]);

  const pendingDocsCount = useMemo(
    () => evidenceDocs.filter((d) => d.status !== 'Verified').length,
    [evidenceDocs]
  );

  const complianceAvg = useMemo(
    () =>
      Number(
        (
          complianceItems.reduce((s, c) => s + c.compliancePct, 0) /
          complianceItems.length
        ).toFixed(1)
      ),
    [complianceItems]
  );

  const upcomingDeadlines = useMemo(
    () => timeline.filter((t) => t.phase !== 'Completed'),
    [timeline]
  );

  const readyDepts = useMemo(
    () => deptAccreditation.filter((d) => d.naacReadiness >= 85).length,
    [deptAccreditation]
  );

  const readinessComposite = useMemo(
    () => Number(((naacProgress + nbaProgress + complianceAvg + 91.0) / 4).toFixed(1)),
    [naacProgress, nbaProgress, complianceAvg]
  );

  // 8 Required Key KPI Cards
  const kpiCards: {
    label: string;
    value: string;
    meta: string;
    target: AccreditationModuleId;
    accent?: boolean;
  }[] = [
    {
      label: 'Active Accreditation Processes',
      value: String(bodies.length),
      meta: 'NAAC, NBA, NIRF, UGC & ISO',
      target: 'accreditation-setup',
    },
    {
      label: 'NAAC Accreditation Progress',
      value: `${naacProgress}%`,
      meta: 'Cycle 3 · Est. CGPA 3.55 (A+)',
      target: 'naac',
      accent: true,
    },
    {
      label: 'NBA Accreditation Progress',
      value: `${nbaProgress}%`,
      meta: '6 Tier-I Engineering Programs',
      target: 'nba',
      accent: true,
    },
    {
      label: 'Criteria Completion Percentage',
      value: `${criteriaCompletion}%`,
      meta: `${naacItems.reduce((s, c) => s + c.verifiedMetrics, 0)} / ${naacItems.reduce((s, c) => s + c.totalMetrics, 0)} NAAC metrics verified`,
      target: 'criteria',
    },
    {
      label: 'Pending Documents',
      value: String(pendingDocsCount),
      meta: 'DVV & SAR evidence queue',
      target: 'evidence-repository',
    },
    {
      label: 'Compliance Status',
      value: `${complianceAvg}%`,
      meta: 'UGC, AICTE, NAAC & AISHE',
      target: 'compliance',
    },
    {
      label: 'Upcoming Accreditation Deadlines',
      value: String(upcomingDeadlines.length),
      meta: `Next due in ${upcomingDeadlines[0]?.daysLeft ?? 11} days`,
      target: 'timeline',
    },
    {
      label: 'Department Assessment Status',
      value: `${readyDepts} / ${deptAccreditation.length}`,
      meta: `${Math.round((readyDepts / deptAccreditation.length) * 100)}% departments audit-ready`,
      target: 'department-accreditation',
    },
  ];

  // 1. Accreditation Progress Overview Chart
  const progressTrendData = useMemo(
    () => ({
      labels: ['Q1 (Apr)', 'Q2 (Jul)', 'Q3 (Oct)', 'Q4 (Dec)', 'Visit Target'],
      datasets: [
        {
          label: 'NAAC Cycle 3 (%)',
          data: [68, 75, 82, naacProgress, 96].map((v) =>
            Number(Math.max(45, v + cycleShift * 0.4).toFixed(1))
          ),
          borderColor: chartPalette.primary,
          backgroundColor: chartPalette.primarySoft,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
        },
        {
          label: 'NBA Tier-I (%)',
          data: [64, 71, 78, nbaProgress, 94].map((v) =>
            Number(Math.max(45, v + cycleShift * 0.4).toFixed(1))
          ),
          borderColor: chartPalette.teal,
          backgroundColor: 'transparent',
          tension: 0.35,
          pointRadius: 3.5,
        },
        {
          label: 'NIRF 2027 DCS (%)',
          data: [70, 78, 86, 91.0, 98].map((v) =>
            Number(Math.max(50, v + cycleShift * 0.3).toFixed(1))
          ),
          borderColor: chartPalette.sky,
          borderDash: [5, 4],
          backgroundColor: 'transparent',
          tension: 0.35,
          pointRadius: 3,
        },
      ],
    }),
    [naacProgress, nbaProgress, cycleShift, chartPalette]
  );

  const frameworkBarData = useMemo(
    () => ({
      labels: bodies.map((b) => b.body),
      datasets: [
        {
          label: 'Current Readiness (%)',
          data: bodies.map((b) => Math.max(55, Math.min(100, Number((b.progress + cycleShift).toFixed(1))))),
          backgroundColor: chartPalette.primary,
          borderRadius: 6,
          barThickness: 32,
        },
      ],
    }),
    [bodies, cycleShift, chartPalette]
  );

  // 2. NAAC Criteria-wise Progress Horizontal Bar
  const naacCriteriaChart = useMemo(
    () => ({
      labels: naacItems.map((c) => `${c.number}: ${c.title.split(' ')[0]}`),
      datasets: [
        {
          label: 'Completion %',
          data: naacItems.map((c) => Math.max(50, Math.min(100, Math.round(c.completion + cycleShift)))),
          backgroundColor: naacItems.map((c) => (c.completion >= 86 ? chartPalette.primary : chartPalette.barSoft)),
          borderRadius: 6,
          barThickness: 18,
        },
      ],
    }),
    [naacItems, cycleShift, chartPalette]
  );

  const horizontalOptions: ChartOptions<'bar'> = useMemo(
    () => ({
      indexAxis: 'y',
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: cartesianOptions.plugins.tooltip,
      },
      scales: {
        x: {
          max: 100,
          grid: { color: chartPalette.gridLine },
          border: { display: false },
          ticks: { color: chartPalette.tickText, font: { size: 11 }, callback: (v) => `${v}%` },
        },
        y: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: chartPalette.yTickStrong, font: { size: 11, weight: 500 } },
        },
      },
    }),
    [cartesianOptions, chartPalette]
  );

  // 3. NBA Program-wise Assessment
  const nbaChartData = useMemo(
    () => ({
      labels: nbaItems.map((p) => p.code),
      datasets: [
        {
          label: 'SAR Readiness (%)',
          data: nbaItems.map((p) => p.sarProgress),
          backgroundColor: chartPalette.primary,
          borderRadius: 5,
          barPercentage: 0.55,
        },
        {
          label: 'CO-PO Attainment (%)',
          data: nbaItems.map((p) => p.coPoScore),
          backgroundColor: chartPalette.barSecondary,
          borderRadius: 5,
          barPercentage: 0.55,
        },
      ],
    }),
    [nbaItems, chartPalette]
  );

  // 6. Documentation Completion Analytics (Doughnut)
  const docsAnalytics = useMemo(() => {
    const verified = evidenceDocs.filter((d) => d.status === 'Verified').length;
    const pending = evidenceDocs.filter((d) => d.status === 'Pending Review').length;
    const missing = evidenceDocs.filter((d) => d.status === 'Missing Evidence').length;
    return { verified, pending, missing };
  }, [evidenceDocs]);

  // 7. Accreditation Readiness Score (Radar)
  const readinessRadarData = useMemo(
    () => ({
      labels: ['NAAC SSR', 'NBA SAR', 'NIRF Data', 'Compliance', 'Evidence Vault', 'Peer Visit Prep'],
      datasets: [
        {
          label: `SPSU Readiness (${readinessComposite}%)`,
          data: [naacProgress, nbaProgress, 91, complianceAvg, 84, 78],
          borderColor: chartPalette.primary,
          backgroundColor: chartPalette.radarFill,
          pointBackgroundColor: chartPalette.primary,
          borderWidth: 2,
        },
        {
          label: 'Accreditation Target (85%)',
          data: [85, 85, 85, 85, 85, 85],
          borderColor: chartPalette.radarTarget,
          borderDash: [4, 4],
          backgroundColor: 'transparent',
          pointRadius: 2,
        },
      ],
    }),
    [naacProgress, nbaProgress, complianceAvg, readinessComposite, chartPalette]
  );

  const visibleDepts = useMemo(() => {
    if (deptFilter === 'ready') return deptAccreditation.filter((d) => d.naacReadiness >= 88);
    if (deptFilter === 'focus') return deptAccreditation.filter((d) => d.naacReadiness < 88);
    return deptAccreditation.slice(0, 6);
  }, [deptAccreditation, deptFilter]);

  const handleExportSummary = () => {
    exportToCSV(
      deptAccreditation.map((d) => ({
        Code: d.code,
        Department: d.department,
        HOD: d.hod,
        NAACReadiness: `${d.naacReadiness}%`,
        NBAReadiness: `${d.nbaReadiness}%`,
        DocsSubmitted: `${d.docsSubmitted}/${d.docsRequired}`,
        OpenGaps: d.openGaps,
        Compliance: `${d.complianceScore}%`,
        Status: d.status,
      })),
      `SPSU_Accreditation_Readiness_${cycle}.csv`
    );
    showToast('Accreditation readiness summary exported as CSV');
  };

  const cardSurface =
    'bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none transition-colors';

  return (
    <div className="space-y-6">
      <PageHeader
        title="Accreditation & Quality Dashboard"
        subtitle="Monitor accreditation progress, compliance, institutional performance, and documentation readiness."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportSummary}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700/90 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
              <span>Export Readiness Report</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenModal('upload')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-400 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload Evidence</span>
            </button>
          </>
        }
      />

      {/* 8 Interactive Key KPI Cards */}
      <section aria-label="Accreditation KPIs">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={() => setActiveModule(card.target)}
              className="group text-left bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 hover:border-blue-300 dark:hover:border-blue-500/60 rounded-xl px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none hover:shadow-[0_4px_12px_rgba(37,99,235,0.08)] dark:hover:bg-[#152238] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{card.label}</p>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 dark:text-slate-600 group-hover:text-blue-600 dark:group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
              <p
                className={`mt-2.5 text-2xl font-bold tracking-tight tabular-nums ${
                  card.accent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'
                }`}
              >
                {card.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 truncate">{card.meta}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Row 2: Accreditation Progress Overview + NAAC Criteria-wise Progress Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className={`xl:col-span-7 ${cardSurface}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Accreditation Progress Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Multi-framework readiness progression across NAAC, NBA, and NIRF · Cycle {cycle}
              </p>
            </div>
            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setOverviewTab('trend')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  overviewTab === 'trend'
                    ? 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                Quarterly Trend
              </button>
              <button
                type="button"
                onClick={() => setOverviewTab('frameworks')}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                  overviewTab === 'frameworks'
                    ? 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                By Framework
              </button>
            </div>
          </div>

          <div className="h-[265px]">
            {overviewTab === 'trend' ? (
              <Line
                data={progressTrendData}
                options={{
                  ...cartesianOptions,
                  scales: {
                    ...cartesianOptions.scales,
                    y: { ...cartesianOptions.scales.y, min: 55, max: 100 },
                  },
                }}
              />
            ) : (
              <Bar
                data={frameworkBarData}
                options={{
                  ...cartesianOptions,
                  scales: {
                    ...cartesianOptions.scales,
                    y: { ...cartesianOptions.scales.y, min: 55, max: 100 },
                  },
                }}
              />
            )}
          </div>
        </section>

        <section className={`xl:col-span-5 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                NAAC Criteria-wise Progress
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Verification completion across Criteria I–VII
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('naac')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              NAAC Details
            </button>
          </div>
          <div className="h-[265px]">
            <Bar data={naacCriteriaChart} options={horizontalOptions} />
          </div>
        </section>
      </div>

      {/* Row 3: NBA Program-wise Assessment + Department-wise Accreditation Status */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className={`xl:col-span-6 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                NBA Program-wise Assessment
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Tier-I SAR progress vs CO-PO attainment across 6 programs
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('nba')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              Inspect NBA
            </button>
          </div>
          <div className="h-[250px]">
            <Bar
              data={nbaChartData}
              options={{
                ...cartesianOptions,
                scales: {
                  ...cartesianOptions.scales,
                  y: { ...cartesianOptions.scales.y, min: 60, max: 100 },
                },
              }}
            />
          </div>
        </section>

        <section className={`xl:col-span-6 ${cardSurface}`}>
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Department-wise Accreditation Status
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                NAAC, NBA & evidence submission scorecard
              </p>
            </div>
            <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-[#0B1221] border border-transparent dark:border-slate-800 rounded-lg self-start sm:self-auto">
              {(
                [
                  ['all', 'Overview'],
                  ['ready', 'Ready'],
                  ['focus', 'Needs Focus'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setDeptFilter(k)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md cursor-pointer transition-colors ${
                    deptFilter === k
                      ? 'bg-white dark:bg-[#192844] text-slate-900 dark:text-white shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {visibleDepts.map((d) => (
              <div
                key={d.id}
                className="py-2.5 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                    <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">{d.code}</span>
                    {d.department}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Docs {d.docsSubmitted}/{d.docsRequired} · {d.openGaps} open gap
                    {d.openGaps === 1 ? '' : 's'}
                  </p>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right">
                    <p className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums">
                      {d.naacReadiness}%
                    </p>
                    <p className={`text-[11px] ${getStatusColorClass(d.status)}`}>{d.status}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-2 border-t border-slate-100 dark:border-slate-800/80 text-right">
            <button
              type="button"
              onClick={() => setActiveModule('department-accreditation')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              View all departments
            </button>
          </div>
        </section>
      </div>

      {/* Row 4: Compliance Tracking Overview + Documentation Completion Analytics + Accreditation Readiness Score */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className={cardSurface}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Compliance Tracking Overview
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Statutory regulatory alignment</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('compliance')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              Details
            </button>
          </div>
          <div className="space-y-3.5">
            {complianceItems.slice(0, 5).map((item) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-slate-800 dark:text-slate-200 truncate">
                    {item.authority} · {item.requirement}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 dark:text-white tabular-nums shrink-0">
                    {item.compliancePct}%
                  </span>
                </div>
                <ProgressBar
                  value={item.compliancePct}
                  tone={item.compliancePct >= 95 ? 'emerald' : 'blue'}
                />
              </div>
            ))}
          </div>
        </section>

        <section className={`${cardSurface} flex flex-col justify-between`}>
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                  Documentation Completion
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Evidence vault audit status</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('evidence-repository')}
                className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
              >
                Vault
              </button>
            </div>
            <div className="h-[210px] max-w-[240px] mx-auto">
              <Doughnut
                data={{
                  labels: ['Verified', 'Pending Review', 'Missing'],
                  datasets: [
                    {
                      data: [docsAnalytics.verified, docsAnalytics.pending, docsAnalytics.missing],
                      backgroundColor: [chartPalette.primary, chartPalette.barSoft, chartPalette.warningBar],
                      borderWidth: 0,
                    },
                  ],
                }}
                options={{
                  responsive: true,
                  maintainAspectRatio: false,
                  cutout: '66%',
                  plugins: {
                    tooltip: cartesianOptions.plugins.tooltip,
                    legend: {
                      position: 'bottom',
                      labels: {
                        boxWidth: 10,
                        usePointStyle: true,
                        padding: 12,
                        color: chartPalette.legendText,
                        font: { size: 11 },
                      },
                    },
                  },
                }}
              />
            </div>
          </div>
          <p className="text-xs text-center text-slate-500 dark:text-slate-400 mt-2 tabular-nums">
            {docsAnalytics.verified} verified · {docsAnalytics.pending} in review ·{' '}
            {docsAnalytics.missing} missing
          </p>
        </section>

        <section className={cardSurface}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Accreditation Readiness Score
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Composite index:{' '}
                <span className="font-mono font-bold text-blue-600 dark:text-blue-400">
                  {readinessComposite}%
                </span>
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('peer-team-visit')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              Visit Prep
            </button>
          </div>
          <div className="h-[230px]">
            <Radar
              data={readinessRadarData}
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
                    min: 50,
                    max: 100,
                    ticks: {
                      stepSize: 25,
                      backdropColor: 'transparent',
                      color: chartPalette.tickText,
                      font: { size: 10 },
                    },
                    grid: { color: chartPalette.radarGrid },
                    angleLines: { color: chartPalette.radarAngleLines },
                    pointLabels: { color: chartPalette.radarPointLabels, font: { size: 10 } },
                  },
                },
              }}
            />
          </div>
        </section>
      </div>

      {/* Row 5: Pending Evidence & Documents + Upcoming Accreditation Deadlines */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className={`xl:col-span-7 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Pending Evidence & Documents
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Verify pending uploads or resolve missing criterion annexures
              </p>
            </div>
            <button
              type="button"
              onClick={() => onOpenModal('upload')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              Upload File
            </button>
          </div>

          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {evidenceDocs
              .filter((d) => d.status !== 'Verified')
              .slice(0, 5)
              .map((doc) => (
                <div
                  key={doc.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                      <span className="font-mono text-blue-600 dark:text-blue-400 mr-1.5">{doc.code}</span>
                      {doc.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {doc.framework} · {doc.criterionRef} · {doc.department} · {doc.fileName}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`text-xs ${
                        doc.status === 'Missing Evidence'
                          ? 'text-rose-700 dark:text-rose-400 font-medium'
                          : 'text-amber-700 dark:text-amber-400 font-medium'
                      }`}
                    >
                      {doc.status}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateEvidenceStatus(doc.id, 'Verified')}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-md cursor-pointer transition-colors"
                    >
                      <Check className="w-3 h-3" />
                      <span>Verify</span>
                    </button>
                  </div>
                </div>
              ))}
            {evidenceDocs.filter((d) => d.status !== 'Verified').length === 0 && (
              <p className="py-6 text-xs text-slate-500 dark:text-slate-400 text-center">
                All indexed evidence documents are verified.
              </p>
            )}
          </div>
        </section>

        <section className={`xl:col-span-5 ${cardSurface}`}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Upcoming Accreditation Deadlines
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Statutory portal freeze & visit dates</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('timeline')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              Full Timeline
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {upcomingDeadlines.slice(0, 5).map((item) => (
              <div key={item.id} className="py-3 flex items-start justify-between gap-3 text-xs">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] font-semibold text-blue-600 dark:text-blue-400">
                    {item.framework} · {item.date}
                  </p>
                  <p className="font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{item.title}</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">{item.deliverable}</p>
                </div>
                <span
                  className={`font-mono text-xs font-semibold tabular-nums shrink-0 ${
                    item.daysLeft <= 15
                      ? 'text-rose-700 dark:text-rose-400'
                      : 'text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {item.daysLeft}d
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Row 6: Gap Analysis Summary + Action Plan Progress + Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className={cardSurface}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Gap Analysis Summary</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Priority criteria shortfalls</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('gap-analysis')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              Inspect Gaps
            </button>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {gaps.slice(0, 4).map((g) => (
              <div key={g.id} className="py-3 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                    {g.framework} · {g.criterion}
                  </span>
                  <span
                    className={`font-semibold ${
                      g.severity === 'High'
                        ? 'text-rose-700 dark:text-rose-400'
                        : g.severity === 'Medium'
                        ? 'text-amber-700 dark:text-amber-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {g.severity} · {g.scoreImpact}
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{g.gapDescription}</p>
              </div>
            ))}
          </div>
        </section>

        <section className={cardSurface}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Action Plan Progress</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Active corrective execution</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('action-plan')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              All Plans
            </button>
          </div>
          <div className="space-y-4">
            {actionPlans.slice(0, 4).map((plan) => (
              <div key={plan.id} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-slate-900 dark:text-slate-100 truncate">{plan.title}</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums shrink-0">
                    {plan.progress}%
                  </span>
                </div>
                <ProgressBar
                  value={plan.progress}
                  tone={plan.progress >= 90 ? 'emerald' : 'blue'}
                />
                <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                  <span>
                    {plan.department} · Due {plan.dueDate}
                  </span>
                  {plan.progress < 100 && (
                    <button
                      type="button"
                      onClick={() => updateActionPlanProgress(plan.id, Math.min(100, plan.progress + 15))}
                      className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 font-medium cursor-pointer"
                    >
                      +15%
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className={cardSurface}>
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">Recent Activities</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">Live institutional audit trail</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('notifications')}
              className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
            >
              Alerts
            </button>
          </div>
          <ol className="divide-y divide-slate-100 dark:divide-slate-800/80">
            {activities.slice(0, 5).map((act) => (
              <li key={act.id} className="py-3 first:pt-0 last:pb-0 text-xs">
                <p className="font-medium text-slate-900 dark:text-slate-100 leading-snug">{act.action}</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                  {act.actor} · {act.unit} · {act.timestamp}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
};

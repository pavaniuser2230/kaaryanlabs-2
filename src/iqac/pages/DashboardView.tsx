import React, { useMemo, useState } from 'react';
import { Bar, Doughnut, Line, Radar } from 'react-chartjs-2';
import type { ChartOptions } from 'chart.js';
import {
  ArrowRight,
  CalendarDays,
  Check,
  Download,
  RotateCcw,
} from 'lucide-react';
import '../utils/chartSetup';
import { CHART_PALETTE, baseCartesianOptions } from '../utils/chartSetup';
import { useIQAC } from '../context/IQACContext';
import { PageHeader, ProgressBar } from '../components/SharedUI';
import { exportToCSV, getStatusColorClass } from '../utils/exportUtils';
import type { IQACModuleId } from '../types';

export const DashboardView: React.FC<{
  onOpenQuickAction: (action: 'initiative' | 'meeting' | 'document') => void;
}> = ({ onOpenQuickAction }) => {
  const {
    academicYear,
    setActiveModule,
    naacCriteria,
    nbaPrograms,
    aqarSections,
    ssrMetrics,
    academicAudits,
    departmentReports,
    fdpRecords,
    feedbackCycles,
    qualityInitiatives,
    meetings,
    pendingApprovals,
    activities,
    handleApprovalDecision,
    showToast,
  } = useIQAC();

  const [accredChartView, setAccredChartView] = useState<'trend' | 'split'>('trend');
  const [deptFilter, setDeptFilter] = useState<'all' | 'top' | 'attention'>('all');

  // Academic Year variance factor so switching AY dynamically updates analytics
  const yearOffset = academicYear === '2025-26' ? 0 : academicYear === '2024-25' ? -4.2 : -8.6;

  const avgNAAC = useMemo(() => {
    const raw =
      naacCriteria.reduce((acc, c) => acc + c.completion, 0) / naacCriteria.length;
    return Number(Math.max(55, Math.min(100, raw + yearOffset)).toFixed(1));
  }, [naacCriteria, yearOffset]);

  const pendingAQARCount = useMemo(
    () => aqarSections.filter((s) => s.status !== 'Approved' && s.status !== 'Completed').length,
    [aqarSections]
  );

  const activeInitiativesCount = useMemo(
    () =>
      qualityInitiatives.filter((q) => q.status !== 'Completed' && q.status !== 'Approved')
        .length + 29,
    [qualityInitiatives]
  );

  const feedbackCompletionPct = useMemo(() => {
    const enrolled = feedbackCycles.reduce((s, c) => s + c.enrolled, 0);
    const responses = feedbackCycles.reduce((s, c) => s + c.responses, 0);
    const base = enrolled > 0 ? (responses / enrolled) * 100 : 91.4;
    return Number(Math.max(70, Math.min(99, base + yearOffset * 0.4)).toFixed(1));
  }, [feedbackCycles, yearOffset]);

  const accreditationOverall = useMemo(() => {
    const nbaAvg =
      nbaPrograms.reduce((s, p) => s + p.sarCompletion, 0) / nbaPrograms.length;
    return Number(Math.max(60, Math.min(99, (avgNAAC + nbaAvg) / 2)).toFixed(1));
  }, [avgNAAC, nbaPrograms]);

  const pendingReportsCount = useMemo(
    () =>
      departmentReports.filter(
        (r) => r.status === 'Pending Review' || r.status === 'Revision Needed'
      ).length,
    [departmentReports]
  );

  const kpiCards: {
    label: string;
    value: string;
    meta: string;
    target: IQACModuleId;
    accent?: boolean;
  }[] = [
    {
      label: 'Total Departments',
      value: '18',
      meta: '100% IQAC coordinators mapped',
      target: 'department-reports',
    },
    {
      label: 'Active Quality Initiatives',
      value: String(activeInitiativesCount),
      meta: `${qualityInitiatives.length} strategic priority tracks`,
      target: 'quality-initiatives',
    },
    {
      label: 'NAAC Criteria Completion',
      value: `${avgNAAC}%`,
      meta: 'Cycle 3 · 7 Criteria verified',
      target: 'naac',
      accent: true,
    },
    {
      label: 'Pending AQAR Activities',
      value: String(pendingAQARCount),
      meta: 'Submission window: Dec 31',
      target: 'aqar',
    },
    {
      label: 'Faculty Development Programs',
      value: String(fdpRecords.length + 34),
      meta: '1,180 faculty certifications',
      target: 'fdp',
    },
    {
      label: 'Student Feedback Completion',
      value: `${feedbackCompletionPct}%`,
      meta: '11,420 responses collected',
      target: 'student-feedback',
    },
    {
      label: 'Accreditation Progress',
      value: `${accreditationOverall}%`,
      meta: 'NAAC A+ target · 6 NBA Tier-I',
      target: 'nba',
      accent: true,
    },
    {
      label: 'Pending Quality Reports',
      value: String(pendingReportsCount),
      meta: 'Awaiting IQAC director sign-off',
      target: 'department-reports',
    },
  ];

  // 1. Accreditation Progress Trend Data
  const accredTrendData = useMemo(
    () => ({
      labels: ['Q1 (Apr)', 'Q2 (Jul)', 'Q3 (Oct)', 'Q4 (Dec)', 'Target (Mar)'],
      datasets: [
        {
          label: 'NAAC Cycle 3 Readiness (%)',
          data: [66, 73, 80, avgNAAC, 96].map((v) => Number(Math.max(45, v + yearOffset * 0.5).toFixed(1))),
          borderColor: CHART_PALETTE.primary,
          backgroundColor: CHART_PALETTE.primarySoft,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: CHART_PALETTE.primary,
        },
        {
          label: 'NBA Tier-I SAR Readiness (%)',
          data: [62, 70, 79, 87.5, 95].map((v) => Number(Math.max(45, v + yearOffset * 0.5).toFixed(1))),
          borderColor: CHART_PALETTE.sky,
          backgroundColor: 'rgba(96, 165, 250, 0.08)',
          fill: false,
          borderDash: [5, 4],
          tension: 0.35,
          pointRadius: 3.5,
          pointBackgroundColor: CHART_PALETTE.sky,
        },
      ],
    }),
    [avgNAAC, yearOffset]
  );

  const accredDoughnutData = useMemo(
    () => ({
      labels: ['Verified Metrics', 'Under DVV / Review', 'Drafting Pending'],
      datasets: [
        {
          data: [62, 18, 12],
          backgroundColor: [CHART_PALETTE.primary, CHART_PALETTE.sky, '#E2E8F0'],
          borderWidth: 0,
          hoverOffset: 4,
        },
      ],
    }),
    []
  );

  // 2. NAAC Criteria-wise Progress (Horizontal Bar)
  const naacCriteriaChartData = useMemo(
    () => ({
      labels: naacCriteria.map((c) => `${c.number}: ${c.title.split(' ')[0]}`),
      datasets: [
        {
          label: 'Completion (%)',
          data: naacCriteria.map((c) => Math.max(45, Math.min(100, Math.round(c.completion + yearOffset)))),
          backgroundColor: naacCriteria.map((c) =>
            c.completion >= 85 ? CHART_PALETTE.primary : '#60A5FA'
          ),
          borderRadius: 6,
          barThickness: 18,
        },
      ],
    }),
    [naacCriteria, yearOffset]
  );

  const horizontalBarOptions: ChartOptions<'bar'> = {
    indexAxis: 'y',
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: { display: false },
      tooltip: baseCartesianOptions.plugins?.tooltip,
    },
    scales: {
      x: {
        max: 100,
        grid: { color: '#EDF2F7' },
        border: { display: false },
        ticks: { color: '#64748B', font: { size: 11 }, callback: (v) => `${v}%` },
      },
      y: {
        grid: { display: false },
        border: { display: false },
        ticks: { color: '#334155', font: { size: 11, weight: 500 } },
      },
    },
  };

  // 3. Department-wise Quality Performance
  const filteredDepts = useMemo(() => {
    if (deptFilter === 'top') {
      return [...departmentReports].sort((a, b) => b.qualityIndex - a.qualityIndex).slice(0, 6);
    }
    if (deptFilter === 'attention') {
      return [...departmentReports].sort((a, b) => a.qualityIndex - b.qualityIndex).slice(0, 6);
    }
    return departmentReports.slice(0, 8);
  }, [departmentReports, deptFilter]);

  const deptChartData = useMemo(
    () => ({
      labels: filteredDepts.map((d) => d.code),
      datasets: [
        {
          label: 'Quality Index',
          data: filteredDepts.map((d) => d.qualityIndex),
          backgroundColor: CHART_PALETTE.primary,
          borderRadius: 6,
          barPercentage: 0.55,
        },
        {
          label: 'CO Attainment %',
          data: filteredDepts.map((d) => d.coAttainment),
          backgroundColor: '#93C5FD',
          borderRadius: 6,
          barPercentage: 0.55,
        },
      ],
    }),
    [filteredDepts]
  );

  // 10. Faculty Development Analytics
  const fdpAnalyticsData = useMemo(
    () => ({
      labels: ['Odd 24', 'Even 24', 'Odd 25', 'Even 25', 'Odd 26'],
      datasets: [
        {
          label: 'FDPs & STTPs Conducted',
          data: [14, 17, 19, 22, 24],
          backgroundColor: CHART_PALETTE.primary,
          borderRadius: 5,
          barThickness: 18,
        },
        {
          label: 'Faculty Certified (×10)',
          data: [28, 34, 41, 49, 58],
          backgroundColor: '#BFDBFE',
          borderRadius: 5,
          barThickness: 18,
        },
      ],
    }),
    []
  );

  // 11. Student Feedback Radar Analytics
  const feedbackRadarData = useMemo(
    () => ({
      labels: [
        'Teaching Effectiveness',
        'Curriculum Relevance',
        'Lab & ICT Infra',
        'Faculty Mentoring',
        'Assessment Fairness',
      ],
      datasets: [
        {
          label: `AY ${academicYear} (out of 5)`,
          data: [4.46, 4.35, 4.48, 4.24, 4.38].map((v) =>
            Number(Math.max(3.4, v + yearOffset * 0.03).toFixed(2))
          ),
          borderColor: CHART_PALETTE.primary,
          backgroundColor: 'rgba(37, 99, 235, 0.16)',
          pointBackgroundColor: CHART_PALETTE.primary,
          borderWidth: 2,
        },
        {
          label: 'NAAC Benchmark (4.0)',
          data: [4.0, 4.0, 4.0, 4.0, 4.0],
          borderColor: '#94A3B8',
          backgroundColor: 'transparent',
          borderDash: [4, 4],
          pointRadius: 2,
          borderWidth: 1.5,
        },
      ],
    }),
    [academicYear, yearOffset]
  );

  const radarOptions: ChartOptions<'radar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom',
        labels: { boxWidth: 10, usePointStyle: true, font: { size: 11 } },
      },
    },
    scales: {
      r: {
        min: 3.0,
        max: 5.0,
        ticks: { stepSize: 0.5, backdropColor: 'transparent', font: { size: 10 }, color: '#64748B' },
        grid: { color: '#E2E8F0' },
        angleLines: { color: '#E2E8F0' },
        pointLabels: { color: '#334155', font: { size: 11, weight: 500 } },
      },
    },
  };

  // 12. Quality Improvement Trends (5-Year)
  const improvementTrendData = useMemo(
    () => ({
      labels: ['2021-22', '2022-23', '2023-24', '2024-25', '2025-26'],
      datasets: [
        {
          label: 'Institutional Quality Score',
          data: [74.2, 78.6, 82.1, 86.4, 89.8],
          borderColor: CHART_PALETTE.primary,
          backgroundColor: 'rgba(37, 99, 235, 0.1)',
          fill: true,
          tension: 0.35,
          pointRadius: 3.5,
        },
        {
          label: 'CO-PO Attainment (%)',
          data: [68.4, 72.0, 75.5, 79.1, 81.8],
          borderColor: '#0D9488',
          backgroundColor: 'transparent',
          tension: 0.35,
          pointRadius: 3.5,
        },
        {
          label: 'Placement & Higher Ed (%)',
          data: [81.0, 84.2, 86.8, 89.4, 91.2],
          borderColor: '#6366F1',
          backgroundColor: 'transparent',
          tension: 0.35,
          pointRadius: 3.5,
        },
      ],
    }),
    []
  );

  const ssrBreakdown = useMemo(() => {
    const verified = ssrMetrics.filter((m) => m.dvvStatus === 'Verified').length;
    const submitted = ssrMetrics.filter((m) => m.dvvStatus === 'Submitted').length;
    const clarification = ssrMetrics.filter((m) => m.dvvStatus === 'Clarification Raised').length;
    const drafting = ssrMetrics.filter((m) => m.dvvStatus === 'Drafting').length;
    return { verified, submitted, clarification, drafting, total: ssrMetrics.length };
  }, [ssrMetrics]);

  const upcomingMeetings = useMemo(
    () => meetings.filter((m) => m.status === 'Upcoming'),
    [meetings]
  );

  const handleExportDashboard = () => {
    exportToCSV(
      departmentReports.map((d) => ({
        Department: d.department,
        Code: d.code,
        HOD: d.hod,
        QualityIndex: d.qualityIndex,
        AuditScore: d.auditScore,
        COAttainment: d.coAttainment,
        FeedbackRate: d.feedbackRate,
        Status: d.status,
      })),
      `Kaaryan_IQAC_Executive_Summary_${academicYear}.csv`
    );
    showToast('Executive IQAC summary exported as CSV');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <PageHeader
        title="IQAC Dashboard"
        subtitle="Monitor institutional quality, accreditation readiness, academic excellence, and continuous improvement."
        actions={
          <>
            <button
              type="button"
              onClick={handleExportDashboard}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Download className="w-3.5 h-3.5 text-slate-500" />
              <span>Export Summary</span>
            </button>
            <button
              type="button"
              onClick={() => onOpenQuickAction('meeting')}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Schedule IQAC Meet</span>
            </button>
          </>
        }
      />

      {/* 8 Main KPI Cards */}
      <section aria-label="Key Performance Indicators">
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {kpiCards.map((card) => (
            <button
              key={card.label}
              type="button"
              onClick={() => setActiveModule(card.target)}
              className="group text-left bg-white border border-slate-200/90 hover:border-blue-300 rounded-xl px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] hover:shadow-[0_4px_12px_rgba(37,99,235,0.08)] transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-medium text-slate-500 truncate">{card.label}</p>
                <ArrowRight className="w-3.5 h-3.5 text-slate-300 group-hover:text-blue-600 group-hover:translate-x-0.5 transition-all shrink-0" />
              </div>
              <p
                className={`mt-2.5 text-2xl font-bold tracking-tight tabular-nums ${
                  card.accent ? 'text-blue-600' : 'text-slate-900'
                }`}
              >
                {card.value}
              </p>
              <p className="mt-1.5 text-xs text-slate-500 truncate">{card.meta}</p>
            </button>
          ))}
        </div>
      </section>

      {/* Row 2: Accreditation Progress Charts + NAAC Criteria-wise Progress */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Accreditation Progress Overview
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                NAAC Cycle 3 & NBA Tier-I quarterly compliance trajectory · AY {academicYear}
              </p>
            </div>
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
              <button
                type="button"
                onClick={() => setAccredChartView('trend')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  accredChartView === 'trend'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Quarterly Trend
              </button>
              <button
                type="button"
                onClick={() => setAccredChartView('split')}
                className={`px-3 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                  accredChartView === 'split'
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Metric Split
              </button>
            </div>
          </div>

          <div className="h-[270px]">
            {accredChartView === 'trend' ? (
              <Line
                data={accredTrendData}
                options={{
                  ...baseCartesianOptions,
                  scales: {
                    ...baseCartesianOptions.scales,
                    y: {
                      ...baseCartesianOptions.scales?.y,
                      min: 50,
                      max: 100,
                      ticks: {
                        color: '#64748B',
                        font: { size: 11 },
                        callback: (val) => `${val}%`,
                      },
                    },
                  },
                }}
              />
            ) : (
              <div className="h-full max-w-[280px] mx-auto">
                <Doughnut
                  data={accredDoughnutData}
                  options={{
                    responsive: true,
                    maintainAspectRatio: false,
                    cutout: '66%',
                    plugins: {
                      legend: {
                        position: 'bottom',
                        labels: { boxWidth: 10, usePointStyle: true, padding: 14, font: { size: 12 } },
                      },
                    },
                  }}
                />
              </div>
            )}
          </div>
        </section>

        <section className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                NAAC Criteria-wise Progress
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Weighted readiness across Criteria I–VII
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('naac')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 whitespace-nowrap cursor-pointer"
            >
              Inspect NAAC
            </button>
          </div>
          <div className="h-[270px]">
            <Bar data={naacCriteriaChartData} options={horizontalBarOptions} />
          </div>
        </section>
      </div>

      {/* Row 3: Department-wise Quality Performance + Academic Audit Overview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Department-wise Quality Performance
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Composite quality score vs Course Outcome attainment
              </p>
            </div>
            <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg self-start sm:self-auto">
              {(
                [
                  ['all', 'All Depts'],
                  ['top', 'Top 6'],
                  ['attention', 'Needs Focus'],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setDeptFilter(key)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer ${
                    deptFilter === key
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          <div className="h-[250px]">
            <Bar
              data={deptChartData}
              options={{
                ...baseCartesianOptions,
                scales: {
                  ...baseCartesianOptions.scales,
                  y: {
                    ...baseCartesianOptions.scales?.y,
                    min: 60,
                    max: 100,
                  },
                },
              }}
            />
          </div>
        </section>

        {/* Academic Audit Overview */}
        <section className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Academic Audit Overview
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Internal AAA & External Peer Audit status
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('academic-audit')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                All Audits
              </button>
            </div>

            <div className="grid grid-cols-3 gap-3 py-3 border-y border-slate-100 mb-4">
              <div>
                <p className="text-[11px] text-slate-500">Avg AAA Score</p>
                <p className="text-lg font-bold text-slate-900 tabular-nums mt-0.5">87.3%</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Findings Closed</p>
                <p className="text-lg font-bold text-emerald-700 tabular-nums mt-0.5">32 / 41</p>
              </div>
              <div>
                <p className="text-[11px] text-slate-500">Scheduled</p>
                <p className="text-lg font-bold text-blue-600 tabular-nums mt-0.5">
                  {academicAudits.filter((a) => a.status === 'Scheduled').length}
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {academicAudits.slice(0, 4).map((audit) => (
                <div
                  key={audit.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900 truncate">{audit.department}</p>
                    <p className="text-slate-500 truncate mt-0.5">
                      {audit.auditType} · {audit.auditDate}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="font-mono font-semibold text-slate-900 tabular-nums">
                      {audit.score}/100
                    </p>
                    <p className={`text-[11px] mt-0.5 ${getStatusColorClass(audit.status)}`}>
                      {audit.status}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>

      {/* Row 4: AQAR Submission Status + SSR Documentation Status + Upcoming IQAC Meetings */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AQAR Submission Status */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">AQAR Submission Status</h2>
              <p className="text-xs text-slate-500 mt-0.5">AY {academicYear} readiness tracker</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('aqar')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Manage
            </button>
          </div>
          <div className="space-y-3.5">
            {aqarSections.slice(0, 5).map((sec) => (
              <div key={sec.id} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs gap-2">
                  <span className="font-medium text-slate-800 truncate">
                    {sec.criterion} · {sec.title}
                  </span>
                  <span className="font-mono text-slate-700 tabular-nums shrink-0">
                    {sec.completion}%
                  </span>
                </div>
                <ProgressBar
                  value={sec.completion}
                  tone={
                    sec.completion >= 90
                      ? 'emerald'
                      : sec.completion >= 75
                      ? 'blue'
                      : 'amber'
                  }
                />
              </div>
            ))}
          </div>
        </section>

        {/* SSR Documentation Status */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  SSR Documentation Status
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Cycle 3 IIQA, QnM/QlM & DVV status
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('ssr')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Open SSR
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <p className="text-[11px] text-slate-500">DVV Verified</p>
                <p className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
                  {ssrBreakdown.verified}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-100">
                <p className="text-[11px] text-slate-500">Clarifications Open</p>
                <p className="text-xl font-bold text-amber-700 tabular-nums mt-1">
                  {ssrBreakdown.clarification}
                </p>
              </div>
            </div>

            <div className="divide-y divide-slate-100">
              {ssrMetrics.slice(0, 3).map((item) => (
                <div key={item.id} className="py-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-semibold text-slate-900">
                      {item.metricCode}
                    </span>
                    <span className={getStatusColorClass(item.dvvStatus)}>
                      {item.dvvStatus}
                    </span>
                  </div>
                  <p className="text-slate-600 truncate mt-0.5">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Upcoming IQAC Meetings */}
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2 mb-4">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Upcoming IQAC Meetings
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Statutory reviews & NBA briefings
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveModule('meetings')}
                className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
              >
                Calendar
              </button>
            </div>

            <div className="space-y-4">
              {upcomingMeetings.map((mtg) => (
                <div
                  key={mtg.id}
                  className="pb-4 border-b border-slate-100 last:border-b-0 last:pb-0"
                >
                  <p className="text-[11px] font-mono text-blue-600 font-medium">
                    {mtg.date} · {mtg.time}
                  </p>
                  <p className="text-xs font-semibold text-slate-900 mt-1 leading-snug">
                    {mtg.title}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {mtg.venue} · {mtg.attendeesCount} members invited
                  </p>
                </div>
              ))}
            </div>
          </div>
          <button
            type="button"
            onClick={() => onOpenQuickAction('meeting')}
            className="mt-4 w-full py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors cursor-pointer"
          >
            Schedule New IQAC Meeting
          </button>
        </section>
      </div>

      {/* Row 5: Pending Approvals (Interactive!) + Recent Quality Activities */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <section className="xl:col-span-7 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">Pending Approvals</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Review department dossiers, AQAR criteria, and evidence submissions
              </p>
            </div>
            <span className="text-xs font-mono font-semibold text-blue-600 tabular-nums">
              {pendingApprovals.filter((p) => p.status === 'Pending').length} awaiting
            </span>
          </div>

          <div className="divide-y divide-slate-100">
            {pendingApprovals.map((item) => (
              <div
                key={item.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <button
                    type="button"
                    onClick={() => setActiveModule(item.module)}
                    className="text-xs sm:text-[13px] font-semibold text-slate-900 hover:text-blue-600 text-left transition-colors cursor-pointer"
                  >
                    {item.title}
                  </button>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {item.submittedBy} · {item.department} · {item.type} · {item.submittedAt}
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {item.status === 'Pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleApprovalDecision(item.id, 'Approved')}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors cursor-pointer"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Approve</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleApprovalDecision(item.id, 'Revision Requested')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                        <span>Revise</span>
                      </button>
                    </>
                  ) : (
                    <span className={`text-xs ${getStatusColorClass(item.status)}`}>
                      {item.status}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Recent Quality Activities */}
        <section className="xl:col-span-5 bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Recent Quality Activities
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Live institutional updates across departments
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('documents')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Evidence Vault
            </button>
          </div>

          <ol className="space-y-4">
            {activities.slice(0, 6).map((act) => (
              <li
                key={act.id}
                className="pb-3.5 border-b border-slate-100 last:border-b-0 last:pb-0"
              >
                <p className="text-xs font-medium text-slate-900 leading-snug">{act.action}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {act.actor} · {act.department} · {act.timestamp}
                </p>
              </li>
            ))}
          </ol>
        </section>
      </div>

      {/* Row 6: Faculty Development Analytics + Student Feedback Analytics + Quality Improvement Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <section className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Faculty Development Analytics
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">Semester FDPs & participation</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('fdp')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Ledger
            </button>
          </div>
          <div className="h-[230px]">
            <Bar data={fdpAnalyticsData} options={baseCartesianOptions} />
          </div>
        </section>

        <section className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Student Feedback Analytics
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">5-parameter satisfaction index</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('student-feedback')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Details
            </button>
          </div>
          <div className="h-[230px]">
            <Radar data={feedbackRadarData} options={radarOptions} />
          </div>
        </section>

        <section className="bg-white border border-slate-200/90 rounded-xl p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div className="flex items-center justify-between gap-2 mb-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Quality Improvement Trends
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">5-year longitudinal KPI growth</p>
            </div>
            <button
              type="button"
              onClick={() => setActiveModule('reports')}
              className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
            >
              Analytics
            </button>
          </div>
          <div className="h-[230px]">
            <Line
              data={improvementTrendData}
              options={{
                ...baseCartesianOptions,
                scales: {
                  ...baseCartesianOptions.scales,
                  y: {
                    ...baseCartesianOptions.scales?.y,
                    min: 60,
                    max: 100,
                  },
                },
              }}
            />
          </div>
        </section>
      </div>
    </div>
  );
};

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Title,
  Tooltip,
  Legend
);

ChartJS.defaults.font.family = '"DM Sans", -apple-system, BlinkMacSystemFont, sans-serif';
ChartJS.defaults.color = '#475569';

export const CHART_PALETTE = {
  primary: '#2563EB',
  primarySoft: 'rgba(37, 99, 235, 0.14)',
  secondary: '#3B82F6',
  sky: '#60A5FA',
  indigo: '#4F46E5',
  teal: '#0D9488',
  emerald: '#16A34A',
  amber: '#D97706',
  slate: '#94A3B8',
  grid: '#E2E8F0',
};

export function getChartPalette(isDark: boolean) {
  if (!isDark) {
    return {
      ...CHART_PALETTE,
      barSecondary: '#93C5FD',
      barNeutral: '#CBD5E1',
      barSoft: '#60A5FA',
      radarFill: 'rgba(37, 99, 235, 0.16)',
      radarGrid: '#E2E8F0',
      radarAngleLines: '#E2E8F0',
      radarPointLabels: '#334155',
      radarTarget: '#94A3B8',
      legendText: '#475569',
      tickText: '#64748B',
      yTickStrong: '#334155',
      gridLine: '#EDF2F7',
      tooltipBg: '#0F172A',
      tooltipTitle: '#F8FAFC',
      tooltipBody: '#E2E8F0',
      tooltipBorder: 'rgba(148, 163, 184, 0.2)',
      warningBar: '#F59E0B',
    };
  }
  return {
    primary: '#3B82F6',
    primarySoft: 'rgba(59, 130, 246, 0.22)',
    secondary: '#60A5FA',
    sky: '#38BDF8',
    indigo: '#818CF8',
    teal: '#2DD4BF',
    emerald: '#34D399',
    amber: '#FBBF24',
    slate: '#94A3B8',
    grid: 'rgba(148, 163, 184, 0.14)',
    barSecondary: '#38BDF8',
    barNeutral: '#475569',
    barSoft: '#60A5FA',
    radarFill: 'rgba(59, 130, 246, 0.24)',
    radarGrid: 'rgba(148, 163, 184, 0.2)',
    radarAngleLines: 'rgba(148, 163, 184, 0.18)',
    radarPointLabels: '#CBD5E1',
    radarTarget: '#94A3B8',
    legendText: '#CBD5E1',
    tickText: '#94A3B8',
    yTickStrong: '#CBD5E1',
    gridLine: 'rgba(148, 163, 184, 0.14)',
    tooltipBg: '#0F172A',
    tooltipTitle: '#F8FAFC',
    tooltipBody: '#CBD5E1',
    tooltipBorder: 'rgba(148, 163, 184, 0.3)',
    warningBar: '#FBBF24',
  };
}

export function getCartesianOptions(isDark: boolean) {
  const p = getChartPalette(isDark);
  return {
    responsive: true,
    maintainAspectRatio: false,
    interaction: {
      mode: 'index' as const,
      intersect: false,
    },
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          boxWidth: 10,
          boxHeight: 10,
          usePointStyle: true,
          pointStyle: 'circle' as const,
          padding: 16,
          color: p.legendText,
          font: {
            size: 12,
            weight: 500,
          },
        },
      },
      tooltip: {
        backgroundColor: p.tooltipBg,
        titleColor: p.tooltipTitle,
        bodyColor: p.tooltipBody,
        padding: 10,
        cornerRadius: 8,
        displayColors: true,
        borderColor: p.tooltipBorder,
        borderWidth: 1,
      },
    },
    scales: {
      x: {
        grid: {
          display: false,
        },
        border: {
          display: false,
        },
        ticks: {
          color: p.tickText,
          font: {
            size: 11,
          },
        },
      },
      y: {
        grid: {
          color: p.gridLine,
        },
        border: {
          display: false,
        },
        ticks: {
          color: p.tickText,
          font: {
            size: 11,
          },
        },
      },
    },
  };
}

export const baseCartesianOptions = getCartesianOptions(false);

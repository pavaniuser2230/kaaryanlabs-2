import React, { useEffect } from 'react';
import { ChevronLeft, ChevronRight, Download, X } from 'lucide-react';

export const PageHeader: React.FC<{
  title: string;
  subtitle: string;
  actions?: React.ReactNode;
}> = ({ title, subtitle, actions }) => (
  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between pb-6 border-b border-slate-200/80 dark:border-slate-800/90">
    <div className="space-y-1 min-w-0">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{title}</h1>
      <p className="text-sm text-slate-500 dark:text-slate-400 max-w-3xl leading-relaxed">{subtitle}</p>
    </div>
    {actions && (
      <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
    )}
  </div>
);

export const StatStrip: React.FC<{
  items: { label: string; value: string | number; meta?: string; accent?: boolean }[];
}> = ({ items }) => (
  <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
    {items.map((item) => (
      <div
        key={item.label}
        className="bg-white dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-800/90 rounded-xl px-5 py-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)] dark:shadow-none transition-colors"
      >
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">{item.label}</p>
        <p
          className={`mt-2 text-2xl font-bold tracking-tight tabular-nums ${
            item.accent ? 'text-blue-600 dark:text-blue-400' : 'text-slate-900 dark:text-white'
          }`}
        >
          {item.value}
        </p>
        {item.meta && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">{item.meta}</p>
        )}
      </div>
    ))}
  </div>
);

export const ProgressBar: React.FC<{
  value: number;
  tone?: 'blue' | 'emerald' | 'amber' | 'rose';
  height?: 'sm' | 'md';
}> = ({ value, tone = 'blue', height = 'sm' }) => {
  const clamped = Math.max(0, Math.min(100, value));
  const colorMap = {
    blue: 'bg-blue-600 dark:bg-blue-500',
    emerald: 'bg-emerald-600 dark:bg-emerald-500',
    amber: 'bg-amber-500 dark:bg-amber-400',
    rose: 'bg-rose-600 dark:bg-rose-500',
  };
  return (
    <div
      className={`w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden ${
        height === 'md' ? 'h-2.5' : 'h-1.5'
      }`}
    >
      <div
        className={`h-full rounded-full transition-all duration-300 ${colorMap[tone]}`}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
};

export const ExportButton: React.FC<{
  onClick: () => void;
  label?: string;
}> = ({ onClick, label = 'Export CSV' }) => (
  <button
    type="button"
    onClick={onClick}
    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700/90 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/80 hover:border-slate-300 dark:hover:border-slate-600 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
  >
    <Download className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
    <span>{label}</span>
  </button>
);

export const PrimaryButton: React.FC<{
  onClick: () => void;
  children: React.ReactNode;
  type?: 'button' | 'submit';
}> = ({ onClick, children, type = 'button' }) => (
  <button
    type={type}
    onClick={onClick}
    className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-400 transition-colors shadow-[0_1px_2px_rgba(37,99,235,0.2)] whitespace-nowrap shrink-0 cursor-pointer"
  >
    {children}
  </button>
);

export const Modal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, onClose, title, subtitle, children, maxWidth = 'max-w-xl' }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 dark:bg-black/65 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className={`w-full ${maxWidth} bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl dark:shadow-2xl overflow-hidden max-h-[90vh] flex flex-col`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-slate-100 dark:border-slate-800">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 dark:text-white">{title}</h2>
            {subtitle && <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto">{children}</div>
      </div>
    </div>
  );
};

export const PaginationBar: React.FC<{
  page: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  onPageChange: (next: number) => void;
}> = ({ page, totalPages, totalItems, pageSize, onPageChange }) => {
  const start = totalItems === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(totalItems, page * pageSize);

  return (
    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-[#0D1526] text-xs text-slate-600 dark:text-slate-400">
      <p className="tabular-nums">
        Showing <span className="font-semibold text-slate-900 dark:text-slate-100">{start}</span>–
        <span className="font-semibold text-slate-900 dark:text-slate-100">{end}</span> of{' '}
        <span className="font-semibold text-slate-900 dark:text-slate-100">{totalItems}</span> records
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          <span>Prev</span>
        </button>
        <span className="px-2.5 py-1 tabular-nums text-slate-700 dark:text-slate-300 font-medium">
          Page {page} / {Math.max(1, totalPages)}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#111B2E] text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          <span>Next</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};

export const EmptyState: React.FC<{
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ title, description, actionLabel, onAction }) => (
  <div className="py-12 px-6 text-center">
    <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">{title}</p>
    <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="mt-4 px-3.5 py-2 text-xs font-medium text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/60 hover:bg-blue-100 dark:hover:bg-blue-900/70 rounded-lg transition-colors cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

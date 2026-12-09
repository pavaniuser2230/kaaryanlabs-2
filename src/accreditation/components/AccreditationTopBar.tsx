import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Calendar, Check, ChevronDown, Menu, Moon, Plus, Sun } from 'lucide-react';
import { IQAC_DIRECTOR_AVATAR } from '../../iqac/data/iqacMockData';
import { ACCREDITATION_SIDEBAR_MODULES } from '../data/accreditationMockData';
import { useAccreditation } from '../context/AccreditationContext';
import { useTheme } from '../../context/ThemeContext';
import type { AccreditationCycle, AccreditationModuleId } from '../types';

interface AccreditationTopBarProps {
  sidebarOpen: boolean;
  onToggleDesktopSidebar: () => void;
  onOpenMobileMenu: () => void;
  onQuickAction: (action: 'upload' | 'gap' | 'action-plan' | 'milestone') => void;
}

export const AccreditationTopBar: React.FC<AccreditationTopBarProps> = ({
  sidebarOpen,
  onToggleDesktopSidebar,
  onOpenMobileMenu,
  onQuickAction,
}) => {
  const {
    activeModule,
    setActiveModule,
    cycle,
    setCycle,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useAccreditation();
  const { isDark, toggleTheme } = useTheme();

  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [avatarErr, setAvatarErr] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const currentModule = useMemo(
    () =>
      ACCREDITATION_SIDEBAR_MODULES.find((m) => m.id === activeModule) ??
      ACCREDITATION_SIDEBAR_MODULES[0],
    [activeModule]
  );

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotifOpen(false);
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) setQuickOpen(false);
    };
    document.addEventListener('mousedown', onOutside);
    return () => document.removeEventListener('mousedown', onOutside);
  }, []);

  const openNotif = (id: string, target: AccreditationModuleId) => {
    markNotificationRead(id);
    setActiveModule(target);
    setNotifOpen(false);
  };

  const themeTooltip = isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 dark:bg-[#0E1629]/95 backdrop-blur-sm border-b border-slate-200/80 dark:border-slate-800/90 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 transition-colors duration-200">
      <div className="flex items-center gap-3 min-w-0">
        {/* Desktop Sidebar Open/Close Hamburger Toggle */}
        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          title={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-label={sidebarOpen ? 'Close sidebar' : 'Open sidebar'}
          aria-expanded={sidebarOpen}
          className={`hidden lg:inline-flex items-center justify-center p-2 -ml-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
            sidebarOpen
              ? 'bg-transparent text-slate-600 dark:text-slate-300 border-transparent hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/80'
              : 'bg-blue-50 dark:bg-blue-950/70 text-blue-600 dark:text-blue-400 border-blue-200 dark:border-blue-800/80 hover:bg-blue-100 dark:hover:bg-blue-900/70'
          }`}
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Tablet & Mobile Drawer Toggle */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
            Kaaryan Labs SPSU ERP
          </span>
          <span className="hidden sm:inline text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <span className="text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">Accreditation</span>
          <span className="text-slate-300 dark:text-slate-700" aria-hidden="true">
            /
          </span>
          <span className="font-semibold text-slate-900 dark:text-white truncate">{currentModule.label}</span>
        </nav>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 dark:bg-[#111B2E] border border-slate-200/90 dark:border-slate-700/90 rounded-lg text-xs text-slate-700 dark:text-slate-200">
          <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
          <label htmlFor="acc-cycle-select" className="sr-only">
            Accreditation Cycle
          </label>
          <select
            id="acc-cycle-select"
            value={cycle}
            onChange={(e) => setCycle(e.target.value as AccreditationCycle)}
            className="bg-transparent font-medium text-slate-800 dark:text-slate-100 focus:outline-none cursor-pointer tabular-nums"
          >
            <option value="2025-26" className="bg-white dark:bg-[#111B2E] text-slate-900 dark:text-slate-100">
              Cycle 2025–26
            </option>
            <option value="2024-25" className="bg-white dark:bg-[#111B2E] text-slate-900 dark:text-slate-100">
              Cycle 2024–25
            </option>
            <option value="2023-24" className="bg-white dark:bg-[#111B2E] text-slate-900 dark:text-slate-100">
              Cycle 2023–24
            </option>
          </select>
        </div>

        <div className="relative" ref={quickRef}>
          <button
            type="button"
            onClick={() => setQuickOpen((o) => !o)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 dark:bg-blue-500 hover:bg-blue-700 dark:hover:bg-blue-400 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Quick Action</span>
            <ChevronDown className="w-3.5 h-3.5 opacity-80" />
          </button>

          {quickOpen && (
            <div className="absolute right-0 mt-2 w-56 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700/90 rounded-xl shadow-lg dark:shadow-2xl py-1.5 z-40">
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  onQuickAction('upload');
                }}
                className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800/80 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
              >
                Upload Evidence Document
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  onQuickAction('gap');
                }}
                className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800/80 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
              >
                Log Accreditation Gap
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  onQuickAction('action-plan');
                }}
                className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800/80 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
              >
                Create Action Plan
              </button>
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  onQuickAction('milestone');
                }}
                className="w-full text-left px-4 py-2 text-xs text-slate-700 dark:text-slate-200 hover:bg-blue-50 dark:hover:bg-slate-800/80 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
              >
                Add Timeline Deadline
              </button>
              <div className="my-1 border-t border-slate-100 dark:border-slate-800" />
              <button
                type="button"
                onClick={() => {
                  setQuickOpen(false);
                  setActiveModule('reports');
                }}
                className="w-full text-left px-4 py-2 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800/80 cursor-pointer"
              >
                Export Accreditation Reports
              </button>
            </div>
          )}
        </div>

        {/* Light / Dark Mode Toggle with Hover Tooltip */}
        <div className="relative group">
          <button
            type="button"
            onClick={toggleTheme}
            title={themeTooltip}
            aria-label={themeTooltip}
            aria-pressed={isDark}
            className="inline-flex items-center justify-center p-2 rounded-lg text-slate-600 dark:text-amber-300 bg-slate-50 dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-700/90 hover:text-blue-600 dark:hover:text-amber-200 hover:bg-blue-50/70 dark:hover:bg-slate-800 hover:border-blue-200 dark:hover:border-slate-600 transition-colors cursor-pointer shrink-0"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <span
            role="tooltip"
            className="pointer-events-none absolute right-0 top-full mt-2 px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap bg-slate-900 dark:bg-slate-800 text-white dark:text-slate-100 border border-slate-800 dark:border-slate-700 shadow-lg opacity-0 translate-y-0.5 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 transition-all duration-150 z-50"
          >
            {themeTooltip}
          </span>
        </div>

        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Open accreditation notifications"
            className="relative p-2 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 dark:bg-blue-500 text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white dark:bg-[#111B2E] border border-slate-200 dark:border-slate-700/90 rounded-xl shadow-xl dark:shadow-2xl overflow-hidden z-40">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 dark:border-slate-800">
                <p className="text-xs font-semibold text-slate-900 dark:text-white">
                  Accreditation Alerts ({unreadCount} unread)
                </p>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Mark all read</span>
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                {notifications.slice(0, 5).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => openNotif(n.id, n.targetModule)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 dark:hover:bg-slate-800/70 cursor-pointer ${
                      !n.read ? 'bg-blue-50/40 dark:bg-blue-950/40' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">{n.title}</p>
                      <span className="text-[11px] text-slate-400 dark:text-slate-500 whitespace-nowrap shrink-0">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 line-clamp-2">{n.message}</p>
                  </button>
                ))}
              </div>
              <div className="px-4 py-2.5 bg-slate-50 dark:bg-[#0D1526] border-t border-slate-100 dark:border-slate-800 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setActiveModule('notifications');
                  }}
                  className="text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 cursor-pointer"
                >
                  View all alerts
                </button>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={() => setActiveModule('settings')}
          className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200 dark:border-slate-800 cursor-pointer text-left"
        >
          {!avatarErr ? (
            <img
              src={IQAC_DIRECTOR_AVATAR}
              alt="Dr. Meenakshi Sundaram"
              referrerPolicy="no-referrer"
              onError={() => setAvatarErr(true)}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-blue-300 text-xs font-semibold flex items-center justify-center shrink-0">
              MS
            </div>
          )}
          <div className="hidden xl:block min-w-0">
            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 leading-tight truncate">
              Dr. Meenakshi Sundaram
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-tight truncate">
              Director – Accreditation
            </p>
          </div>
        </button>
      </div>
    </header>
  );
};

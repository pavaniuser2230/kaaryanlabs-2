import React, { useMemo, useState, useRef, useEffect } from 'react';
import { Bell, Calendar, ChevronDown, Menu, Plus, Check } from 'lucide-react';
import { IQAC_DIRECTOR_AVATAR, SIDEBAR_MODULES } from '../data/iqacMockData';
import { useIQAC } from '../context/IQACContext';
import type { AcademicYear, IQACModuleId } from '../types';
import type { SidebarMode } from './Sidebar';

interface TopBarProps {
  sidebarMode: SidebarMode;
  onToggleDesktopSidebar: () => void;
  onOpenMobileMenu: () => void;
  onQuickAction: (action: 'initiative' | 'meeting' | 'document') => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  sidebarMode,
  onToggleDesktopSidebar,
  onOpenMobileMenu,
  onQuickAction,
}) => {
  const {
    activeModule,
    setActiveModule,
    portalMode,
    academicYear,
    setAcademicYear,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
  } = useIQAC();

  const [notifOpen, setNotifOpen] = useState(false);
  const [quickOpen, setQuickOpen] = useState(false);
  const [avatarError, setAvatarError] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const quickRef = useRef<HTMLDivElement>(null);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const currentModule = useMemo(
    () => SIDEBAR_MODULES.find((m) => m.id === activeModule) ?? SIDEBAR_MODULES[0],
    [activeModule]
  );

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (quickRef.current && !quickRef.current.contains(e.target as Node)) {
        setQuickOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleNotifClick = (id: string, target: IQACModuleId) => {
    markNotificationRead(id);
    setActiveModule(target);
    setNotifOpen(false);
  };

  const desktopToggleLabel =
    sidebarMode === 'expanded'
      ? 'Collapse sidebar'
      : sidebarMode === 'collapsed'
      ? 'Expand sidebar'
      : 'Show sidebar';

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
      {/* Left: Desktop Sidebar Toggle + Mobile Drawer Toggle + Contextual Breadcrumb */}
      <div className="flex items-center gap-3 min-w-0">
        {/* Desktop Hamburger Toggle */}
        <button
          type="button"
          onClick={onToggleDesktopSidebar}
          title={desktopToggleLabel}
          aria-label={desktopToggleLabel}
          aria-expanded={sidebarMode === 'expanded'}
          className={`hidden lg:inline-flex items-center justify-center p-2 -ml-1.5 rounded-lg border transition-colors cursor-pointer shrink-0 ${
            sidebarMode === 'hidden'
              ? 'bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100'
              : 'bg-transparent text-slate-600 border-transparent hover:text-slate-900 hover:bg-slate-100'
          }`}
        >
          <Menu className="w-5 h-5" />
        </button>

        {/* Mobile / Tablet Drawer Toggle */}
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 -ml-1 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg cursor-pointer shrink-0"
        >
          <Menu className="w-5 h-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs sm:text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 whitespace-nowrap shrink-0">
            Kaaryan Labs ERP
          </span>
          <span className="hidden sm:inline text-slate-300" aria-hidden="true">
            /
          </span>
          <span className="text-slate-500 whitespace-nowrap shrink-0">
            {portalMode === 'iqac' ? 'IQAC' : 'Examination Controller'}
          </span>
          {portalMode === 'iqac' && (
            <>
              <span className="text-slate-300" aria-hidden="true">
                /
              </span>
              <span className="font-semibold text-slate-900 truncate">
                {currentModule.label}
              </span>
            </>
          )}
        </nav>
      </div>

      {/* Right: Academic Year, Quick Actions, Notifications, Profile */}
      <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
        {/* Academic Year Selector */}
        <div className="hidden md:flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200/90 rounded-lg text-xs text-slate-700">
          <Calendar className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          <label htmlFor="ay-select" className="sr-only">
            Academic Year
          </label>
          <select
            id="ay-select"
            value={academicYear}
            onChange={(e) => setAcademicYear(e.target.value as AcademicYear)}
            className="bg-transparent font-medium text-slate-800 focus:outline-none cursor-pointer tabular-nums"
          >
            <option value="2025-26">AY 2025–26</option>
            <option value="2024-25">AY 2024–25</option>
            <option value="2023-24">AY 2023–24</option>
          </select>
        </div>

        {/* Quick Actions Dropdown */}
        {portalMode === 'iqac' && (
          <div className="relative" ref={quickRef}>
            <button
              type="button"
              onClick={() => setQuickOpen((o) => !o)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Quick Action</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-80" />
            </button>

            {quickOpen && (
              <div className="absolute right-0 mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-40">
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    onQuickAction('initiative');
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  New Quality Initiative
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    onQuickAction('meeting');
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  Schedule IQAC Meeting
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    onQuickAction('document');
                  }}
                  className="w-full text-left px-4 py-2 text-xs text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition-colors cursor-pointer"
                >
                  Upload NAAC / AQAR Evidence
                </button>
                <div className="my-1 border-t border-slate-100" />
                <button
                  type="button"
                  onClick={() => {
                    setQuickOpen(false);
                    setActiveModule('reports');
                  }}
                  className="w-full text-left px-4 py-2 text-xs font-medium text-blue-600 hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  Open Executive Report Builder
                </button>
              </div>
            )}
          </div>
        )}

        {/* Notifications Popover */}
        <div className="relative" ref={notifRef}>
          <button
            type="button"
            onClick={() => setNotifOpen((o) => !o)}
            aria-label="Open notifications"
            className="relative p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-blue-600 text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden z-40">
              <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
                <p className="text-xs font-semibold text-slate-900">
                  IQAC Alerts ({unreadCount} unread)
                </p>
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  <Check className="w-3 h-3" />
                  <span>Mark all read</span>
                </button>
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {notifications.slice(0, 5).map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => handleNotifClick(n.id, n.targetModule)}
                    className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                      !n.read ? 'bg-blue-50/40' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900 truncate">{n.title}</p>
                      <span className="text-[11px] text-slate-400 whitespace-nowrap shrink-0">
                        {n.timestamp}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {n.message}
                    </p>
                  </button>
                ))}
              </div>
              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    setActiveModule('notifications');
                  }}
                  className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                >
                  View all notifications
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Director Profile */}
        <button
          type="button"
          onClick={() => setActiveModule('settings')}
          className="flex items-center gap-2.5 pl-2.5 border-l border-slate-200 cursor-pointer text-left"
        >
          {!avatarError ? (
            <img
              src={IQAC_DIRECTOR_AVATAR}
              alt="Dr. Meenakshi Sundaram"
              referrerPolicy="no-referrer"
              onError={() => setAvatarError(true)}
              className="w-8 h-8 rounded-full object-cover border border-slate-200 shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-700 text-xs font-semibold flex items-center justify-center shrink-0">
              MS
            </div>
          )}
          <div className="hidden xl:block min-w-0">
            <p className="text-xs font-semibold text-slate-900 leading-tight truncate">
              Dr. Meenakshi Sundaram
            </p>
            <p className="text-[11px] text-slate-500 leading-tight truncate">
              Director – IQAC
            </p>
          </div>
        </button>
      </div>
    </header>
  );
};

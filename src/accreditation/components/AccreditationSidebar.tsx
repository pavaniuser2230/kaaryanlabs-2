import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  BarChart3,
  Bell,
  BookOpenCheck,
  Building2,
  CalendarClock,
  CheckSquare,
  ClipboardCheck,
  Database,
  FileBarChart2,
  FileCheck2,
  FileSpreadsheet,
  FolderArchive,
  Gauge,
  GraduationCap,
  Landmark,
  LayoutDashboard,
  ListChecks,
  Microscope,
  Scale,
  Search,
  Settings,
  ShieldCheck,
  SlidersHorizontal,
  Trophy,
  UserCheck,
  Users,
  X,
  PanelLeftClose,
} from 'lucide-react';
import { ACCREDITATION_SIDEBAR_MODULES } from '../data/accreditationMockData';
import { useAccreditation } from '../context/AccreditationContext';
import type { AccreditationModuleId, ERPWorkspace } from '../types';

const MODULE_ICONS: Record<
  AccreditationModuleId,
  React.ComponentType<{ className?: string }>
> = {
  dashboard: LayoutDashboard,
  'accreditation-setup': SlidersHorizontal,
  naac: Award,
  nba: ShieldCheck,
  nirf: Trophy,
  criteria: CheckSquare,
  ssr: FileCheck2,
  sar: FileSpreadsheet,
  aqar: BookOpenCheck,
  'criteria-assessment': ClipboardCheck,
  'department-accreditation': Building2,
  'institutional-data': Database,
  'evidence-repository': FolderArchive,
  compliance: Scale,
  'quality-indicators': Gauge,
  'academic-assessment': GraduationCap,
  'research-assessment': Microscope,
  'faculty-assessment': UserCheck,
  'student-assessment': Users,
  'infrastructure-assessment': Landmark,
  'gap-analysis': AlertTriangle,
  'action-plan': ListChecks,
  'peer-team-visit': BarChart3,
  timeline: CalendarClock,
  reports: FileBarChart2,
  notifications: Bell,
  settings: Settings,
};

interface AccreditationSidebarProps {
  desktopOpen: boolean;
  onCloseDesktop: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  workspace: ERPWorkspace;
  onSwitchWorkspace: (next: ERPWorkspace) => void;
}

export const AccreditationSidebar: React.FC<AccreditationSidebarProps> = ({
  desktopOpen,
  onCloseDesktop,
  mobileOpen,
  onCloseMobile,
  workspace,
  onSwitchWorkspace,
}) => {
  const { activeModule, setActiveModule, notifications } = useAccreditation();
  const [filterText, setFilterText] = useState('');

  React.useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const groupedModules = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    const list = q
      ? ACCREDITATION_SIDEBAR_MODULES.filter(
          (m) => m.label.toLowerCase().includes(q) || m.group.toLowerCase().includes(q)
        )
      : ACCREDITATION_SIDEBAR_MODULES;

    const map = new Map<string, typeof ACCREDITATION_SIDEBAR_MODULES>();
    for (const item of list) {
      const arr = map.get(item.group) ?? [];
      arr.push(item);
      map.set(item.group, arr);
    }
    return Array.from(map.entries());
  }, [filterText]);

  const handleSelect = (id: AccreditationModuleId) => {
    setActiveModule(id);
    onCloseMobile();
  };

  const renderContent = (isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-white dark:bg-[#080E1A] border-r border-slate-200/90 dark:border-slate-800/90 transition-colors duration-200">
      {/* Brand Lockup */}
      <div className="flex items-center justify-between px-5 h-16 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
        <button
          type="button"
          onClick={() => handleSelect('dashboard')}
          className="flex items-center gap-3 text-left cursor-pointer min-w-0"
        >
          <div className="w-9 h-9 rounded-xl bg-blue-600 dark:bg-blue-500 text-white flex items-center justify-center shadow-[0_2px_6px_rgba(37,99,235,0.28)] shrink-0">
            <Award className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-sm font-bold tracking-tight text-slate-900 dark:text-white leading-tight truncate">
              Kaaryan Labs SPSU
            </p>
            <p className="text-[11px] font-medium text-blue-600 dark:text-blue-400 leading-tight truncate mt-0.5">
              Accreditation ERP
            </p>
          </div>
        </button>
        {isMobileDrawer ? (
          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation menu"
            className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onCloseDesktop}
            title="Close sidebar"
            aria-label="Close sidebar"
            className="p-1.5 text-slate-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <PanelLeftClose className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Quick Module Filter */}
      <div className="px-4 py-3 border-b border-slate-100 dark:border-slate-800/80 shrink-0">
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Find accreditation module..."
            className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 dark:bg-[#111B2E] border border-slate-200/80 dark:border-slate-700/80 rounded-lg text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:bg-white dark:focus:bg-[#152238] focus:border-blue-400 dark:focus:border-blue-500 focus:outline-none transition-colors"
          />
          {filterText && (
            <button
              type="button"
              onClick={() => setFilterText('')}
              aria-label="Clear filter"
              className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
            >
              <X className="w-3 h-3" />
            </button>
          )}
        </div>
      </div>

      {/* 27 Modules List */}
      <nav
        aria-label="Accreditation Modules Navigation"
        className="flex-1 overflow-y-auto px-3 py-3 space-y-5"
      >
        {groupedModules.length === 0 ? (
          <p className="px-3 py-6 text-xs text-slate-400 dark:text-slate-500 text-center">
            No matching modules found
          </p>
        ) : (
          groupedModules.map(([groupName, items]) => (
            <div key={groupName}>
              <p className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400 dark:text-slate-500 tracking-wide">
                {groupName}
              </p>
              <ul className="space-y-0.5">
                {items.map((item) => {
                  const Icon = MODULE_ICONS[item.id];
                  const isActive = activeModule === item.id;
                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 dark:bg-blue-500/15 text-blue-700 dark:text-blue-300 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800/70 hover:text-slate-900 dark:hover:text-white font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? 'text-blue-600 dark:text-blue-400'
                                : 'text-slate-400 dark:text-slate-500'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.id === 'notifications' && unreadCount > 0 && (
                          <span className="text-[11px] font-mono font-semibold text-blue-600 dark:text-blue-400 tabular-nums shrink-0">
                            {unreadCount}
                          </span>
                        )}
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))
        )}
      </nav>

      {/* 3-Portal ERP Suite Switcher */}
      <div className="p-3 border-t border-slate-100 dark:border-slate-800/80 bg-slate-50/70 dark:bg-[#0B1221] shrink-0 space-y-1.5">
        <p className="px-1 text-[11px] font-medium text-slate-400 dark:text-slate-500">ERP Dashboards</p>
        <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 dark:bg-slate-900/90 border border-transparent dark:border-slate-800 rounded-lg">
          {(
            [
              ['accreditation', 'Accred.'],
              ['iqac', 'IQAC'],
              ['exam-controller', 'Exam'],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                onSwitchWorkspace(id);
                onCloseMobile();
              }}
              className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                workspace === id
                  ? 'bg-white dark:bg-[#192844] text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Open/Closed Sidebar with Smooth Transition */}
      <aside
        aria-hidden={!desktopOpen}
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width,opacity] duration-300 ease-in-out overflow-hidden ${
          desktopOpen
            ? 'w-[276px] opacity-100'
            : 'w-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="w-[276px] h-full">{renderContent(false)}</div>
      </aside>

      {/* Tablet & Mobile Slide-in Overlay Drawer */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-in-out ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 bg-slate-900/40 dark:bg-black/65 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />
        <aside
          className={`relative w-[280px] max-w-[85vw] h-full z-10 shadow-2xl transform transition-transform duration-300 ease-in-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderContent(true)}
        </aside>
      </div>
    </>
  );
};

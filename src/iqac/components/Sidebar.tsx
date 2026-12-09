import React, { useMemo, useState } from 'react';
import {
  Award,
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileBarChart2,
  FileCheck2,
  FileSpreadsheet,
  FolderArchive,
  Gauge,
  GraduationCap,
  HeartHandshake,
  LayoutDashboard,
  Lightbulb,
  ListChecks,
  MessageSquareText,
  Microscope,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  X,
  ArrowLeftRight,
  PanelLeftClose,
  PanelLeftOpen,
  ClipboardList,
} from 'lucide-react';
import { SIDEBAR_MODULES } from '../data/iqacMockData';
import { useIQAC } from '../context/IQACContext';
import type { IQACModuleId } from '../types';

export type SidebarMode = 'expanded' | 'collapsed' | 'hidden';

const MODULE_ICONS: Record<IQACModuleId, React.ComponentType<{ className?: string }>> = {
  dashboard: LayoutDashboard,
  'iqac-setup': Users,
  naac: Award,
  nba: ShieldCheck,
  aqar: FileSpreadsheet,
  ssr: FileCheck2,
  'quality-indicators': Gauge,
  'academic-audit': ClipboardCheck,
  'department-reports': Building2,
  fdp: GraduationCap,
  'student-feedback': MessageSquareText,
  'co-assessment': Target,
  'po-assessment': Compass,
  'best-practices': BookOpen,
  distinctiveness: Sparkles,
  research: Microscope,
  extension: HeartHandshake,
  'quality-initiatives': Lightbulb,
  meetings: CalendarDays,
  atr: ListChecks,
  documents: FolderArchive,
  reports: FileBarChart2,
  notifications: Bell,
  settings: Settings,
};

interface FloatingTooltip {
  label: string;
  sublabel?: string;
  top: number;
  left: number;
}

interface SidebarProps {
  sidebarMode: SidebarMode;
  onChangeSidebarMode: (mode: SidebarMode) => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  workspace?: 'accreditation' | 'iqac' | 'exam-controller';
  onSwitchWorkspace?: (next: 'accreditation' | 'iqac' | 'exam-controller') => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  sidebarMode,
  onChangeSidebarMode,
  mobileOpen,
  onCloseMobile,
  workspace,
  onSwitchWorkspace,
}) => {
  const { activeModule, setActiveModule, notifications, portalMode, setPortalMode } = useIQAC();
  const [filterText, setFilterText] = useState('');
  const [tooltip, setTooltip] = useState<FloatingTooltip | null>(null);
  const searchInputRef = React.useRef<HTMLInputElement>(null);

  const isCollapsed = sidebarMode === 'collapsed';
  const isHidden = sidebarMode === 'hidden';

  // Clear floating tooltip whenever sidebar mode changes or mobile drawer toggles
  React.useEffect(() => {
    setTooltip(null);
  }, [sidebarMode, mobileOpen]);

  // Close mobile drawer on Escape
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

  const groupModuleList = (list: typeof SIDEBAR_MODULES) => {
    const map = new Map<string, typeof SIDEBAR_MODULES>();
    for (const item of list) {
      const groupItems = map.get(item.group) ?? [];
      groupItems.push(item);
      map.set(item.group, groupItems);
    }
    return Array.from(map.entries());
  };

  const allGroupedModules = useMemo(() => groupModuleList(SIDEBAR_MODULES), []);

  const filteredGroupedModules = useMemo(() => {
    const query = filterText.trim().toLowerCase();
    if (!query) return allGroupedModules;
    const filtered = SIDEBAR_MODULES.filter(
      (m) =>
        m.label.toLowerCase().includes(query) || m.group.toLowerCase().includes(query)
    );
    return groupModuleList(filtered);
  }, [filterText, allGroupedModules]);

  const handleSelect = (id: IQACModuleId) => {
    setPortalMode('iqac');
    onSwitchWorkspace?.('iqac');
    setActiveModule(id);
    setTooltip(null);
    onCloseMobile();
  };

  const showTooltip = (
    e: React.MouseEvent<HTMLElement> | React.FocusEvent<HTMLElement>,
    label: string,
    sublabel?: string
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setTooltip({
      label,
      sublabel,
      top: rect.top + rect.height / 2,
      left: rect.right + 10,
    });
  };

  const hideTooltip = () => setTooltip(null);

  const handleExpandAndFocusSearch = () => {
    setTooltip(null);
    onChangeSidebarMode('expanded');
    setTimeout(() => {
      searchInputRef.current?.focus();
    }, 220);
  };

  const renderSidebarBody = (compact: boolean, isMobileDrawer: boolean) => (
    <div className="flex flex-col h-full bg-white border-r border-slate-200/90 select-none">
      {/* Brand Lockup + Desktop Collapse/Hide Controls */}
      <div
        className={`flex items-center ${
          compact ? 'justify-center px-2' : 'justify-between px-4'
        } h-16 border-b border-slate-100 shrink-0 transition-all duration-300`}
      >
        {compact ? (
          <button
            type="button"
            onClick={() => handleSelect('dashboard')}
            onMouseEnter={(e) => showTooltip(e, 'Kaaryan Labs ERP', 'IQAC Quality Suite')}
            onFocus={(e) => showTooltip(e, 'Kaaryan Labs ERP', 'IQAC Quality Suite')}
            onMouseLeave={hideTooltip}
            onBlur={hideTooltip}
            aria-label="Kaaryan Labs ERP — Go to Dashboard"
            className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-[0_2px_6px_rgba(37,99,235,0.28)] hover:bg-blue-700 transition-colors cursor-pointer shrink-0"
          >
            <BarChart3 className="w-5 h-5" />
          </button>
        ) : (
          <>
            <button
              type="button"
              onClick={() => handleSelect('dashboard')}
              className="flex items-center gap-3 text-left cursor-pointer min-w-0"
            >
              <div className="w-9 h-9 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-[0_2px_6px_rgba(37,99,235,0.28)] shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-sm font-bold tracking-tight text-slate-900 leading-tight truncate">
                  Kaaryan Labs ERP
                </p>
                <p className="text-[11px] font-medium text-blue-600 leading-tight truncate mt-0.5">
                  IQAC Quality Suite
                </p>
              </div>
            </button>

            {isMobileDrawer ? (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-0.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onChangeSidebarMode('collapsed')}
                  title="Collapse to icon sidebar"
                  aria-label="Collapse to icon sidebar"
                  className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => onChangeSidebarMode('hidden')}
                  title="Hide sidebar completely"
                  aria-label="Hide sidebar completely"
                  className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Compact Mode Controls Strip (Expand / Hide / Quick Search) */}
      {compact && !isMobileDrawer ? (
        <div className="px-2 py-2.5 border-b border-slate-100 shrink-0 flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => onChangeSidebarMode('expanded')}
            onMouseEnter={(e) => showTooltip(e, 'Expand sidebar')}
            onFocus={(e) => showTooltip(e, 'Expand sidebar')}
            onMouseLeave={hideTooltip}
            onBlur={hideTooltip}
            aria-label="Expand sidebar"
            className="w-9 h-8 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-blue-50 flex items-center justify-center transition-colors cursor-pointer"
          >
            <PanelLeftOpen className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={handleExpandAndFocusSearch}
            onMouseEnter={(e) => showTooltip(e, 'Search IQAC modules')}
            onFocus={(e) => showTooltip(e, 'Search IQAC modules')}
            onMouseLeave={hideTooltip}
            onBlur={hideTooltip}
            aria-label="Search IQAC modules"
            className="w-9 h-8 rounded-lg text-slate-500 hover:text-blue-600 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onChangeSidebarMode('hidden')}
            onMouseEnter={(e) => showTooltip(e, 'Hide sidebar')}
            onFocus={(e) => showTooltip(e, 'Hide sidebar')}
            onMouseLeave={hideTooltip}
            onBlur={hideTooltip}
            aria-label="Hide sidebar"
            className="w-9 h-8 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        /* Quick Module Filter (Expanded & Mobile Drawer) */
        <div className="px-4 py-3 border-b border-slate-100 shrink-0">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={!isMobileDrawer ? searchInputRef : undefined}
              type="text"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Jump to IQAC module..."
              className="w-full pl-8 pr-7 py-1.5 text-xs bg-slate-50 border border-slate-200/80 rounded-lg text-slate-800 placeholder:text-slate-400 focus:bg-white focus:border-blue-400 focus:outline-none transition-colors"
            />
            {filterText && (
              <button
                type="button"
                onClick={() => setFilterText('')}
                aria-label="Clear filter"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* 24 Modules List */}
      <nav
        aria-label="IQAC Modules Navigation"
        onScroll={compact ? hideTooltip : undefined}
        className={`flex-1 overflow-y-auto ${
          compact ? 'px-2 py-2.5 space-y-2' : 'px-3 py-3 space-y-5'
        }`}
      >
        {(compact ? allGroupedModules : filteredGroupedModules).length === 0 ? (
          !compact && (
            <p className="px-3 py-6 text-xs text-slate-400 text-center">
              No matching modules found
            </p>
          )
        ) : (
          (compact ? allGroupedModules : filteredGroupedModules).map(([groupName, items], groupIdx) => (
            <div key={groupName}>
              {compact ? (
                groupIdx > 0 && <div className="mx-2 my-2 border-t border-slate-100" />
              ) : (
                <p className="px-3 mb-1.5 text-[11px] font-semibold text-slate-400 tracking-wide truncate">
                  {groupName}
                </p>
              )}
              <ul className={compact ? 'space-y-1 flex flex-col items-center' : 'space-y-0.5'}>
                {items.map((item) => {
                  const Icon = MODULE_ICONS[item.id];
                  const isActive =
                    workspace !== 'exam-controller' &&
                    portalMode === 'iqac' &&
                    activeModule === item.id;

                  if (compact) {
                    return (
                      <li key={item.id} className="w-full flex justify-center">
                        <button
                          type="button"
                          onClick={() => handleSelect(item.id)}
                          onMouseEnter={(e) =>
                            showTooltip(
                              e,
                              item.label,
                              item.id === 'notifications' && unreadCount > 0
                                ? `${unreadCount} unread`
                                : groupName
                            )
                          }
                          onFocus={(e) =>
                            showTooltip(
                              e,
                              item.label,
                              item.id === 'notifications' && unreadCount > 0
                                ? `${unreadCount} unread`
                                : groupName
                            )
                          }
                          onMouseLeave={hideTooltip}
                          onBlur={hideTooltip}
                          aria-label={item.label}
                          aria-current={isActive ? 'page' : undefined}
                          className={`relative w-10 h-10 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-blue-50 text-blue-600 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.16)]'
                              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                          }`}
                        >
                          <Icon className="w-[18px] h-[18px] shrink-0" />
                          {item.id === 'notifications' && unreadCount > 0 && (
                            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-blue-600 ring-2 ring-white" />
                          )}
                        </button>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleSelect(item.id)}
                        aria-current={isActive ? 'page' : undefined}
                        className={`w-full flex items-center justify-between gap-2.5 px-3 py-2 rounded-lg text-[13px] transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-blue-50 text-blue-700 font-semibold'
                            : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 font-medium'
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${
                              isActive ? 'text-blue-600' : 'text-slate-400'
                            }`}
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {item.id === 'notifications' && unreadCount > 0 && (
                          <span className="text-[11px] font-mono font-semibold text-blue-600 tabular-nums shrink-0">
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

      {/* ERP Portal Switcher Footer */}
      <div
        className={`${
          compact ? 'p-2' : 'p-3'
        } border-t border-slate-100 bg-slate-50/70 shrink-0 space-y-1.5`}
      >
        {onSwitchWorkspace ? (
          compact ? (
            <div className="flex flex-col items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {(
                [
                  ['accreditation', 'Accreditation Dashboard', Award],
                  ['iqac', 'IQAC Dashboard', BarChart3],
                  ['exam-controller', 'Examination Controller', ClipboardList],
                ] as const
              ).map(([id, fullLabel, SwitchIcon]) => {
                const active =
                  (id === 'exam-controller' &&
                    (workspace === 'exam-controller' || portalMode === 'exam-controller')) ||
                  (id === 'iqac' && workspace === 'iqac' && portalMode === 'iqac') ||
                  (id === 'accreditation' && workspace === 'accreditation');
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      if (id === 'iqac') setPortalMode('iqac');
                      if (id === 'exam-controller') setPortalMode('exam-controller');
                      setTooltip(null);
                      onSwitchWorkspace(id);
                      onCloseMobile();
                    }}
                    onMouseEnter={(e) => showTooltip(e, fullLabel, 'ERP Workspace')}
                    onFocus={(e) => showTooltip(e, fullLabel, 'ERP Workspace')}
                    onMouseLeave={hideTooltip}
                    onBlur={hideTooltip}
                    aria-label={fullLabel}
                    className={`w-9 h-8 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                      active
                        ? 'bg-white text-blue-700 shadow-sm'
                        : 'text-slate-500 hover:text-slate-900'
                    }`}
                  >
                    <SwitchIcon className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          ) : (
            <>
              <p className="px-1 text-[11px] font-medium text-slate-400">ERP Dashboards</p>
              <div className="grid grid-cols-3 gap-1 p-1 bg-slate-100 rounded-lg">
                {(
                  [
                    ['accreditation', 'Accred.'],
                    ['iqac', 'IQAC'],
                    ['exam-controller', 'Exam'],
                  ] as const
                ).map(([id, label]) => {
                  const active =
                    (id === 'exam-controller' &&
                      (workspace === 'exam-controller' || portalMode === 'exam-controller')) ||
                    (id === 'iqac' && workspace === 'iqac' && portalMode === 'iqac') ||
                    (id === 'accreditation' && workspace === 'accreditation');
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => {
                        if (id === 'iqac') setPortalMode('iqac');
                        if (id === 'exam-controller') setPortalMode('exam-controller');
                        onSwitchWorkspace(id);
                        onCloseMobile();
                      }}
                      className={`py-1.5 text-[11px] font-semibold rounded-md transition-colors cursor-pointer ${
                        active
                          ? 'bg-white text-blue-700 shadow-sm'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </>
          )
        ) : compact ? (
          <button
            type="button"
            onClick={() => {
              setPortalMode(portalMode === 'iqac' ? 'exam-controller' : 'iqac');
              setTooltip(null);
              onCloseMobile();
            }}
            onMouseEnter={(e) =>
              showTooltip(
                e,
                portalMode === 'iqac' ? 'Examination Controller' : 'Return to IQAC Suite',
                'Switch ERP Workspace'
              )
            }
            onFocus={(e) =>
              showTooltip(
                e,
                portalMode === 'iqac' ? 'Examination Controller' : 'Return to IQAC Suite',
                'Switch ERP Workspace'
              )
            }
            onMouseLeave={hideTooltip}
            onBlur={hideTooltip}
            aria-label="Switch ERP Workspace"
            className="w-full h-9 flex items-center justify-center rounded-lg bg-white border border-slate-200/90 hover:border-blue-300 hover:bg-blue-50/40 text-blue-600 transition-colors cursor-pointer"
          >
            <ArrowLeftRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setPortalMode(portalMode === 'iqac' ? 'exam-controller' : 'iqac');
              onCloseMobile();
            }}
            className="w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-lg bg-white border border-slate-200/90 hover:border-blue-300 hover:bg-blue-50/30 transition-colors text-left cursor-pointer"
          >
            <div className="min-w-0">
              <p className="text-[11px] text-slate-400 leading-none">Switch ERP Workspace</p>
              <p className="text-xs font-semibold text-slate-800 truncate mt-1">
                {portalMode === 'iqac' ? 'Examination Controller' : 'Return to IQAC Suite'}
              </p>
            </div>
            <ArrowLeftRight className="w-3.5 h-3.5 text-blue-600 shrink-0" />
          </button>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Collapsible / Hideable Sidebar */}
      <aside
        aria-hidden={isHidden}
        className={`hidden lg:block shrink-0 h-screen sticky top-0 transition-[width,opacity] duration-300 ease-in-out overflow-hidden ${
          isHidden
            ? 'w-0 opacity-0 pointer-events-none'
            : isCollapsed
            ? 'w-[72px] opacity-100'
            : 'w-[272px] opacity-100'
        }`}
      >
        <div
          className={`h-full transition-[width] duration-300 ease-in-out ${
            isCollapsed ? 'w-[72px]' : 'w-[272px]'
          }`}
        >
          {renderSidebarBody(isCollapsed, false)}
        </div>
      </aside>

      {/* Floating Tooltip for Collapsed Desktop Sidebar (renders above overflow-y containers) */}
      {isCollapsed && tooltip && (
        <div
          role="tooltip"
          style={{ top: tooltip.top, left: tooltip.left }}
          className="hidden lg:flex fixed z-50 -translate-y-1/2 pointer-events-none items-center"
        >
          <div className="w-2 h-2 bg-slate-900 rotate-45 -mr-1 rounded-[1px]" />
          <div className="px-3 py-1.5 bg-slate-900 text-white rounded-lg shadow-lg border border-slate-800 whitespace-nowrap">
            <p className="text-xs font-semibold leading-tight">{tooltip.label}</p>
            {tooltip.sublabel && (
              <p className="text-[10px] text-slate-300 leading-tight mt-0.5">{tooltip.sublabel}</p>
            )}
          </div>
        </div>
      )}

      {/* Tablet & Mobile Overlay Drawer with Smooth Slide Transition */}
      <div
        aria-hidden={!mobileOpen}
        className={`fixed inset-0 z-50 lg:hidden flex transition-opacity duration-300 ease-in-out ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-[1px]"
          onClick={onCloseMobile}
        />
        <aside
          className={`relative w-[280px] max-w-[85vw] h-full z-10 shadow-2xl transform transition-transform duration-300 ease-in-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarBody(false, true)}
        </aside>
      </div>
    </>
  );
};

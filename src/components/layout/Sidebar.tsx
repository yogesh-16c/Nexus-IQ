import React, { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Bot,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  GitPullRequest,
  LayoutDashboard,
  Plug,
  Settings,
  ShieldCheck,
  Timer,
  Users,
  Workflow,
  X,
} from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { useAuth } from '@/src/context/AuthContext';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { cn } from '@/src/lib/utils';

interface NavSection {
  title: string;
  items: Array<{
    label: string;
    to: string;
    icon: React.ComponentType<{ className?: string }>;
  }>;
}

const NAV_SECTIONS: NavSection[] = [
  {
    title: 'Overview',
    items: [{ label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard }],
  },
  {
    title: 'Engineering',
    items: [
      { label: 'Projects', to: '/projects', icon: FolderKanban },
      { label: 'Delivery', to: '/delivery', icon: Activity },
      { label: 'Sprints', to: '/sprints', icon: Timer },
      { label: 'Pull Requests', to: '/pull-requests', icon: GitPullRequest },
      { label: 'Code Quality', to: '/quality', icon: ShieldCheck },
      { label: 'CI/CD', to: '/cicd', icon: Workflow },
    ],
  },
  {
    title: 'Organization',
    items: [
      { label: 'Teams', to: '/teams', icon: Users },
      { label: 'Risks', to: '/risks', icon: AlertTriangle },
    ],
  },
  {
    title: 'Intelligence',
    items: [
      { label: 'Engineering Copilot', to: '/copilot', icon: Bot },
      { label: 'Reports', to: '/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Configuration',
    items: [
      { label: 'Integrations', to: '/integrations', icon: Plug },
      { label: 'Settings', to: '/settings', icon: Settings },
    ],
  },
];

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
  onOpenHelp: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
  onOpenHelp,
}: SidebarProps) {
  const { session } = useAuth();
  const { workspaces, activeWorkspace, switchWorkspace } = useWorkspace();
  const [wsOpen, setWsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const workspaceInitials = activeWorkspace.name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');

  const content = (isMobile: boolean) => {
    const isCollapsed = !isMobile && collapsed;
    const pillLayoutId = isMobile ? 'sidebar-active-pill-mobile' : 'sidebar-active-pill-desktop';

    return (
      <div className="flex flex-col h-full bg-[var(--bg-sidebar)] dark:bg-[#0F0F15] border-r border-[var(--border-subtle)] dark:border-white/10">
        {/* Brand Header */}
        <div
          className={cn(
            'h-16 flex items-center border-b border-[var(--border-subtle)] dark:border-white/10 shrink-0',
            isCollapsed ? 'px-2 justify-center' : 'px-4 justify-between'
          )}
        >
          <button
            type="button"
            onClick={() => {
              navigate('/dashboard');
              if (isMobile) onCloseMobile();
            }}
            className="focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40 dark:focus-visible:ring-[#A855F7]/40 rounded-lg active:scale-[0.98] transition-transform cursor-pointer"
          >
            <NexusLogo collapsed={isCollapsed} />
          </button>
          {isMobile && (
            <button
              type="button"
              aria-label="Close navigation menu"
              onClick={onCloseMobile}
              className="p-2 rounded-lg text-[var(--text-secondary)] dark:text-[#B4BED0] hover:text-[var(--text-primary)] dark:hover:text-white active:scale-[0.98] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Workspace Switcher */}
        <div className="px-3 pt-3 pb-2 relative shrink-0">
          <button
            type="button"
            onClick={() => setWsOpen((o) => !o)}
            aria-expanded={wsOpen}
            title={activeWorkspace.name}
            className={cn(
              'w-full flex items-center gap-2.5 p-2 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#13131A] hover:border-[var(--border-strong)] dark:hover:border-white/20 transition-all duration-150 active:scale-[0.98] cursor-pointer shadow-[0_1px_2px_rgba(17,17,19,0.03)]',
              isCollapsed && 'justify-center px-1'
            )}
          >
            <span className="w-7 h-7 rounded-lg nx-landing-btn-gradient text-white text-xs font-mono font-semibold flex items-center justify-center shrink-0">
              {workspaceInitials || 'NX'}
            </span>
            {!isCollapsed && (
              <>
                <span className="flex-1 text-left min-w-0">
                  <span className="block text-[13px] font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] truncate">
                    {activeWorkspace.name}
                  </span>
                  <span className="block text-xs text-[var(--text-muted)] dark:text-[#8E8BA0] truncate">
                    Enterprise Workspace
                  </span>
                </span>
                <ChevronDown className={cn('w-3.5 h-3.5 text-[var(--text-muted)] shrink-0 transition-transform', wsOpen && 'rotate-180')} />
              </>
            )}
          </button>

          {wsOpen && (
            <div className="absolute left-3 right-3 top-full mt-1 z-30 bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/15 rounded-2xl shadow-xl p-1.5 space-y-0.5 min-w-[210px]">
              <div className="px-2 py-1 text-xs font-medium text-[var(--text-muted)]">Switch Workspace</div>
              {workspaces.map((ws) => {
                const selected = ws.id === activeWorkspace.id;
                return (
                  <button
                    key={ws.id}
                    type="button"
                    onClick={() => {
                      switchWorkspace(ws.id);
                      setWsOpen(false);
                    }}
                    className={cn(
                      'w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left text-xs transition-all duration-150 active:scale-[0.98] cursor-pointer',
                      selected
                        ? 'bg-[var(--accent-soft)] dark:bg-[#231938] text-[var(--accent-primary)] dark:text-[#EE7444] font-semibold'
                        : 'text-[var(--text-primary)] dark:text-[#E2E8F0] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25]'
                    )}
                  >
                    <span className="truncate">{ws.name}</span>
                    {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Navigation Links with Sliding Active Pill */}
        <nav aria-label="Primary navigation" className="flex-1 overflow-y-auto px-3 py-2 space-y-4">
          {NAV_SECTIONS.map((section) => (
            <div key={section.title} className="space-y-1">
              {!isCollapsed && (
                <div className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--text-muted)] dark:text-[#8E8BA0]">
                  {section.title}
                </div>
              )}
              <ul className="space-y-0.5">
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    location.pathname === item.to ||
                    (item.to !== '/dashboard' && location.pathname.startsWith(`${item.to}/`));

                  return (
                    <li key={item.to} className="relative">
                      <NavLink
                        to={item.to}
                        onClick={() => {
                          if (isMobile) onCloseMobile();
                        }}
                        title={isCollapsed ? item.label : undefined}
                        className={cn(
                          'relative flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] transition-all duration-150 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40 dark:focus-visible:ring-[#A855F7]/40',
                          isCollapsed && 'justify-center px-2',
                          active
                            ? 'text-[var(--accent-primary)] font-semibold dark:text-white'
                            : 'font-medium text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25]/80 hover:text-[var(--text-primary)] dark:hover:text-[#F4F3F8]'
                        )}
                      >
                        {active && (
                          <motion.span
                            layoutId={pillLayoutId}
                            transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                            className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border border-[#DFD0FA] dark:border-[#A855F7]/30 -z-0"
                          />
                        )}
                        <Icon
                          className={cn(
                            'w-4 h-4 shrink-0 relative z-10',
                            active && 'text-[var(--accent-primary)] dark:text-[#EE7444]'
                          )}
                        />
                        {!isCollapsed && <span className="truncate relative z-10">{item.label}</span>}
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        {/* Bottom Controls */}
        <div className="p-3 border-t border-[var(--border-subtle)] dark:border-white/10 space-y-1 shrink-0">
          <button
            type="button"
            onClick={() => {
              onOpenHelp();
              if (isMobile) onCloseMobile();
            }}
            title="Help and documentation"
            className={cn(
              'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[13px] font-medium text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] hover:text-[var(--text-primary)] dark:hover:text-[#F4F3F8] transition-all duration-150 active:scale-[0.98] cursor-pointer',
              isCollapsed && 'justify-center px-2'
            )}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            {!isCollapsed && <span className="truncate">Help &amp; Docs</span>}
          </button>

          <button
            type="button"
            onClick={() => {
              navigate('/settings');
              if (isMobile) onCloseMobile();
            }}
            title={session?.user.name || 'Profile'}
            className={cn(
              'w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] transition-all duration-150 active:scale-[0.98] cursor-pointer',
              isCollapsed && 'justify-center px-2'
            )}
          >
            <span className="w-6 h-6 rounded-full nx-landing-btn-gradient text-white text-xs font-mono font-semibold flex items-center justify-center shrink-0">
              {session?.user.avatar || 'EV'}
            </span>
            {!isCollapsed && (
              <span className="text-left min-w-0 flex-1">
                <span className="block text-[13px] font-medium text-[var(--text-primary)] dark:text-[#F4F3F8] truncate">
                  {session?.user.name}
                </span>
                <span className="block text-xs text-[var(--text-muted)] dark:text-[#8E8BA0] truncate">
                  {session?.user.role}
                </span>
              </span>
            )}
          </button>

          {!isMobile && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className={cn(
                'w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] transition-all duration-150 active:scale-[0.98] cursor-pointer',
                isCollapsed && 'justify-center px-2'
              )}
            >
              {isCollapsed ? (
                <ChevronRight className="w-4 h-4 shrink-0" />
              ) : (
                <>
                  <ChevronLeft className="w-4 h-4 shrink-0" />
                  <span>Collapse sidebar</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    );
  };

  return (
    <>
      {/* Desktop / Tablet Persistent Sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 nx-app-sidebar-sticky sticky top-0 transition-[width] duration-200',
          collapsed ? 'w-[72px]' : 'w-[250px]'
        )}
      >
        {content(false)}
      </aside>

      {/* Mobile Off-Canvas Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex bg-[#0B0B0E]/70 backdrop-blur-xs"
          onClick={onCloseMobile}
        >
          <aside className="w-[270px] max-w-[85vw] h-full rounded-r-2xl overflow-hidden shadow-2xl" onClick={(e) => e.stopPropagation()}>
            {content(true)}
          </aside>
        </div>
      )}
    </>
  );
}

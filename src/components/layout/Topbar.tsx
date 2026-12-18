import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Bot,
  ChevronRight,
  FolderKanban,
  GitPullRequest,
  HelpCircle,
  LogOut,
  Menu,
  Search,
  Settings,
  Sliders,
  User as UserIcon,
  FileBarChart,
} from 'lucide-react';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { engineeringService } from '@/src/services/engineeringService';
import { cn, formatRelativeTime } from '@/src/lib/utils';
import { Dialog } from '@/src/components/ui/Dialog';
import { SearchInput } from '@/src/components/ui/Input';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';

const ROUTE_LABELS: Record<string, string> = {
  dashboard: 'Engineering Overview',
  projects: 'Projects',
  delivery: 'Delivery Intelligence',
  sprints: 'Sprint Intelligence',
  'pull-requests': 'Pull Request Intelligence',
  quality: 'Code Quality Intelligence',
  cicd: 'CI/CD Intelligence',
  teams: 'Engineering Teams',
  risks: 'Engineering Risk Center',
  copilot: 'Engineering Copilot',
  reports: 'Engineering Reports',
  integrations: 'Integrations',
  settings: 'Settings',
};

interface TopbarProps {
  onOpenMobileMenu: () => void;
  onOpenHelp: () => void;
}

export function Topbar({ onOpenMobileMenu, onOpenHelp }: TopbarProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { session, logout } = useAuth();
  const { activeWorkspace, projects, reports, risks } = useWorkspace();
  const { notifications, unreadCount, markAsRead, markAllRead } = useNotifications();

  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [signalOpen, setSignalOpen] = useState(false);

  const segments = location.pathname.split('/').filter(Boolean);
  const pullRequests = useMemo(() => engineeringService.getPullRequests(), []);
  const activeInsights = useMemo(() => engineeringService.getInsights(), []);
  const openRisksCount = useMemo(
    () => risks.filter((r) => r.status !== 'Resolved').length,
    [risks]
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matchedProjects = projects
      .filter((p) => !q || p.name.toLowerCase().includes(q) || p.key.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedPrs = pullRequests
      .filter((pr) => !q || pr.title.toLowerCase().includes(q) || pr.id.toLowerCase().includes(q))
      .slice(0, 4);
    const matchedReports = reports
      .filter((r) => !q || r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q))
      .slice(0, 4);
    return { matchedProjects, matchedPrs, matchedReports };
  }, [searchQuery, projects, pullRequests, reports]);

  const breadcrumbLabel = (seg: string, index: number) => {
    if (ROUTE_LABELS[seg]) return ROUTE_LABELS[seg];
    if (index === 1 && segments[0] === 'projects') {
      return projects.find((p) => p.id === seg)?.name || seg;
    }
    if (index === 1 && segments[0] === 'reports') {
      return reports.find((r) => r.id === seg)?.name || seg;
    }
    if (index === 1 && segments[0] === 'teams') {
      return engineeringService.getTeamById(seg)?.name || seg;
    }
    return seg;
  };

  return (
    <>
      <header className="h-16 px-3 sm:px-6 bg-[#FDF7F6]/90 dark:bg-[#0F0F15]/90 backdrop-blur-md border-b border-[var(--border-subtle)] dark:border-white/10 flex items-center justify-between gap-2 sm:gap-4 sticky top-0 z-30 no-print">
        {/* Left: Mobile menu + Breadcrumbs */}
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 rounded-xl text-[var(--text-secondary)] dark:text-[#CBD5E1] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] active:scale-[0.98] cursor-pointer shrink-0"
          >
            <Menu className="w-5 h-5" />
          </button>

          <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs min-w-0">
            <span className="hidden sm:inline text-[var(--text-muted)] dark:text-[#8E8BA0] truncate max-w-[160px]">
              {activeWorkspace.name}
            </span>
            {segments.map((seg, idx) => {
              const path = '/' + segments.slice(0, idx + 1).join('/');
              const isLast = idx === segments.length - 1;
              return (
                <div key={path} className="flex items-center gap-1.5 min-w-0">
                  <ChevronRight className="w-3.5 h-3.5 text-[var(--text-muted)] dark:text-[#8E8BA0] hidden sm:block shrink-0" />
                  {isLast ? (
                    <span className="font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] truncate max-w-[155px] sm:max-w-[220px]">
                      {breadcrumbLabel(seg, idx)}
                    </span>
                  ) : (
                    <Link
                      to={path}
                      className="text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:text-[var(--text-primary)] dark:hover:text-white truncate max-w-[120px] sm:max-w-[150px]"
                    >
                      {breadcrumbLabel(seg, idx)}
                    </Link>
                  )}
                </div>
              );
            })}
          </nav>
        </div>

        {/* Right: AI Signal Engine, Global Search, Theme, Notifications, Help, Profile */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {/* Live Pulsing AI Signal Engine Status Indicator */}
          <div className="relative hidden lg:block">
            <button
              type="button"
              onClick={() => {
                setSignalOpen((o) => !o);
                setNotifOpen(false);
                setProfileOpen(false);
              }}
              className="h-9 px-3 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#13131A] hover:border-[var(--border-strong)] dark:hover:border-white/20 flex items-center gap-2 text-xs transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#7C3AED] dark:bg-[#EE7444] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[#7C3AED] dark:bg-[#EE7444]" />
              </span>
              <span className="font-medium text-[var(--text-primary)] dark:text-[#F4F3F8]">
                AI Signal Engine Active
              </span>
              <span className="font-display font-semibold text-xs text-[var(--text-muted)] dark:text-[#8E8BA0] tabular-nums">
                {activeInsights.length} signals
              </span>
            </button>

            {signalOpen && (
              <div className="absolute right-0 top-full mt-2 w-[calc(100vw-2rem)] max-w-80 bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/15 rounded-2xl shadow-2xl z-40 p-3.5 space-y-3">
                <div className="flex items-center justify-between pb-2 border-b border-[var(--border-subtle)] dark:border-white/10">
                  <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8]">
                    <Activity className="w-3.5 h-3.5 text-[#7C3AED] dark:text-[#EE7444]" />
                    <span>Signal Engine Telemetry</span>
                  </div>
                  <span className="font-display font-semibold text-xs text-[#7C3AED] dark:text-[#EE7444] tabular-nums">
                    {openRisksCount} open risks
                  </span>
                </div>
                <div className="space-y-2 text-xs">
                  {activeInsights.slice(0, 3).map((ins) => (
                    <button
                      key={ins.id}
                      type="button"
                      onClick={() => {
                        setSignalOpen(false);
                        navigate(ins.targetRoute);
                      }}
                      className="w-full text-left p-2.5 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] hover:bg-[#F5EFFE] dark:hover:bg-[#231938] border border-[var(--border-subtle)] dark:border-white/10 transition-colors cursor-pointer space-y-0.5"
                    >
                      <div className="font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] line-clamp-1">
                        {ins.title}
                      </div>
                      <div className="font-display font-medium text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] tabular-nums">
                        {ins.supportingMetric}
                      </div>
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSignalOpen(false);
                    navigate('/copilot');
                  }}
                  className="w-full flex items-center justify-center gap-1.5 py-2 rounded-xl bg-[var(--accent-soft)] dark:bg-[#231938] text-[var(--accent-primary)] dark:text-[#EE7444] text-xs font-semibold hover:brightness-95 transition-all active:scale-[0.98] cursor-pointer"
                >
                  <Bot className="w-3.5 h-3.5" />
                  <span>Ask Engineering Copilot</span>
                </button>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Global search"
            className="h-9 px-2.5 sm:px-3 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#13131A] text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:border-[var(--border-strong)] dark:hover:border-white/20 flex items-center gap-2 transition-all duration-150 active:scale-[0.98] cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-[var(--text-muted)] dark:text-[#B4BED0]" />
            <span className="hidden xl:inline">Search projects, PRs, reports...</span>
            <kbd className="hidden lg:inline-block px-1.5 py-0.5 text-[11px] font-mono bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 rounded-md text-[var(--text-muted)]">
              ⌘K
            </kbd>
          </button>

          <ThemeToggle />

          {/* Notifications */}
          <div className="relative">
            <button
              type="button"
              aria-label="Notifications"
              onClick={() => {
                setNotifOpen((o) => !o);
                setProfileOpen(false);
                setSignalOpen(false);
              }}
              className="relative p-2 rounded-xl border border-transparent hover:border-[var(--border-subtle)] dark:hover:border-white/15 text-[var(--text-secondary)] dark:text-[#CBD5E1] hover:bg-[var(--bg-surface)] dark:hover:bg-[#1B1B25] hover:text-[var(--text-primary)] dark:hover:text-white active:scale-[0.98] cursor-pointer transition-all duration-150"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full nx-landing-btn-gradient text-white font-mono text-[10px] font-semibold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="fixed left-3 right-3 top-[4.75rem] sm:absolute sm:left-auto sm:right-0 sm:top-full sm:mt-2 sm:w-96 bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/15 rounded-2xl shadow-2xl z-40 overflow-hidden">
                <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)] dark:border-white/10">
                  <span className="text-xs font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] tabular-nums">
                    Notifications ({unreadCount} unread)
                  </span>
                  <button
                    type="button"
                    onClick={markAllRead}
                    className="text-xs font-medium text-[var(--accent-primary)] dark:text-[#EE7444] hover:underline cursor-pointer"
                  >
                    Mark all read
                  </button>
                </div>
                <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border-subtle)] dark:divide-white/10">
                  {notifications.map((n) => (
                    <button
                      key={n.id}
                      type="button"
                      onClick={() => {
                        markAsRead(n.id);
                        setNotifOpen(false);
                        navigate(n.link);
                      }}
                      className={cn(
                        'w-full text-left px-4 py-3 hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] transition-colors cursor-pointer',
                        !n.read && 'bg-[var(--accent-soft)]/70 dark:bg-[#231938]/55'
                      )}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)] mb-0.5">
                        <span className="font-semibold text-[var(--accent-primary)] dark:text-[#EE7444]">{n.category}</span>
                        <span className="font-display font-medium tabular-nums">{formatRelativeTime(n.timestamp)}</span>
                      </div>
                      <p className="text-xs font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8]">{n.title}</p>
                      <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] mt-0.5 line-clamp-2">
                        {n.description}
                      </p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Help */}
          <button
            type="button"
            aria-label="Help and documentation"
            onClick={onOpenHelp}
            className="hidden sm:inline-flex p-2 rounded-xl border border-transparent hover:border-[var(--border-subtle)] dark:hover:border-white/15 text-[var(--text-secondary)] dark:text-[#CBD5E1] hover:bg-[var(--bg-surface)] dark:hover:bg-[#1B1B25] hover:text-[var(--text-primary)] dark:hover:text-white active:scale-[0.98] cursor-pointer transition-all duration-150"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {/* Profile Menu */}
          <div className="relative">
            <button
              type="button"
              aria-label="Account menu"
              onClick={() => {
                setProfileOpen((o) => !o);
                setNotifOpen(false);
                setSignalOpen(false);
              }}
              className="flex items-center gap-2 pl-1.5 pr-1.5 sm:pr-2 py-1 rounded-xl hover:bg-[var(--bg-surface)] dark:hover:bg-[#1B1B25] active:scale-[0.98] transition-all duration-150 cursor-pointer"
            >
              <span className="w-7 h-7 rounded-full nx-landing-btn-gradient text-white font-mono text-xs font-semibold flex items-center justify-center">
                {session?.user.avatar || 'EV'}
              </span>
              <span className="hidden lg:block text-left">
                <span className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#F4F3F8] leading-tight">
                  {session?.user.name}
                </span>
              </span>
            </button>

            {profileOpen && (
              <div className="fixed right-3 top-[4.75rem] sm:absolute sm:right-0 sm:top-full sm:mt-2 w-56 max-w-[calc(100vw-1.5rem)] bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/15 rounded-2xl shadow-2xl z-40 p-1.5">
                <div className="px-3 py-2 border-b border-[var(--border-subtle)] dark:border-white/10 mb-1">
                  <p className="text-xs font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] truncate">
                    {session?.user.name}
                  </p>
                  <p className="text-xs font-display font-medium text-[var(--text-muted)] dark:text-[#8E8BA0] truncate">
                    {session?.user.email}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings?tab=profile');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-primary)] dark:text-[#E2E8F0] rounded-xl hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] cursor-pointer"
                >
                  <UserIcon className="w-3.5 h-3.5 text-[var(--text-muted)] dark:text-[#B4BED0]" />
                  <span>Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings?tab=preferences');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-primary)] dark:text-[#E2E8F0] rounded-xl hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] cursor-pointer"
                >
                  <Sliders className="w-3.5 h-3.5 text-[var(--text-muted)] dark:text-[#B4BED0]" />
                  <span>Preferences</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/settings');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-[var(--text-primary)] dark:text-[#E2E8F0] rounded-xl hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] cursor-pointer"
                >
                  <Settings className="w-3.5 h-3.5 text-[var(--text-muted)] dark:text-[#B4BED0]" />
                  <span>Settings</span>
                </button>
                <div className="my-1 border-t border-[var(--border-subtle)] dark:border-white/10" />
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen(false);
                    logout();
                    navigate('/login');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-rose-600 dark:text-[#F87171] rounded-xl hover:bg-rose-50 dark:hover:bg-[#311A1B] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Global Search Dialog */}
      <Dialog
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search NexusIQ"
        description="Jump directly to demo projects, pull requests, and engineering reports."
        size="lg"
      >
        <div className="space-y-4">
          <SearchInput
            value={searchQuery}
            onChange={setSearchQuery}
            placeholder="Filter by project key, PR title, or report name..."
          />

          <div className="space-y-4">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Projects
              </h3>
              {searchResults.matchedProjects.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No matching projects.</p>
              ) : (
                <div className="space-y-1">
                  {searchResults.matchedProjects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/projects/${p.id}`);
                      }}
                      className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] font-medium text-[var(--text-primary)] dark:text-[#F4F3F8]">
                        <FolderKanban className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#EE7444]" />
                        <span>{p.name}</span>
                      </span>
                      <span className="text-xs font-mono text-[var(--text-muted)]">{p.key}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Pull Requests
              </h3>
              {searchResults.matchedPrs.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No matching pull requests.</p>
              ) : (
                <div className="space-y-1">
                  {searchResults.matchedPrs.map((pr) => (
                    <button
                      key={pr.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/pull-requests?pr=${pr.id}`);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] text-[var(--text-primary)] dark:text-[#F4F3F8] min-w-0">
                        <GitPullRequest className="w-4 h-4 text-[#7C3AED] dark:text-[#C084FC] shrink-0" />
                        <span className="truncate">{pr.title}</span>
                      </span>
                      <span className="text-xs font-mono text-[var(--text-muted)] shrink-0">{pr.id}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Reports
              </h3>
              {searchResults.matchedReports.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)]">No matching reports.</p>
              ) : (
                <div className="space-y-1">
                  {searchResults.matchedReports.map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        navigate(`/reports/${r.id}`);
                      }}
                      className="w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-left hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25] cursor-pointer"
                    >
                      <span className="flex items-center gap-2.5 text-[13px] text-[var(--text-primary)] dark:text-[#F4F3F8] min-w-0">
                        <FileBarChart className="w-4 h-4 text-[#EA6A3B] dark:text-[#EE7444] shrink-0" />
                        <span className="truncate">{r.name}</span>
                      </span>
                      <span className="text-xs text-[var(--text-muted)] shrink-0">{r.category}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </Dialog>
    </>
  );
}

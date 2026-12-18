import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, ShieldAlert } from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input, Select, Textarea } from '@/src/components/ui/Input';
import { Switch } from '@/src/components/ui/Switch';
import { ConfirmDialog } from '@/src/components/ui/Dialog';
import { useAuth } from '@/src/context/AuthContext';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { ThemeMode, useTheme } from '@/src/context/ThemeContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { DATE_RANGE_OPTIONS, DateRangeValue } from '@/src/lib/constants';
import { cn, formatDateTime } from '@/src/lib/utils';

type SettingsTab =
  | 'general'
  | 'profile'
  | 'workspace'
  | 'notifications'
  | 'appearance'
  | 'security'
  | 'preferences';

const SETTINGS_NAV: Array<{ id: SettingsTab; label: string }> = [
  { id: 'general', label: 'General' },
  { id: 'profile', label: 'Profile' },
  { id: 'workspace', label: 'Workspace' },
  { id: 'notifications', label: 'Notifications' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'security', label: 'Security' },
  { id: 'preferences', label: 'Preferences' },
];

export function SettingsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { session, preferences, updateUser, updatePreferences } = useAuth();
  const { activeWorkspace, updateActiveWorkspace, projects, resetDemoData } = useWorkspace();
  const { theme, setTheme } = useTheme();
  const { pushToast } = useNotifications();

  const tabParam = searchParams.get('tab') as SettingsTab | null;
  const [activeTab, setActiveTab] = useState<SettingsTab>(
    tabParam && SETTINGS_NAV.some((n) => n.id === tabParam) ? tabParam : 'general'
  );
  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  // Form states
  const [wsName, setWsName] = useState(activeWorkspace.name);
  const [wsDesc, setWsDesc] = useState(activeWorkspace.description);
  const [wsTimezone, setWsTimezone] = useState(activeWorkspace.timezone);
  const [wsDefaultProj, setWsDefaultProj] = useState(activeWorkspace.defaultProjectId);

  const [fullName, setFullName] = useState(session?.user.name || '');
  const [email, setEmail] = useState(session?.user.email || '');
  const [role, setRole] = useState(session?.user.role || '');

  useEffect(() => {
    const p = searchParams.get('tab') as SettingsTab | null;
    if (p && SETTINGS_NAV.some((n) => n.id === p)) setActiveTab(p);
  }, [searchParams]);

  useEffect(() => {
    setWsName(activeWorkspace.name);
    setWsDesc(activeWorkspace.description);
    setWsTimezone(activeWorkspace.timezone);
    setWsDefaultProj(activeWorkspace.defaultProjectId);
  }, [activeWorkspace]);

  const selectTab = (tab: SettingsTab) => {
    setActiveTab(tab);
    setSearchParams({ tab }, { replace: true });
  };

  const handleSaveGeneral = () => {
    updateActiveWorkspace({
      name: wsName,
      description: wsDesc,
      timezone: wsTimezone,
      defaultProjectId: wsDefaultProj,
    });
    pushToast({ title: 'Workspace settings saved', variant: 'success' });
  };

  const handleSaveProfile = () => {
    const initials = fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? '')
      .join('');
    updateUser({ name: fullName, email, role, avatar: initials || 'EV' });
    pushToast({ title: 'Profile updated', variant: 'success' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Workspace Settings"
        description="Manage workspace configuration, profile details, appearance, notifications, and demo persistence."
      />

      <div className="grid lg:grid-cols-12 gap-5 lg:gap-6 items-start">
        {/* Left Navigation */}
        <Card padding="sm" className="lg:col-span-3 flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible">
          {SETTINGS_NAV.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectTab(item.id)}
                className={cn(
                  'shrink-0 lg:w-full text-left px-3 py-2 rounded-xl text-[13px] font-medium transition-colors cursor-pointer whitespace-nowrap',
                  active
                    ? 'bg-gradient-to-r from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] text-[var(--accent-primary)] dark:text-[#EE7444] font-semibold'
                    : 'text-[var(--text-secondary)] dark:text-[#A4A1B5] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#1B1B25]'
                )}
              >
                {item.label}
              </button>
            );
          })}
        </Card>

        {/* Right Content Panel */}
        <Card className="lg:col-span-9 space-y-5">
          {activeTab === 'general' && (
            <div className="space-y-4">
              <h2 className="text-[16px] font-semibold">General Settings</h2>
              <Input label="Workspace Name" value={wsName} onChange={(e) => setWsName(e.target.value)} />
              <Textarea label="Workspace Description" rows={3} value={wsDesc} onChange={(e) => setWsDesc(e.target.value)} />
              <div className="grid sm:grid-cols-2 gap-4">
                <Select
                  label="Time Zone"
                  value={wsTimezone}
                  onChange={(e) => setWsTimezone(e.target.value)}
                  options={[
                    { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST)' },
                    { value: 'America/New_York', label: 'America/New_York (EST)' },
                    { value: 'Europe/London', label: 'Europe/London (GMT)' },
                    { value: 'UTC', label: 'UTC' },
                  ]}
                />
                <Select
                  label="Default Project Scope"
                  value={wsDefaultProj}
                  onChange={(e) => setWsDefaultProj(e.target.value)}
                  options={[
                    { value: 'all', label: 'All Projects' },
                    ...projects.map((p) => ({ value: p.id, label: p.name })),
                  ]}
                />
              </div>
              <Button size="sm" onClick={handleSaveGeneral}>Save General Settings</Button>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="space-y-4">
              <h2 className="text-[16px] font-semibold">Profile Settings</h2>
              <div className="flex items-center gap-3">
                <span className="w-12 h-12 rounded-full nx-landing-btn-gradient text-white font-semibold flex items-center justify-center shrink-0">
                  {session?.user.avatar || 'EV'}
                </span>
                <div className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">Avatar initials update automatically from your display name.</div>
              </div>
              <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
              <Input label="Role" value={role} onChange={(e) => setRole(e.target.value)} />
              <Button size="sm" onClick={handleSaveProfile}>Save Profile</Button>
            </div>
          )}

          {activeTab === 'workspace' && (
            <div className="space-y-4">
              <h2 className="text-[16px] font-semibold">Workspace & Team Defaults</h2>
              <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 space-y-2 text-xs">
                <div><strong>Workspace ID:</strong> <span className="font-mono">{activeWorkspace.id}</span></div>
                <div><strong>Active Projects:</strong> {projects.length}</div>
                <div><strong>Default Scope:</strong> {wsDefaultProj === 'all' ? 'All Projects' : wsDefaultProj}</div>
              </div>
              <Switch
                label="Enable Copilot prompt suggestions"
                description="Show recommended engineering queries inside the Copilot workspace."
                checked={preferences.copilotSuggestions}
                onChange={(val) => {
                  updatePreferences({ copilotSuggestions: val });
                  pushToast({ title: 'Workspace preference updated', variant: 'info' });
                }}
              />
            </div>
          )}

          {activeTab === 'notifications' && (
            <div className="space-y-4">
              <h2 className="text-[16px] font-semibold">Notification Settings</h2>
              <div className="space-y-4 divide-y divide-[var(--border-subtle)] dark:divide-white/10">
                <div className="pt-1">
                  <Switch
                    label="Risk alerts"
                    description="Notify when critical or high-severity delivery risks are flagged."
                    checked={preferences.riskAlerts}
                    onChange={(v) => updatePreferences({ riskAlerts: v })}
                  />
                </div>
                <div className="pt-4">
                  <Switch
                    label="Build failures"
                    description="Surface repeated Jenkins pipeline failures in the notification feed."
                    checked={preferences.buildFailures}
                    onChange={(v) => updatePreferences({ buildFailures: v })}
                  />
                </div>
                <div className="pt-4">
                  <Switch
                    label="Sprint updates"
                    description="Receive Sprint 48 milestone and blocker status changes."
                    checked={preferences.sprintUpdates}
                    onChange={(v) => updatePreferences({ sprintUpdates: v })}
                  />
                </div>
                <div className="pt-4">
                  <Switch
                    label="Weekly reports (Demo preference)"
                    description="Stores weekly digest preference locally; live email delivery requires backend integration."
                    checked={preferences.weeklyReports}
                    onChange={(v) => updatePreferences({ weeklyReports: v })}
                  />
                </div>
                <div className="pt-4">
                  <Switch
                    label="Copilot suggestions"
                    description="Display contextual insights and Copilot shortcuts across modules."
                    checked={preferences.copilotSuggestions}
                    onChange={(v) => updatePreferences({ copilotSuggestions: v })}
                  />
                </div>
              </div>
            </div>
          )}

          {activeTab === 'appearance' && (
            <div className="space-y-5">
              <h2 className="text-[16px] font-semibold">Appearance</h2>
              <div className="grid sm:grid-cols-3 gap-3">
                {(
                  [
                    { id: 'light', title: 'Light Mode', desc: 'Warm blush-ivory workspace canvas' },
                    { id: 'dark', title: 'Dark Mode', desc: 'Obsidian violet & coral slate' },
                    { id: 'system', title: 'System Preference', desc: 'Match OS color scheme' },
                  ] as Array<{ id: ThemeMode; title: string; desc: string }>
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      setTheme(opt.id);
                      pushToast({ title: `Theme set to ${opt.title}`, variant: 'info' });
                    }}
                    className={cn(
                      'p-4 rounded-2xl border text-left transition-colors cursor-pointer',
                      theme === opt.id
                        ? 'border-[#7C3AED] dark:border-[#EE7444] bg-gradient-to-br from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18]'
                        : 'border-[var(--border-subtle)] dark:border-white/10 hover:border-[var(--border-strong)]'
                    )}
                  >
                    <div className="text-sm font-semibold">{opt.title}</div>
                    <div className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] mt-0.5">{opt.desc}</div>
                  </button>
                ))}
              </div>

              <div className="pt-2 border-t border-[var(--border-subtle)] dark:border-white/10">
                <Switch
                  label="Compact workspace density"
                  description="Reduce vertical page padding for higher information density."
                  checked={preferences.compactDensity}
                  onChange={(v) => updatePreferences({ compactDensity: v })}
                />
              </div>
            </div>
          )}

          {activeTab === 'security' && (
            <div className="space-y-4">
              <h2 className="text-[16px] font-semibold">Security & Session</h2>
              <div className="p-4 rounded-xl bg-gradient-to-r from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border border-[#DFD0FA] dark:border-[#A855F7]/30 flex items-start gap-3 text-xs text-[var(--accent-primary)] dark:text-[#EE7444]">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="leading-relaxed">
                  <strong>Demo Authentication Notice:</strong> This frontend session is simulated via LocalStorage and is not production-secure authentication. Production security, SSO federation, and token validation require a dedicated backend API (such as Spring Boot with OIDC/OAuth2).
                </p>
              </div>
              <div className="p-4 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] border border-[var(--border-subtle)] dark:border-white/10 space-y-2 text-xs">
                <div><strong>Session Mode:</strong> Simulated Frontend Demo (<span className="font-mono">{session?.mode}</span>)</div>
                <div><strong>Signed-in User:</strong> {session?.user.email}</div>
                <div><strong>Session Initialized:</strong> {session?.signedInAt ? formatDateTime(session.signedInAt) : '—'}</div>
              </div>
            </div>
          )}

          {activeTab === 'preferences' && (
            <div className="space-y-5">
              <h2 className="text-[16px] font-semibold">Preferences & Demo State</h2>
              <Select
                label="Default Analytics Time Window"
                value={preferences.defaultDateRange}
                onChange={(e) => {
                  updatePreferences({ defaultDateRange: e.target.value as DateRangeValue });
                  pushToast({ title: 'Default date range updated', variant: 'info' });
                }}
                options={DATE_RANGE_OPTIONS.map((d) => ({ value: d.value, label: d.label }))}
              />

              <div className="pt-4 border-t border-[var(--border-subtle)] dark:border-white/10 space-y-3">
                <div>
                  <h3 className="text-sm font-semibold">Reset Demonstration Data</h3>
                  <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] mt-0.5">
                    Restore all projects, integrations, risks, reports, and Copilot conversations back to initial deterministic seed data.
                  </p>
                </div>
                <Button variant="outline" size="sm" onClick={() => setResetConfirmOpen(true)}>
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset Demo Data</span>
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>

      <ConfirmDialog
        open={resetConfirmOpen}
        onClose={() => setResetConfirmOpen(false)}
        title="Reset Demonstration Data"
        description="This will restore projects, integration states, risks, reports, and notifications to their original seeded defaults."
        confirmLabel="Reset Demo Data"
        onConfirm={() => {
          resetDemoData();
          pushToast({ title: 'Demo data restored to defaults', variant: 'success' });
        }}
      />
    </div>
  );
}

import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  AlertTriangle,
  Info,
  Plug,
  RefreshCw,
  Settings2,
  ShieldAlert,
} from 'lucide-react';
import { PageHeader } from '@/src/components/ui/PageHeader';
import { Card } from '@/src/components/ui/Card';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { ProviderIcon } from '@/src/components/ui/ProviderIcon';
import { StatusBadge, getToneForValue } from '@/src/components/ui/StatusBadge';
import { Dialog } from '@/src/components/ui/Dialog';
import { EmptyState } from '@/src/components/ui/EmptyState';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { integrationService } from '@/src/services/integrationService';
import { engineeringService } from '@/src/services/engineeringService';
import { Integration, IntegrationProvider } from '@/src/types/integration';
import { cn, formatDateTime, formatRelativeTime } from '@/src/lib/utils';

const PROVIDERS: IntegrationProvider[] = ['github', 'jira', 'sonarqube', 'jenkins'];

export function IntegrationsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { integrations, setIntegrations, projects } = useWorkspace();
  const { pushToast } = useNotifications();

  const initialParam = searchParams.get('provider') as IntegrationProvider | null;
  const [selectedProvider, setSelectedProvider] = useState<IntegrationProvider>(
    initialParam && PROVIDERS.includes(initialParam) ? initialParam : 'github'
  );
  const [configModalOpen, setConfigModalOpen] = useState(false);
  const [syncing, setSyncing] = useState(false);

  // Config modal form state
  const [cfgDisplayName, setCfgDisplayName] = useState('');
  const [cfgField1, setCfgField1] = useState('');
  const [cfgField2, setCfgField2] = useState('');
  const [cfgField3, setCfgField3] = useState('');

  useEffect(() => {
    const p = searchParams.get('provider') as IntegrationProvider | null;
    if (p && PROVIDERS.includes(p)) {
      setSelectedProvider(p);
    }
  }, [searchParams]);

  const activeIntegration = useMemo(
    () => integrations.find((i) => i.provider === selectedProvider) || integrations[0],
    [integrations, selectedProvider]
  );

  const selectProvider = (provider: IntegrationProvider) => {
    setSelectedProvider(provider);
    setSearchParams({ provider }, { replace: true });
  };

  const openConfigure = (item: Integration) => {
    setCfgDisplayName(item.displayName);
    if (item.provider === 'github') {
      setCfgField1(item.settings.organization || '');
      setCfgField2(item.settings.repositories || '');
      setCfgField3(item.settings.defaultBranch || 'main');
    } else if (item.provider === 'jira') {
      setCfgField1(item.settings.workspace || '');
      setCfgField2(item.settings.projectKeys || '');
      setCfgField3(item.settings.serverUrl || '');
    } else if (item.provider === 'sonarqube') {
      setCfgField1(item.settings.serverUrl || '');
      setCfgField2(item.settings.projectKeys || '');
      setCfgField3(item.settings.qualityGatePolicy || '');
    } else {
      setCfgField1(item.settings.serverUrl || '');
      setCfgField2(item.settings.pipelineFilter || '');
      setCfgField3('');
    }
    setConfigModalOpen(true);
  };

  const handleSaveConfig = () => {
    let settings: Integration['settings'] = {};
    if (activeIntegration.provider === 'github') {
      settings = { organization: cfgField1, repositories: cfgField2, defaultBranch: cfgField3 };
    } else if (activeIntegration.provider === 'jira') {
      settings = { workspace: cfgField1, projectKeys: cfgField2, serverUrl: cfgField3 };
    } else if (activeIntegration.provider === 'sonarqube') {
      settings = { serverUrl: cfgField1, projectKeys: cfgField2, qualityGatePolicy: cfgField3 };
    } else {
      settings = { serverUrl: cfgField1, pipelineFilter: cfgField2 };
    }
    const updated = integrationService.updateConfig(
      activeIntegration.provider,
      cfgDisplayName,
      settings
    );
    setIntegrations(updated);
    setConfigModalOpen(false);
    pushToast({
      title: `${activeIntegration.name} configuration saved`,
      description: 'Updated local demonstration integration state.',
      variant: 'success',
    });
  };

  const handleToggleConnection = (item: Integration) => {
    const updated = integrationService.toggleConnection(item.provider);
    setIntegrations(updated);
    const nextState = item.status === 'Connected' ? 'Disconnected' : 'Connected';
    pushToast({
      title: `${item.name} ${nextState.toLowerCase()}`,
      description: 'Demo integration state persisted in LocalStorage.',
      variant: nextState === 'Connected' ? 'success' : 'warning',
    });
  };

  const handleSimulateSync = (simulateError = false) => {
    if (activeIntegration.status === 'Disconnected') {
      pushToast({
        title: 'Provider disconnected',
        description: `Reconnect ${activeIntegration.name} before triggering a simulated sync.`,
        variant: 'warning',
      });
      return;
    }
    setSyncing(true);
    window.setTimeout(() => {
      const updated = integrationService.simulateSync(activeIntegration.provider, simulateError);
      setIntegrations(updated);
      setSyncing(false);
      pushToast({
        title: simulateError ? `${activeIntegration.name} sync error simulated` : `${activeIntegration.name} synced`,
        description: simulateError
          ? 'Simulated rate-limit warning added to sync history.'
          : 'Demo telemetry refreshed.',
        variant: simulateError ? 'error' : 'success',
      });
    }, 350);
  };

  // Correlated metrics per provider
  const prs = engineeringService.getPullRequests();
  const sprints = engineeringService.getSprints();
  const quality = engineeringService.getQualityMetrics();
  const builds = engineeringService.getBuilds();

  const providerSpecificMetrics = useMemo(() => {
    if (activeIntegration.provider === 'github') {
      return [
        { label: 'Organization', value: activeIntegration.settings.organization || 'nexusiq-org' },
        { label: 'Repository Count', value: `${projects.length} repos` },
        { label: 'Active Open PRs', value: `${prs.filter((p) => p.status !== 'Merged').length}` },
        { label: 'Weekly Commits / Reviews', value: '96 commits · 38 reviews' },
      ];
    }
    if (activeIntegration.provider === 'jira') {
      const activeSprint = sprints[0];
      return [
        { label: 'Jira Workspace', value: activeIntegration.settings.workspace || 'nexusiq-prod' },
        { label: 'Project Keys', value: activeIntegration.settings.projectKeys || 'CPA, CHK, TIP' },
        { label: 'Active Sprint', value: activeSprint.name.split('—')[0].trim() },
        {
          label: 'Open / Blocked Issues',
          value: `${activeSprint.issues.filter((i) => i.status !== 'Done').length} open · ${activeSprint.issues.filter((i) => i.status === 'Blocked').length} blocked`,
        },
      ];
    }
    if (activeIntegration.provider === 'sonarqube') {
      const passed = quality.filter((q) => q.qualityGate === 'Passed').length;
      const avgCov = (quality.reduce((a, q) => a + q.coverage, 0) / quality.length).toFixed(1);
      const debt = quality.reduce((a, q) => a + q.technicalDebtHours, 0);
      return [
        { label: 'Server URL', value: activeIntegration.settings.serverUrl || 'sonar.internal.nexusiq.io' },
        { label: 'Quality Gates', value: `${passed} / ${quality.length} Passed` },
        { label: 'Portfolio Coverage', value: `${avgCov}%` },
        { label: 'Technical Debt', value: `${debt}h` },
      ];
    }
    const success = builds.filter((b) => b.status === 'Success').length;
    const failed = builds.filter((b) => b.status === 'Failed').length;
    const avgSec = Math.round(builds.reduce((a, b) => a + b.durationSec, 0) / builds.length);
    return [
      { label: 'Jenkins Server', value: activeIntegration.settings.serverUrl || 'ci.internal.nexusiq.io' },
      { label: 'Monitored Pipelines', value: '5 pipelines' },
      { label: 'Build Success Rate', value: `${((success / builds.length) * 100).toFixed(1)}% (${failed} failed)` },
      { label: 'Average Duration', value: `${Math.floor(avgSec / 60)}m ${avgSec % 60}s` },
    ];
  }, [activeIntegration, projects.length, prs, sprints, quality, builds]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Connected Engineering Ecosystem"
        description="Connect your tools and bring your engineering workflows into one intelligence layer."
      />

      <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)] flex items-center gap-2.5 text-xs text-[var(--text-secondary)]">
        <Info className="w-4 h-4 text-[var(--accent-primary)] shrink-0" />
        <span>
          Demo integration — no live provider API is connected. Connection status, configuration edits, and sync events are simulated locally.
        </span>
      </div>

      {/* 4 Primary Provider Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {integrations.map((item) => {
          const isSelected = item.provider === selectedProvider;
          return (
            <Card
              key={item.id}
              className={cn(
                'flex flex-col justify-between gap-4 transition-colors',
                isSelected && 'border-[var(--accent-primary)] ring-1 ring-[var(--accent-primary)]/30'
              )}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2 min-w-0">
                  <div className="flex items-center gap-2.5 min-w-0 flex-1">
                    <ProviderIcon provider={item.provider} />
                    <div className="min-w-0 flex-1">
                      <h2 className="text-sm font-semibold text-[var(--text-primary)] truncate">{item.name}</h2>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {item.displayName}
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={item.status} tone={getToneForValue(item.status)} />
                </div>

                <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                  {item.description}
                </p>

                <div className="text-xs text-[var(--text-muted)]">
                  Last sync: {item.lastSyncAt ? formatRelativeTime(item.lastSyncAt) : 'Never'}
                </div>
              </div>

              <div className="pt-3 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-2">
                <Button
                  size="sm"
                  variant={isSelected ? 'primary' : 'outline'}
                  onClick={() => selectProvider(item.provider)}
                >
                  View details
                </Button>
                <Button size="sm" variant="ghost" onClick={() => openConfigure(item)}>
                  Configure
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleToggleConnection(item)}
                  className={item.status === 'Connected' ? 'text-[#E11D48] dark:text-[#FB7185]' : 'text-[#0D9488] dark:text-[#34D399]'}
                >
                  {item.status === 'Disconnected' ? 'Connect' : 'Disconnect'}
                </Button>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Provider Selector Tabs + Dynamic Provider Workspace */}
      <div className="grid lg:grid-cols-12 gap-5 items-start">
        <Card padding="sm" className="lg:col-span-3 flex lg:flex-col gap-1 overflow-x-auto">
          <div className="hidden lg:block px-2.5 py-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Select Provider
          </div>
          {integrations.map((item) => {
            const active = item.provider === selectedProvider;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectProvider(item.provider)}
                className={cn(
                  'shrink-0 lg:w-full flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors cursor-pointer whitespace-nowrap',
                  active
                    ? 'bg-gradient-to-r from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] text-[var(--accent-primary)] font-semibold'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-surface-subtle)]'
                )}
              >
                <span className="flex items-center gap-2.5">
                  <ProviderIcon provider={item.provider} className="w-7 h-7" />
                  <span>{item.name}</span>
                </span>
                <span className="text-xs opacity-80 hidden sm:inline">{item.status}</span>
              </button>
            );
          })}
        </Card>

        <div className="lg:col-span-9 space-y-5">
          <Card className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-3">
                <ProviderIcon provider={activeIntegration.provider} className="w-11 h-11" />
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">{activeIntegration.name} Integration</h2>
                    <StatusBadge
                      label={activeIntegration.status}
                      tone={getToneForValue(activeIntegration.status)}
                    />
                  </div>
                  <p className="text-xs text-[var(--text-secondary)] mt-0.5">
                    {activeIntegration.description}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button size="sm" variant="outline" onClick={() => openConfigure(activeIntegration)}>
                  <Settings2 className="w-3.5 h-3.5" />
                  <span>Configure {activeIntegration.name}</span>
                </Button>
                <Button
                  size="sm"
                  variant="primary"
                  loading={syncing}
                  onClick={() => handleSimulateSync(false)}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Simulate Sync</span>
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleSimulateSync(true)}
                  title="Test simulated error handling"
                >
                  <AlertTriangle className="w-3.5 h-3.5 text-[#D99A24]" />
                  <span>Test Error</span>
                </Button>
              </div>
            </div>

            {activeIntegration.status === 'Disconnected' ? (
              <EmptyState
                icon={<Plug className="w-5 h-5" />}
                title={`${activeIntegration.name} is currently disconnected`}
                description="Connect this demo provider to resume simulated metric ingestion and sync history tracking."
                actionLabel={`Connect ${activeIntegration.name} (Demo)`}
                onAction={() => handleToggleConnection(activeIntegration)}
              />
            ) : (
              <>
                {activeIntegration.status === 'Sync Error' && (
                  <div className="p-3 rounded-xl bg-[#FEF2F2] dark:bg-[#311A1B] border border-[#F8CCCC] dark:border-[#4E2627] text-xs text-[#BE123C] dark:text-[#FB7185]">
                    Simulated sync error active. Click &ldquo;Simulate Sync&rdquo; to restore healthy demo sync state.
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {providerSpecificMetrics.map((m) => (
                    <div
                      key={m.label}
                      className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] border border-[var(--border-subtle)]"
                    >
                      <span className="text-[var(--text-muted)] block">{m.label}</span>
                      <span className="font-semibold text-[var(--text-primary)] mt-1 block break-words">
                        {m.value}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Provider Configuration Summary */}
                <div className="space-y-2 text-xs">
                  <h3 className="font-semibold text-[var(--text-primary)]">
                    Active Configuration ({activeIntegration.displayName})
                  </h3>
                  <div className="grid sm:grid-cols-2 gap-3 p-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)]">
                    {Object.entries(activeIntegration.settings).map(([key, val]) => (
                      <div key={key}>
                        <span className="text-[var(--text-muted)] capitalize block">{key.replace(/([A-Z])/g, ' $1')}</span>
                        <span className="font-mono text-[var(--text-primary)] break-all">
                          {val || '—'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}

            {/* Sync History */}
            <div className="space-y-2.5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Simulated Sync History
              </h3>
              <div className="divide-y divide-[var(--border-subtle)] border border-[var(--border-subtle)] rounded-2xl overflow-hidden">
                {activeIntegration.syncHistory.map((h) => (
                  <div key={h.id} className="p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div className="space-y-0.5">
                      <div className="font-medium text-[var(--text-primary)]">{h.summary}</div>
                      <div className="text-xs text-[var(--text-muted)]">
                        {formatDateTime(h.timestamp)} · {h.recordsProcessed} records · {h.durationSec}s
                      </div>
                    </div>
                    <StatusBadge label={h.status} tone={getToneForValue(h.status)} />
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Provider Configuration Dialog */}
      <Dialog
        open={configModalOpen}
        onClose={() => setConfigModalOpen(false)}
        title={`Configure ${activeIntegration.name}`}
        description="Update non-secret workspace metadata for this demonstration integration."
        footer={
          <>
            <Button variant="outline" size="sm" onClick={() => setConfigModalOpen(false)}>
              Cancel
            </Button>
            <Button size="sm" onClick={handleSaveConfig}>
              Save Configuration
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3 rounded-xl bg-gradient-to-br from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--accent-primary)]">
            <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
            <span>
              Secure credential management will be provided through the NexusIQ backend. Do not enter real API tokens or secrets here.
            </span>
          </div>

          <Input
            label="Display Name"
            value={cfgDisplayName}
            onChange={(e) => setCfgDisplayName(e.target.value)}
          />

          {activeIntegration.provider === 'github' && (
            <>
              <Input label="GitHub Organization" value={cfgField1} onChange={(e) => setCfgField1(e.target.value)} />
              <Input label="Monitored Repositories" value={cfgField2} onChange={(e) => setCfgField2(e.target.value)} />
              <Input label="Default Branch" value={cfgField3} onChange={(e) => setCfgField3(e.target.value)} />
            </>
          )}

          {activeIntegration.provider === 'jira' && (
            <>
              <Input label="Jira Workspace" value={cfgField1} onChange={(e) => setCfgField1(e.target.value)} />
              <Input label="Project Keys" value={cfgField2} onChange={(e) => setCfgField2(e.target.value)} />
              <Input label="Server URL Placeholder" value={cfgField3} onChange={(e) => setCfgField3(e.target.value)} />
            </>
          )}

          {activeIntegration.provider === 'sonarqube' && (
            <>
              <Input label="SonarQube Server URL Placeholder" value={cfgField1} onChange={(e) => setCfgField1(e.target.value)} />
              <Input label="Project Association Keys" value={cfgField2} onChange={(e) => setCfgField2(e.target.value)} />
              <Input label="Quality Gate Policy" value={cfgField3} onChange={(e) => setCfgField3(e.target.value)} />
            </>
          )}

          {activeIntegration.provider === 'jenkins' && (
            <>
              <Input label="Jenkins Server URL Placeholder" value={cfgField1} onChange={(e) => setCfgField1(e.target.value)} />
              <Input label="Pipeline Filter Pattern" value={cfgField2} onChange={(e) => setCfgField2(e.target.value)} />
            </>
          )}
        </div>
      </Dialog>
    </div>
  );
}

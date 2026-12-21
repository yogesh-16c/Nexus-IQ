import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Eye,
  EyeOff,
  PlugZap,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { Dialog } from '@/src/components/ui/Dialog';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { useNotifications } from '@/src/context/NotificationContext';
import { useWorkspace } from '@/src/context/WorkspaceContext';
import { integrationService } from '@/src/services/integrationService';
import {
  ConnectionTestResult,
  Integration,
  IntegrationSettings,
} from '@/src/types/integration';
import { cn } from '@/src/lib/utils';

interface ConfigureIntegrationModalProps {
  integration: Integration | null;
  open: boolean;
  onClose: () => void;
}

interface PasswordTokenFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (val: string) => void;
  placeholder: string;
  hint: string;
  alreadyConfigured?: boolean;
}

function PasswordTokenField({
  id,
  label,
  value,
  onChange,
  placeholder,
  hint,
  alreadyConfigured,
}: PasswordTokenFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between gap-2">
        <label htmlFor={id} className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]">
          {label}
        </label>
        {alreadyConfigured && !value && (
          <span className="text-[11px] font-medium text-[#0D9488] dark:text-[#34D399]">
            Token saved in session
          </span>
        )}
      </div>
      <div className="relative">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          autoComplete="new-password"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={alreadyConfigured ? 'Leave blank to keep existing token' : placeholder}
          className="w-full h-9.5 pl-3 pr-10 text-[13px] rounded-xl border border-[var(--border-subtle)] dark:border-white/15 bg-[var(--bg-surface)] dark:bg-[#13131A] text-[var(--text-primary)] dark:text-[#F4F3F8] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 dark:focus:ring-[#A855F7]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#A855F7]"
        />
        <button
          type="button"
          aria-label={visible ? `Hide ${label}` : `Show ${label}`}
          onClick={() => setVisible((v) => !v)}
          className="absolute right-2.5 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer"
        >
          {visible ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
        </button>
      </div>
      <p className="text-xs text-[var(--text-muted)] dark:text-[#8E8BA0]">{hint}</p>
    </div>
  );
}

export function ConfigureIntegrationModal({
  integration,
  open,
  onClose,
}: ConfigureIntegrationModalProps) {
  const { setIntegrations } = useWorkspace();
  const { pushToast } = useNotifications();

  const [displayName, setDisplayName] = useState('');
  const [organization, setOrganization] = useState('');
  const [repositories, setRepositories] = useState('');
  const [baseApiUrl, setBaseApiUrl] = useState('https://api.github.com');
  const [serverUrl, setServerUrl] = useState('');
  const [accountEmail, setAccountEmail] = useState('');
  const [projectKeys, setProjectKeys] = useState('');
  const [username, setUsername] = useState('');
  const [jobNames, setJobNames] = useState('');
  const [token, setToken] = useState('');
  const [hasSessionToken, setHasSessionToken] = useState(false);

  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ConnectionTestResult | null>(null);

  useEffect(() => {
    if (!open || !integration) return;
    setDisplayName(integration.displayName || '');
    setToken('');
    setTestResult(null);
    setHasSessionToken(Boolean(integrationService.getSessionToken(integration.provider)));

    if (integration.provider === 'github') {
      setOrganization(integration.settings.organization || '');
      setRepositories(integration.settings.repositories || '');
      setBaseApiUrl(integration.settings.baseApiUrl || 'https://api.github.com');
    } else if (integration.provider === 'jira') {
      setServerUrl(integration.settings.serverUrl || 'https://your-org.atlassian.net');
      setAccountEmail(integration.settings.accountEmail || '');
      setProjectKeys(integration.settings.projectKeys || '');
    } else if (integration.provider === 'jenkins') {
      setServerUrl(integration.settings.serverUrl || 'https://jenkins.example.com');
      setUsername(integration.settings.username || '');
      setJobNames(integration.settings.jobNames || integration.settings.pipelineFilter || '');
    } else {
      setServerUrl(integration.settings.serverUrl || 'https://sonarcloud.io');
      setProjectKeys(integration.settings.projectKeys || '');
      setOrganization(integration.settings.organization || '');
    }
  }, [open, integration]);

  if (!integration) return null;

  const buildSettingsPayload = (): IntegrationSettings => {
    if (integration.provider === 'github') {
      return {
        organization: organization.trim(),
        repositories: repositories.trim(),
        baseApiUrl: baseApiUrl.trim() || 'https://api.github.com',
      };
    }
    if (integration.provider === 'jira') {
      return {
        serverUrl: serverUrl.trim(),
        accountEmail: accountEmail.trim(),
        projectKeys: projectKeys.trim(),
        workspace: serverUrl.trim().replace(/^https?:\/\//, ''),
      };
    }
    if (integration.provider === 'jenkins') {
      return {
        serverUrl: serverUrl.trim(),
        username: username.trim(),
        jobNames: jobNames.trim(),
        pipelineFilter: jobNames.trim(),
      };
    }
    return {
      serverUrl: serverUrl.trim(),
      projectKeys: projectKeys.trim(),
      organization: organization.trim(),
    };
  };

  const handleTestConnection = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await integrationService.testConnection({
      provider: integration.provider,
      displayName,
      settings: buildSettingsPayload(),
      token,
    });
    setTestResult(result);
    setTesting(false);
    pushToast({
      title: result.title,
      description: result.detail,
      variant: result.status === 'success' ? 'success' : result.status === 'warning' ? 'warning' : 'error',
    });
  };

  const handleSave = () => {
    const settings = buildSettingsPayload();
    const updated = integrationService.updateConfig(
      integration.provider,
      displayName,
      settings,
      token
    );
    setIntegrations(updated);
    onClose();
    pushToast({
      title: `${integration.name} settings saved`,
      description: token.trim()
        ? 'Configuration updated. Token is kept in session memory only (not written to browser storage).'
        : 'Configuration updated for your workspace.',
      variant: 'success',
    });
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={`Configure ${integration.name}`}
      description={`Update connection details and test access for ${integration.name}.`}
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onClose}>
            Cancel
          </Button>
          <Button
            variant="outline"
            size="sm"
            loading={testing}
            onClick={handleTestConnection}
          >
            <PlugZap className="w-3.5 h-3.5" />
            <span>Test Connection</span>
          </Button>
          <Button size="sm" onClick={handleSave}>
            Save Configuration
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="p-3 rounded-xl bg-gradient-to-br from-[#F5EFFE] to-[#FFF1EB] dark:from-[#261B3D] dark:to-[#2D1A18] border border-[var(--border-subtle)] flex items-start gap-2.5 text-xs text-[var(--accent-primary)]">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            API tokens are masked and kept only in active session memory for connection testing — they are never saved in plaintext browser storage.
          </span>
        </div>

        {integration.provider === 'github' && (
          <>
            <Input
              label="Display Name"
              placeholder="NexusIQ GitHub Org"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Input
              label="Organization / Owner"
              placeholder="my-org or your GitHub username"
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
            />
            <Input
              label="Repositories"
              placeholder="nexusiq-backend, nexusiq-frontend"
              hint="Comma-separated repository names."
              value={repositories}
              onChange={(e) => setRepositories(e.target.value)}
            />
            <PasswordTokenField
              id="github-pat"
              label="Personal Access Token"
              value={token}
              onChange={setToken}
              placeholder="ghp_... or fine-grained token"
              hint="Needed for REST API auth via Authorization: Bearer {token}."
              alreadyConfigured={hasSessionToken}
            />
            <Input
              label="Base API URL (optional)"
              placeholder="https://api.github.com"
              hint="Defaults to https://api.github.com. Only needed if you use GitHub Enterprise."
              value={baseApiUrl}
              onChange={(e) => setBaseApiUrl(e.target.value)}
            />
          </>
        )}

        {integration.provider === 'jira' && (
          <>
            <Input
              label="Display Name"
              placeholder="NexusIQ Prod Jira"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Input
              label="Server URL"
              type="url"
              placeholder="https://your-org.atlassian.net"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
            />
            <Input
              label="Account Email"
              type="email"
              placeholder="you@company.com"
              hint="Required with the token for Basic Auth."
              value={accountEmail}
              onChange={(e) => setAccountEmail(e.target.value)}
            />
            <PasswordTokenField
              id="jira-api-token"
              label="API Token"
              value={token}
              onChange={setToken}
              placeholder="Paste Atlassian API token"
              hint="Generated from Atlassian Account Settings."
              alreadyConfigured={hasSessionToken}
            />
            <Input
              label="Project Keys"
              placeholder="CPA, CHK, TIP, SSO, UIF, RGA"
              hint="Comma-separated Jira project keys."
              value={projectKeys}
              onChange={(e) => setProjectKeys(e.target.value)}
            />
          </>
        )}

        {integration.provider === 'jenkins' && (
          <>
            <Input
              label="Display Name"
              placeholder="NexusIQ CI Jenkins"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Input
              label="Server URL"
              type="url"
              placeholder="https://jenkins.example.com"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
            />
            <Input
              label="Username"
              placeholder="Jenkins account username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <PasswordTokenField
              id="jenkins-api-token"
              label="API Token"
              value={token}
              onChange={setToken}
              placeholder="Paste Jenkins API token"
              hint="Generated under your Jenkins profile → Security (avoids CSRF crumb issues on API calls)."
              alreadyConfigured={hasSessionToken}
            />
            <Input
              label="Job / Pipeline Names"
              placeholder="nexusiq-main-pipeline, nexusiq-api-build"
              hint="Comma-separated Jenkins job or pipeline names."
              value={jobNames}
              onChange={(e) => setJobNames(e.target.value)}
            />
          </>
        )}

        {integration.provider === 'sonarqube' && (
          <>
            <Input
              label="Display Name"
              placeholder="NexusIQ Code Quality"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
            />
            <Input
              label="Server URL"
              type="url"
              placeholder="https://sonarqube.example.com (or https://sonarcloud.io)"
              value={serverUrl}
              onChange={(e) => setServerUrl(e.target.value)}
            />
            <PasswordTokenField
              id="sonarqube-user-token"
              label="User Token"
              value={token}
              onChange={setToken}
              placeholder="Paste SonarQube user token"
              hint="Generated in SonarQube UI (Authorization: Bearer {token})."
              alreadyConfigured={hasSessionToken}
            />
            <Input
              label="Project Key(s)"
              placeholder="nexusiq-backend, nexusiq-frontend"
              hint="Comma-separated SonarQube project key(s)."
              value={projectKeys}
              onChange={(e) => setProjectKeys(e.target.value)}
            />
            <Input
              label="Organization (optional)"
              placeholder="your-sonarcloud-org"
              hint="Only needed for SonarCloud."
              value={organization}
              onChange={(e) => setOrganization(e.target.value)}
            />
          </>
        )}

        {testResult && (
          <div
            role="status"
            className={cn(
              'p-3 rounded-xl border flex items-start gap-2.5 text-xs',
              testResult.status === 'success' &&
                'bg-emerald-50 dark:bg-[#132C22] border-emerald-200 dark:border-[#1E4736] text-emerald-800 dark:text-[#34D399]',
              testResult.status === 'warning' &&
                'bg-amber-50 dark:bg-[#2F2514] border-amber-200 dark:border-[#4D3B1A] text-amber-800 dark:text-[#FBBF24]',
              testResult.status === 'error' &&
                'bg-rose-50 dark:bg-[#311A1B] border-rose-200 dark:border-[#4E2627] text-rose-800 dark:text-[#FB7185]'
            )}
          >
            {testResult.status === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />}
            {testResult.status === 'warning' && <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />}
            {testResult.status === 'error' && <XCircle className="w-4 h-4 shrink-0 mt-0.5" />}
            <div className="space-y-0.5 min-w-0">
              <div className="font-semibold">{testResult.title}</div>
              <div className="opacity-90 leading-relaxed">{testResult.detail}</div>
            </div>
          </div>
        )}
      </div>
    </Dialog>
  );
}

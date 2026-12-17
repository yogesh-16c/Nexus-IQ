import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ChevronDown,
  GitMerge,
  GitPullRequest,
  Layers,
  Menu,
  Play,
  RotateCcw,
  Sparkles,
  Workflow,
  X,
} from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { ProviderIcon } from '@/src/components/ui/ProviderIcon';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/context/AuthContext';
import { cn } from '@/src/lib/utils';

type SandboxTabId = 'ai-impact' | 'pr-flow' | 'investments' | 'risk-radar';
type PrStage = 'In Review' | 'CI Passed' | 'Merged';

const SANDBOX_TABS: Array<{ id: SandboxTabId; label: string }> = [
  { id: 'ai-impact', label: 'Measure AI Impact' },
  { id: 'pr-flow', label: 'Improve PR Flow' },
  { id: 'investments', label: 'Balance Investments' },
  { id: 'risk-radar', label: 'Delivery Risk Radar' },
];

const PR_STAGES: PrStage[] = ['In Review', 'CI Passed', 'Merged'];

const SANDBOX_TELEMETRY_EVENTS = [
  { id: 'ev-1', tool: 'GitHub', detail: 'PR #421 · core-payments-api promoted to CI Passed', time: '2m ago' },
  { id: 'ev-2', tool: 'Jira', detail: 'Sprint 48 · Checkout v3 reached 84% point velocity', time: '6m ago' },
  { id: 'ev-3', tool: 'SonarQube', detail: 'identity-federation passed 91.4% coverage gate', time: '11m ago' },
  { id: 'ev-4', tool: 'Jenkins', detail: 'core-payments-api-prod #1094 deployed cleanly', time: '18m ago' },
];

const EXPANDABLE_INSIGHTS = [
  {
    id: 'ins-flow',
    number: '01',
    title: 'Pull request pickup bottlenecks',
    summary: 'Detect stalled reviews before sprint commitments slip.',
    metric: '16.8h cycle · 3 PRs > 36h wait',
    route: '/pull-requests',
    icon: GitPullRequest,
    accentClass:
      'bg-[#EFF6FF] dark:bg-[#162C4E] border-blue-200 dark:border-[#2E5894] text-[#2563EB] dark:text-[#60A5FA]',
    mechanism:
      'NexusIQ correlates GitHub review assignments with reviewer workload and Slack turnaround so leads spot overloaded codeowners immediately.',
    evidence: [
      '68% of Core Payments API reviews routed to 2 senior engineers',
      'Reducing PR size under 250 LOC cut review pickup wait by 38%',
    ],
  },
  {
    id: 'ins-ai',
    number: '02',
    title: 'AI-assisted delivery impact',
    summary: 'Measure how AI coding adoption shifts cycle time and quality.',
    metric: '42% AI share · -24% cycle time',
    route: '/delivery',
    icon: Bot,
    accentClass:
      'bg-teal-50 dark:bg-[#113126] border-teal-200 dark:border-[#22624B] text-[#0D9488] dark:text-[#34D399]',
    mechanism:
      'Compare cohorts with high AI tooling utilization against SonarQube defect density, rework ratio, and change failure rate—never vanity lines-of-code.',
    evidence: [
      'AI-assisted PRs merged 1.4 days faster across Checkout Experience v3',
      'Zero regression in SonarQube reliability gates (88.2% avg coverage)',
    ],
  },
  {
    id: 'ins-invest',
    number: '03',
    title: 'Roadmap vs. maintenance drift',
    summary: 'Track engineering FTE allocation across features, debt, and bugs.',
    metric: '54% Feature · 19% Tech Debt',
    route: '/sprints',
    icon: Layers,
    accentClass:
      'bg-indigo-50 dark:bg-[#251D42] border-indigo-200 dark:border-[#493782] text-indigo-600 dark:text-[#A78BFA]',
    mechanism:
      'Every merged PR and Jira epic rolls into strategic investment categories so VPs of Engineering can verify quarterly roadmap alignment in seconds.',
    evidence: [
      'Telemetry Ingestion debt sprint lifted pipeline stability +14 pts',
      'Unplanned bug triage fell from 16% to 11% across Core Platform',
    ],
  },
  {
    id: 'ins-cicd',
    number: '04',
    title: 'Pipeline flakiness & release risk',
    summary: 'Pinpoint failing CI stages and isolate risky deploys early.',
    metric: '88.4% pass · 2 active alerts',
    route: '/cicd',
    icon: Workflow,
    accentClass:
      'bg-emerald-50 dark:bg-[#113126] border-emerald-200 dark:border-[#22624B] text-emerald-700 dark:text-[#34D399]',
    mechanism:
      'Stage-level Jenkins diagnostics map failing integration suites directly back to open pull requests and blocked Jira stories.',
    evidence: [
      'Isolated Kafka testcontainer timeout across telemetry-ingestion-ci',
      'Release Gate Automation cut post-deploy rollback MTTR to 1.4 hours',
    ],
  },
];

function RevealBlock({
  children,
  className,
  delayMs = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delayMs?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      style={{ transitionDelay: `${delayMs}ms` }}
      className={cn(
        'transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4',
        className
      )}
    >
      {children}
    </div>
  );
}

function MarqueeIntegrationBadge({ name }: { name: 'GitHub' | 'Jira' | 'Linear' | 'Jenkins' | 'SonarQube' | 'Slack' }) {
  if (name === 'GitHub' || name === 'Jira' || name === 'SonarQube' || name === 'Jenkins') {
    const providerKey = name.toLowerCase() as 'github' | 'jira' | 'sonarqube' | 'jenkins';
    return (
      <div className="flex items-center justify-center sm:justify-start gap-3 px-4 py-3.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0E1320] shadow-[var(--shadow-card)]">
        <ProviderIcon provider={providerKey} className="w-8 h-8 rounded-lg" />
        <span className="font-display text-sm font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9] whitespace-nowrap">
          {name}
        </span>
      </div>
    );
  }

  if (name === 'Linear') {
    return (
      <div className="flex items-center justify-center sm:justify-start gap-3 px-4 py-3.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0E1320] shadow-[var(--shadow-card)]">
        <span className="w-8 h-8 rounded-lg bg-[#EFF6FF] dark:bg-[#1E2347] border border-blue-200 dark:border-[#3E4A89] text-[#2563EB] dark:text-[#818CF8] flex items-center justify-center shrink-0">
          <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M3.17 13.38a9.97 9.97 0 0 0 7.45 7.45l-7.45-7.45Zm-1.08-3.04a10.03 10.03 0 0 0 .25 2.02l9.3 9.3c.66.15 1.34.24 2.02.25L2.09 10.34Zm1.55-3.44 13.46 13.46c.5-.26.98-.57 1.43-.91L4.55 5.47c-.34.45-.65.93-.91 1.43ZM7.01 3.74l13.25 13.25A9.97 9.97 0 0 0 7.01 3.74Z" />
          </svg>
        </span>
        <span className="font-display text-sm font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9] whitespace-nowrap">
          Linear
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center sm:justify-start gap-3 px-4 py-3.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0E1320] shadow-[var(--shadow-card)]">
      <span className="w-8 h-8 rounded-lg bg-teal-50 dark:bg-[#3A172B] border border-teal-200 dark:border-[#6D284F] text-[#0D9488] dark:text-[#F472B6] flex items-center justify-center shrink-0">
        <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5Z" />
          <path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5Z" />
          <path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5Z" />
          <path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14Z" />
          <path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5Z" />
          <path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5Z" />
          <path d="M10 9.5C10 10.33 9.33 11 8.5 11h-5C2.67 11 2 10.33 2 9.5S2.67 8 3.5 8h5c.83 0 1.5.67 1.5 1.5Z" />
          <path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5Z" />
        </svg>
      </span>
      <span className="font-display text-sm font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9] whitespace-nowrap">
        Slack
      </span>
    </div>
  );
}

export function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [sandboxTab, setSandboxTab] = useState<SandboxTabId>('pr-flow');
  const [prStageIdx, setPrStageIdx] = useState<number>(1);
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const [activeInvestment, setActiveInvestment] = useState<'features' | 'debt' | 'ai' | 'bugs'>('features');
  const [riskSeverityFilter, setRiskSeverityFilter] = useState<'All' | 'Critical' | 'High'>('All');
  const [acknowledgedRisks, setAcknowledgedRisks] = useState<string[]>([]);
  const [telemetryIdx, setTelemetryIdx] = useState<number>(0);
  const [expandedInsightId, setExpandedInsightId] = useState<string>('ins-flow');

  useEffect(() => {
    if (!autoCycle) return;
    const id = window.setInterval(() => {
      setPrStageIdx((prev) => (prev + 1) % PR_STAGES.length);
      setTelemetryIdx((prev) => (prev + 1) % SANDBOX_TELEMETRY_EVENTS.length);
    }, 3200);
    return () => window.clearInterval(id);
  }, [autoCycle]);

  const handleLaunchApp = (targetRoute = '/dashboard') => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(targetRoute)}`);
      return;
    }
    navigate(targetRoute);
  };

  const currentPrStage = PR_STAGES[prStageIdx];
  const liveEvent = SANDBOX_TELEMETRY_EVENTS[telemetryIdx];

  const investmentData = [
    { id: 'features', label: 'Feature Work', pct: 54, fte: '21.6 FTE', delta: '+4% vs Q3', color: '#2563EB', desc: 'Checkout v3 edge flows & instant settlement webhooks' },
    { id: 'debt', label: 'Tech Debt', pct: 19, fte: '7.6 FTE', delta: '+2% vs target', color: '#0D9488', desc: 'Kafka testcontainer isolation & settlement pool tuning' },
    { id: 'ai', label: 'AI Tooling', pct: 16, fte: '6.4 FTE', delta: '+6% adoption', color: '#4F46E5', desc: 'Automated PR test generation & triage copilots' },
    { id: 'bugs', label: 'Bugs', pct: 11, fte: '4.4 FTE', delta: '-5% QoQ', color: '#D97706', desc: 'Nullable webhook schema guards & auth retries' },
  ] as const;

  const selectedInv = investmentData.find((i) => i.id === activeInvestment) || investmentData[0];

  const demoRisks = [
    {
      id: 'RSK-104',
      title: 'Repeated CI timeouts blocking Telemetry Ingestion',
      evidence: '3 consecutive integration failures · ci-agent-07',
      severity: 'Critical' as const,
      route: '/cicd',
    },
    {
      id: 'RSK-109',
      title: 'Reviewer concentration delaying Core Payments PRs',
      evidence: '68% of reviews assigned to 2 maintainers · +18.3% cycle wait',
      severity: 'High' as const,
      route: '/pull-requests',
    },
    {
      id: 'RSK-112',
      title: 'SonarQube coverage drift in release-gate-svc',
      evidence: '79.8% coverage (0.2% below 80% policy threshold)',
      severity: 'High' as const,
      route: '/quality',
    },
  ].filter((r) => riskSeverityFilter === 'All' || r.severity === riskSeverityFilter);

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] dark:bg-[#070A12] text-[var(--text-primary)] dark:text-[#F1F5F9]">
      {/* Sticky Glassmorphic SaaS Header (Strict 3-zone contract, no Back button on landing) */}
      <header className="sticky top-0 z-40 bg-white/85 dark:bg-[#070A12]/80 backdrop-blur-md border-b border-[var(--border-subtle)] dark:border-white/10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <Link to="/" className="whitespace-nowrap shrink-0">
            <NexusLogo />
          </Link>

          <nav
            aria-label="Primary site navigation"
            className="hidden md:flex items-center gap-7 text-[13px] font-medium text-[var(--text-secondary)] dark:text-[#A1ADC2]"
          >
            <a href="#product" className="hover:text-[var(--text-primary)] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Product
            </a>
            <a href="#solutions" className="hover:text-[var(--text-primary)] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Solutions
            </a>
            <a href="#integrations" className="hover:text-[var(--text-primary)] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Integrations
            </a>
            <a href="#live-demo" className="hover:text-[var(--text-primary)] dark:hover:text-white transition-colors whitespace-nowrap shrink-0">
              Live Demo
            </a>
          </nav>

          <div className="hidden md:flex items-center gap-3 shrink-0">
            <Link
              to={isAuthenticated ? '/dashboard' : '/login'}
              className="text-[13px] font-medium text-[var(--text-primary)] dark:text-[#E2E8F0] hover:text-[var(--accent-primary)] dark:hover:text-[#E87524] px-2.5 py-2 transition-colors whitespace-nowrap shrink-0"
            >
              {isAuthenticated ? 'Workspace' : 'Sign in'}
            </Link>
            <Button size="sm" onClick={() => handleLaunchApp('/dashboard')}>
              <span>Launch App</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="md:hidden flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Toggle menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="p-2 rounded-lg text-[var(--text-secondary)] dark:text-[#CBD5E1] hover:bg-[var(--bg-surface-subtle)] dark:hover:bg-[#151C2F] active:scale-[0.98] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0E1320] px-4 py-4 space-y-3">
            <div className="flex flex-col gap-2 text-sm font-medium">
              <a href="#product" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Product</a>
              <a href="#solutions" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Solutions</a>
              <a href="#integrations" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Integrations</a>
              <a href="#live-demo" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Live Demo</a>
            </div>
            <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-subtle)] dark:border-white/10">
              <Link to={isAuthenticated ? '/dashboard' : '/login'} className="flex-1">
                <Button variant="outline" className="w-full" size="sm">
                  {isAuthenticated ? 'Workspace' : 'Sign in'}
                </Button>
              </Link>
              <Button className="flex-1" size="sm" onClick={() => handleLaunchApp('/dashboard')}>
                Launch App
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Hero + Stateful Product Sandbox Preview */}
      <section className="relative overflow-hidden border-b border-[var(--border-subtle)] dark:border-white/10 nx-canvas-grid">
        {/* Soft Cobalt / Teal Radial Mesh Accents in Light Mode, Obsidian Aura in Dark Mode */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -top-24 h-[520px] bg-[radial-gradient(ellipse_60%_55%_at_22%_10%,rgba(37,99,235,0.11),transparent_70%),radial-gradient(ellipse_55%_50%_at_78%_12%,rgba(13,148,136,0.10),transparent_70%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.12),rgba(232,117,36,0.06)_40%,transparent_70%)]"
        />

        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-24 space-y-12">
          {/* Centered Executive Headline & Value Story with Flanking Metric Cards */}
          <div className="space-y-7 text-center">
            <div className="inline-flex items-center justify-center px-4 py-1.5 rounded-full bg-[var(--accent-soft)] dark:bg-[#162C4E] border border-blue-200/80 dark:border-blue-400/25 text-xs font-display font-bold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#60A5FA]">
              Software Engineering Intelligence Platform
            </div>

            <div className="space-y-4 max-w-3xl mx-auto">
              <h1 className="font-display text-[36px] sm:text-[50px] lg:text-[56px] leading-[1.06] font-extrabold tracking-tight text-[var(--text-primary)] dark:text-white text-balance">
                Turn engineering activity into predictable delivery.
              </h1>
              <p className="text-[15px] sm:text-[17px] text-[var(--text-secondary)] dark:text-[#A1ADC2] leading-relaxed max-w-2xl mx-auto">
                Connect GitHub, Jira, Linear, Jenkins, and SonarQube to measure AI impact, unblock pull request flow, and align roadmap investments without developer surveillance.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[235px_minmax(0,1fr)_235px] xl:grid-cols-[250px_minmax(0,1fr)_250px] gap-6 items-center pt-1">
              {/* Left Flanking KPI Card */}
              <div className="order-2 lg:order-1 p-4 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0E1320]/90 shadow-[var(--shadow-card)] space-y-1.5 text-left">
                <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#A1ADC2] block">
                  Median PR Cycle Time
                </span>
                <div className="font-display text-2xl font-bold text-[var(--text-primary)] dark:text-white tabular-nums flex items-baseline gap-2">
                  <span>1.8d</span>
                  <span className="text-xs font-semibold text-teal-700 dark:text-[#22C58B] inline-flex items-center">
                    <ArrowDownRight className="w-3.5 h-3.5" />24%
                  </span>
                </div>
                <span className="text-xs text-[var(--text-muted)] dark:text-[#8B97AE] block">
                  Across 6 active services
                </span>
              </div>

              {/* Center CTAs + Inline Integration Logos */}
              <div className="order-1 lg:order-2 flex flex-col items-center gap-7">
                <div className="flex flex-wrap items-center justify-center gap-3">
                  <Button size="lg" onClick={() => handleLaunchApp('/dashboard')}>
                    <span>Launch Interactive Workspace</span>
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                  <a href="#live-demo">
                    <Button size="lg" variant="outline">
                      Explore Product Sandbox
                    </Button>
                  </a>
                </div>

                {/* Inline Stack Logo Strip */}
                <div className="flex flex-wrap items-center justify-center gap-x-7 gap-y-3">
                  <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                      />
                    </svg>
                    <span>GitHub</span>
                  </span>

                  <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                    <svg className="w-5 h-5 text-[var(--accent-primary)] dark:text-[#60A5FA]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84h-9.63ZM6.77 6.8a4.362 4.362 0 0 0 4.34 4.34h1.8v1.72a4.362 4.362 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77ZM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.72c.01 2.39 1.95 4.33 4.35 4.33v-9.56a.84.84 0 0 0-.84-.84H2Z" />
                    </svg>
                    <span>Jira</span>
                  </span>

                  <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                    <svg className="w-5 h-5 text-[#4F46E5] dark:text-[#818CF8]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                      <path d="M3.17 13.38a9.97 9.97 0 0 0 7.45 7.45l-7.45-7.45Zm-1.08-3.04a10.03 10.03 0 0 0 .25 2.02l9.3 9.3c.66.15 1.34.24 2.02.25L2.09 10.34Zm1.55-3.44 13.46 13.46c.5-.26.98-.57 1.43-.91L4.55 5.47c-.34.45-.65.93-.91 1.43ZM7.01 3.74l13.25 13.25A9.97 9.97 0 0 0 7.01 3.74Z" />
                    </svg>
                    <span>Linear</span>
                  </span>

                  <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                    <svg className="w-5 h-5 text-[#D4550C] dark:text-[#FB923C]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <circle cx="6" cy="6" r="2.5" />
                      <circle cx="18" cy="12" r="2.5" />
                      <circle cx="6" cy="18" r="2.5" />
                      <path d="M8.5 6h3.5a2 2 0 0 1 2 2v4h1.5" />
                      <path d="M8.5 18h3.5a2 2 0 0 0 2-2v-4" />
                    </svg>
                    <span>Jenkins</span>
                  </span>

                  <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                    <svg className="w-5 h-5 text-[#0D9488] dark:text-[#34D399]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
                      <path d="M4 18c0-6.627 5.373-12 12-12" />
                      <path d="M8 18c0-4.418 3.582-8 8-8" />
                      <path d="M12 18c0-2.21 1.79-4 4-4" />
                      <circle cx="16.5" cy="17.5" r="1.7" fill="currentColor" stroke="none" />
                    </svg>
                    <span>SonarQube</span>
                  </span>
                </div>
              </div>

              {/* Right Flanking KPI Card */}
              <div className="order-3 p-4 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0E1320]/90 shadow-[var(--shadow-card)] space-y-1.5 text-left">
                <span className="text-xs font-medium text-[var(--text-secondary)] dark:text-[#A1ADC2] block">
                  AI-Assisted Code Share
                </span>
                <div className="font-display text-2xl font-bold text-[var(--text-primary)] dark:text-white tabular-nums flex items-baseline gap-2">
                  <span>42%</span>
                  <span className="text-xs font-semibold text-[var(--accent-primary)] dark:text-[#56A3F5] inline-flex items-center">
                    <ArrowUpRight className="w-3.5 h-3.5" />+11 pts
                  </span>
                </div>
                <span className="text-xs text-[var(--text-muted)] dark:text-[#8B97AE] block">
                  With 88.2% test coverage
                </span>
              </div>
            </div>
          </div>

          {/* Interactive Stateful Product Sandbox Preview */}
          <div id="live-demo" className="relative xl:mt-10">
            {/* Floating Glassmorphic Metric Callouts */}
            <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-2 rounded-xl border border-[var(--border-strong)] dark:border-white/15 bg-white/95 dark:bg-[#0E1320]/90 backdrop-blur-md shadow-[var(--shadow-card-hover)] absolute -top-11 right-4 z-20">
              <Sparkles className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#E87524]" />
              <div className="text-xs">
                <span className="text-[var(--text-secondary)] dark:text-[#A1ADC2]">AI Code Share: </span>
                <span className="font-mono font-bold text-[var(--text-primary)] dark:text-white tabular-nums">42%</span>
              </div>
              <span className="text-[var(--border-strong)] dark:text-white/20">|</span>
              <div className="text-xs">
                <span className="text-[var(--text-secondary)] dark:text-[#A1ADC2]">Cycle Time: </span>
                <span className="font-mono font-bold text-teal-700 dark:text-[#22C58B] tabular-nums">1.8d ↓24%</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0E1320] shadow-[0_20px_50px_rgba(15,23,42,0.08)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.65)] overflow-hidden">
              {/* Sandbox Window Header + Workflow Tabs */}
              <div className="px-4 sm:px-6 py-3.5 border-b border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-sidebar)] dark:bg-[#0B0F1A] flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <NexusLogo size="sm" collapsed />
                  <div>
                    <div className="text-[13px] font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                      Interactive Product Sandbox
                    </div>
                    <div className="text-xs font-display font-medium text-[var(--text-muted)] dark:text-[#8B97AE]">
                      Acme Core Engineering · Live Simulation
                    </div>
                  </div>
                </div>

                {/* Clickable Workflow Switcher */}
                <div
                  role="tablist"
                  aria-label="Product sandbox workflows"
                  className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10"
                >
                  {SANDBOX_TABS.map((tab) => {
                    const active = sandboxTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        role="tab"
                        aria-selected={active}
                        type="button"
                        onClick={() => setSandboxTab(tab.id)}
                        className={cn(
                          'px-3 py-1.5 text-xs font-medium rounded-lg transition-all duration-150 active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer',
                          active
                            ? 'bg-[var(--bg-surface)] dark:bg-[#0E1320] text-[var(--accent-primary)] font-semibold dark:text-white shadow-xs border border-[var(--border-subtle)] dark:border-white/15'
                            : 'text-[var(--text-secondary)] dark:text-[#A1ADC2] hover:text-[var(--text-primary)] dark:hover:text-white'
                        )}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dynamic Sandbox Viewport */}
              <div className="p-5 sm:p-7 space-y-6">
                {sandboxTab === 'pr-flow' && (
                  <div className="grid lg:grid-cols-12 gap-6 items-start">
                    <div className="lg:col-span-7 space-y-4">
                      <div className="flex flex-col items-start gap-3">
                        <div>
                          <h2 className="font-display text-base font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                            Live Pull Request Transition Pipeline
                          </h2>
                          <p className="text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2]">
                            Watch PR #421 advance from peer review through CI gates to production merge.
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setAutoCycle(false);
                              setPrStageIdx((i) => (i + 1) % PR_STAGES.length);
                            }}
                          >
                            <Play className="w-3 h-3" />
                            <span>Advance PR State</span>
                          </Button>
                          {!autoCycle && (
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => setAutoCycle(true)}
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Auto</span>
                            </Button>
                          )}
                        </div>
                      </div>

                      {/* Stage Stepper */}
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {PR_STAGES.map((stage, idx) => {
                          const isCurrent = idx === prStageIdx;
                          const isDone = idx < prStageIdx;
                          return (
                            <button
                              key={stage}
                              type="button"
                              onClick={() => {
                                setAutoCycle(false);
                                setPrStageIdx(idx);
                              }}
                              className={cn(
                                'p-3.5 rounded-xl border text-left transition-all duration-200 active:scale-[0.98] cursor-pointer min-w-0',
                                isCurrent
                                  ? 'bg-[var(--accent-soft)] dark:bg-[#151C2F] border-[var(--accent-primary)] dark:border-[#F48638]'
                                  : isDone
                                  ? 'bg-emerald-50 dark:bg-[#10261F] border-emerald-200 dark:border-[#1E5642]'
                                  : 'bg-[var(--bg-surface-subtle)] dark:bg-[#0B0F1A] border-[var(--border-subtle)] dark:border-white/10'
                              )}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-display font-semibold mb-1.5">
                                <span className="text-[var(--text-muted)] dark:text-[#8B97AE] whitespace-nowrap">Stage 0{idx + 1}</span>
                                <span
                                  className={cn(
                                    'font-semibold whitespace-nowrap',
                                    isCurrent
                                      ? 'text-[var(--accent-primary)] dark:text-[#E87524]'
                                      : isDone
                                      ? 'text-emerald-700 dark:text-[#22C58B]'
                                      : 'text-[var(--text-muted)]'
                                  )}
                                >
                                  {isCurrent ? 'Active' : isDone ? 'Complete' : 'Queued'}
                                </span>
                              </div>
                              <div className="font-semibold text-sm text-[var(--text-primary)] dark:text-[#F1F5F9]">
                                {stage}
                              </div>
                            </button>
                          );
                        })}
                      </div>

                      {/* Active PR Detail Card */}
                      <div className="p-4 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1 min-w-0">
                          <div className="flex items-center gap-2 text-xs">
                            <GitMerge className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#E87524] shrink-0" />
                            <span className="font-display font-semibold text-[var(--text-muted)] dark:text-[#8B97AE]">PR-421</span>
                            <span className="font-semibold text-[var(--text-primary)] dark:text-white truncate">
                              feat(settlement): idempotent retry lease guard
                            </span>
                          </div>
                          <div className="text-xs font-display font-medium text-[var(--text-secondary)] dark:text-[#A1ADC2] tabular-nums">
                            nexusiq-org/core-payments-api · +184 / -42 LOC · Pickup 1.4h
                          </div>
                        </div>
                        <span
                          className={cn(
                            'font-mono text-xs font-semibold px-2.5 py-1 rounded-md border whitespace-nowrap',
                            currentPrStage === 'Merged'
                              ? 'bg-emerald-50 dark:bg-[#113126] border-emerald-200 dark:border-[#22624B] text-emerald-700 dark:text-[#34D399]'
                              : currentPrStage === 'CI Passed'
                              ? 'bg-blue-50 dark:bg-[#162C4E] border-blue-200 dark:border-[#3464A6] text-blue-700 dark:text-[#60A5FA]'
                              : 'bg-amber-50 dark:bg-[#351F12] border-amber-200 dark:border-[#7A4421] text-amber-700 dark:text-[#FB923C]'
                          )}
                        >
                          {currentPrStage}
                        </span>
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-3">
                      <div className="p-4 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#0B0F1A] space-y-3">
                        <div className="flex items-center justify-between text-xs pb-2.5 border-b border-[var(--border-subtle)] dark:border-white/10">
                          <span className="font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">SDLC Cycle Breakdown</span>
                          <span className="font-mono font-semibold text-teal-700 dark:text-[#22C58B] tabular-nums">
                            1.8d avg (-24%)
                          </span>
                        </div>
                        {[
                          { label: 'Coding Time', hours: '14.2h', pct: 34, color: '#2563EB' },
                          { label: 'Review Pickup', hours: '4.1h', pct: 16, color: '#4F46E5' },
                          { label: 'Active Review', hours: '18.6h', pct: 40, color: '#D97706' },
                          { label: 'CI & Deploy', hours: '2.4h', pct: 10, color: '#0D9488' },
                        ].map((row) => (
                          <div key={row.label} className="space-y-1 text-xs">
                            <div className="flex items-center justify-between">
                              <span className="text-[var(--text-secondary)] dark:text-[#A1ADC2]">{row.label}</span>
                              <span className="font-mono font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9] tabular-nums">
                                {row.hours}
                              </span>
                            </div>
                            <div className="h-1.5 rounded-full bg-white dark:bg-[#151C2F] overflow-hidden border border-[var(--border-subtle)]/50 dark:border-transparent">
                              <div className="h-full rounded-full" style={{ width: `${row.pct * 2}%`, backgroundColor: row.color }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {sandboxTab === 'ai-impact' && (
                  <div className="grid lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-6 space-y-4">
                      <h2 className="font-display text-base font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                        Correlate AI Adoption with Real Delivery Outcomes
                      </h2>
                      <p className="text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2] leading-relaxed">
                        Measure where AI coding assistants compress PR cycle time versus where code review overhead or defect rework increases.
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] space-y-1 min-w-0">
                          <span className="text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2] block">AI PR Share</span>
                          <div className="font-mono text-xl font-bold text-[var(--text-primary)] dark:text-white tabular-nums">42%</div>
                          <span className="text-xs font-mono text-emerald-700 dark:text-[#22C58B] block">+11 pts MoM</span>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] space-y-1 min-w-0">
                          <span className="text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2] block">Cycle Speedup</span>
                          <div className="font-mono text-xl font-bold text-[var(--text-primary)] dark:text-white tabular-nums">-24%</div>
                          <span className="text-xs font-mono text-emerald-700 dark:text-[#22C58B] block">1.8d median</span>
                        </div>
                        <div className="p-3.5 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] space-y-1 min-w-0">
                          <span className="text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2] block">Rework Rate</span>
                          <div className="font-mono text-xl font-bold text-[var(--text-primary)] dark:text-white tabular-nums">3.8%</div>
                          <span className="text-xs font-mono text-[var(--accent-primary)] dark:text-[#56A3F5] block">Within SLA</span>
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-6 p-4 rounded-xl border border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface-subtle)] dark:bg-[#0B0F1A] space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-[var(--border-subtle)] dark:border-white/10">
                        <span className="font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">Team AI Utilization vs Cycle Time</span>
                        <span className="font-mono text-xs text-[var(--text-muted)] whitespace-nowrap">Last 30d</span>
                      </div>
                      {[
                        { team: 'Commerce & Checkout', share: 52, cycle: '1.4d' },
                        { team: 'Identity & Security', share: 44, cycle: '1.7d' },
                        { team: 'Core Platform API', share: 39, cycle: '2.1d' },
                        { team: 'Data & Telemetry', share: 31, cycle: '2.6d' },
                      ].map((row) => (
                        <div key={row.team} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 text-xs">
                          <span className="sm:col-span-5 font-medium text-[var(--text-primary)] dark:text-[#F1F5F9] truncate">{row.team}</span>
                          <div className="sm:col-span-4 h-2 rounded-full bg-white dark:bg-[#151C2F] overflow-hidden border border-[var(--border-subtle)]/50 dark:border-transparent">
                            <div className="h-full rounded-full bg-[var(--accent-primary)] dark:bg-[#8B5CF6]" style={{ width: `${row.share}%` }} />
                          </div>
                          <span className="sm:col-span-3 font-mono sm:text-right text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2] tabular-nums whitespace-nowrap">
                            {row.share}% · {row.cycle}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {sandboxTab === 'investments' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h2 className="font-display text-base font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                          Engineering Investment &amp; Resource Allocation
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2]">
                          Click any allocation category to inspect live FTE effort and sprint focus.
                        </p>
                      </div>
                      <Button size="sm" variant="outline" onClick={() => handleLaunchApp('/delivery')}>
                        Open Allocation Analytics →
                      </Button>
                    </div>

                    <div className="h-4 w-full rounded-full bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] p-0.5 flex gap-0.5 border border-[var(--border-subtle)] dark:border-white/10">
                      {investmentData.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setActiveInvestment(item.id)}
                          style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                          aria-label={`${item.label}: ${item.pct}%`}
                          className={cn(
                            'h-full rounded-sm transition-all duration-200 cursor-pointer',
                            activeInvestment === item.id ? 'opacity-100 brightness-110' : 'opacity-70 hover:opacity-95'
                          )}
                        />
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {investmentData.map((item) => {
                        const active = activeInvestment === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => setActiveInvestment(item.id)}
                            className={cn(
                              'p-3.5 rounded-xl border text-left transition-all duration-150 active:scale-[0.98] cursor-pointer min-w-0 space-y-1',
                              active
                                ? 'bg-[var(--accent-soft)] dark:bg-[#151C2F] border-[var(--accent-primary)] dark:border-[#E87524]'
                                : 'bg-[var(--bg-surface-subtle)] dark:bg-[#0B0F1A] border-[var(--border-subtle)] dark:border-white/10'
                            )}
                          >
                            <div className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2] min-w-0">
                              <span className="w-2.5 h-2.5 rounded-xs shrink-0" style={{ backgroundColor: item.color }} />
                              <span className="truncate">{item.label}</span>
                            </div>
                            <div className="font-mono text-xl font-bold text-[var(--text-primary)] dark:text-white tabular-nums">{item.pct}%</div>
                            <div className="font-mono text-xs text-[var(--text-muted)] dark:text-[#707D94] tabular-nums whitespace-nowrap">
                              {item.fte} · {item.delta}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    <div className="p-3.5 rounded-xl bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                      <span>
                        <strong className="text-[var(--text-primary)] dark:text-white">{selectedInv.label}:</strong>{' '}
                        <span className="text-[var(--text-secondary)] dark:text-[#A1ADC2]">{selectedInv.desc}</span>
                      </span>
                      <span className="font-mono font-semibold text-[var(--accent-primary)] dark:text-[#E87524] tabular-nums">
                        {selectedInv.fte} allocated
                      </span>
                    </div>
                  </div>
                )}

                {sandboxTab === 'risk-radar' && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h2 className="font-display text-base font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                          Correlated Delivery Risk Radar
                        </h2>
                        <p className="text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2]">
                          Filter by severity or acknowledge active operational alerts inline.
                        </p>
                      </div>
                      <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#151C2F] border border-[var(--border-subtle)] dark:border-white/10">
                        {(['All', 'Critical', 'High'] as const).map((sev) => (
                          <button
                            key={sev}
                            type="button"
                            onClick={() => setRiskSeverityFilter(sev)}
                            className={cn(
                              'px-2.5 py-1 text-xs font-medium rounded-md transition-colors cursor-pointer',
                              riskSeverityFilter === sev
                                ? 'bg-[var(--bg-surface)] dark:bg-[#0E1320] text-[var(--accent-primary)] font-semibold dark:text-white shadow-xs'
                                : 'text-[var(--text-secondary)] dark:text-[#A1ADC2]'
                            )}
                          >
                            {sev}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="divide-y divide-[var(--border-subtle)] dark:divide-white/10 border border-[var(--border-subtle)] dark:border-white/10 rounded-xl overflow-hidden">
                      {demoRisks.map((risk) => {
                        const ack = acknowledgedRisks.includes(risk.id);
                        return (
                          <div
                            key={risk.id}
                            className="p-3.5 bg-[var(--bg-surface)] dark:bg-[#0B0F1A] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                          >
                            <div className="space-y-1 min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span
                                  className={cn(
                                    'px-2 py-0.5 rounded border font-mono text-xs font-semibold shrink-0',
                                    risk.severity === 'Critical'
                                      ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-transparent dark:border-transparent dark:text-[#F26D69]'
                                      : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-transparent dark:border-transparent dark:text-[#F5B335]'
                                  )}
                                >
                                  {risk.severity}
                                </span>
                                <span className="font-display font-semibold text-[var(--text-muted)] shrink-0">{risk.id}</span>
                                <span className="font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">
                                  {risk.title}
                                </span>
                              </div>
                              <p className="font-display font-medium text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2]">
                                {risk.evidence}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <Button
                                size="sm"
                                variant={ack ? 'ghost' : 'outline'}
                                onClick={() =>
                                  setAcknowledgedRisks((prev) =>
                                    prev.includes(risk.id) ? prev.filter((id) => id !== risk.id) : [...prev, risk.id]
                                  )
                                }
                              >
                                {ack ? 'Acknowledged' : 'Acknowledge'}
                              </Button>
                              <Button size="sm" variant="ghost" onClick={() => handleLaunchApp(risk.route)}>
                                Inspect →
                              </Button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Live Simulated Telemetry Strip */}
                <div className="pt-4 border-t border-[var(--border-subtle)] dark:border-white/10 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-teal-700 dark:text-[#22C58B] shrink-0">
                      <span className="relative flex h-2 w-2">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-current opacity-70" />
                        <span className="relative inline-flex rounded-full h-2 w-2 bg-current" />
                      </span>
                      Live Signal
                    </span>
                    <span className="font-display font-medium text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2] truncate">
                      {liveEvent.tool} · {liveEvent.detail}
                    </span>
                  </div>
                  <span className="font-display font-medium text-xs text-[var(--text-muted)] dark:text-[#8B97AE] tabular-nums shrink-0">
                    {liveEvent.time} · Correlated automatically
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Connected SaaS Integrations Strip (each integration shown once) */}
      <section id="integrations" className="py-10 border-b border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0B0F1A]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 mb-6 flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-display font-bold uppercase tracking-wider text-[var(--text-secondary)] dark:text-[#A1ADC2]">
            Unified Telemetry Across Your Engineering Stack
          </p>
          <span className="text-sm font-display font-semibold text-[var(--text-muted)] dark:text-[#8B97AE]">
            Zero manual surveys · Real-time webhook sync
          </span>
        </div>

        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {(['GitHub', 'Jira', 'Linear', 'Jenkins', 'SonarQube', 'Slack'] as const).map((tool) => (
              <MarqueeIntegrationBadge key={tool} name={tool} />
            ))}
          </div>
        </div>
      </section>

      {/* Expandable Insights Workflow Section ("Insights that find you ->") */}
      <section id="product" className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-10">
        <RevealBlock className="max-w-2xl space-y-3">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#F48638]">
            Insights That Find You
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[var(--text-primary)] dark:text-white text-balance">
            Engineering diagnostics paired directly with team-level evidence.
          </h2>
          <p className="text-[15px] text-[var(--text-secondary)] dark:text-[#A1ADC2] leading-relaxed">
            Expand any workflow below to inspect how NexusIQ connects source control, sprint plans, quality gates, and CI stability into concrete action.
          </p>
        </RevealBlock>

        <div id="solutions" className="grid lg:grid-cols-2 gap-5">
          {EXPANDABLE_INSIGHTS.map((item, idx) => {
            const Icon = item.icon;
            const expanded = expandedInsightId === item.id;
            return (
              <RevealBlock key={item.id} delayMs={idx * 70}>
                <div
                  className={cn(
                    'rounded-2xl border transition-all duration-200 bg-[var(--bg-surface)] dark:bg-[#0E1320] shadow-[var(--shadow-card)]',
                    expanded
                      ? 'border-[var(--accent-primary)] dark:border-[#F48638] shadow-[var(--shadow-card-hover)]'
                      : 'border-[var(--border-subtle)] dark:border-white/10 hover:border-[var(--border-strong)] dark:hover:border-white/20'
                  )}
                >
                  <button
                    type="button"
                    aria-expanded={expanded}
                    onClick={() => setExpandedInsightId(expanded ? '' : item.id)}
                    className="w-full text-left p-6 flex items-start justify-between gap-4 cursor-pointer"
                  >
                    <div className="flex items-start gap-4 min-w-0">
                      <span
                        className={cn(
                          'w-12 h-10 rounded-xl border flex items-center justify-center shrink-0',
                          item.accentClass
                        )}
                      >
                        <Icon className="w-5 h-5 stroke-[2.15]" />
                      </span>
                      <div className="space-y-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs font-mono text-[var(--text-muted)] dark:text-[#707D94]">
                          <span>{item.number}</span>
                          <span>·</span>
                          <span className="tabular-nums">{item.metric}</span>
                        </div>
                        <h3 className="font-display text-lg font-semibold text-[var(--text-primary)] dark:text-white">
                          {item.title}
                        </h3>
                        <p className="text-xs sm:text-[13px] text-[var(--text-secondary)] dark:text-[#A1ADC2]">
                          {item.summary}
                        </p>
                      </div>
                    </div>
                    <ChevronDown
                      className={cn(
                        'w-4 h-4 text-[var(--text-secondary)] dark:text-[#A1ADC2] shrink-0 mt-1 transition-transform duration-200',
                        expanded && 'rotate-180 text-[var(--accent-primary)] dark:text-[#E87524]'
                      )}
                    />
                  </button>

                  {expanded && (
                    <div className="px-6 pb-6 pt-4 border-t border-[var(--border-subtle)] dark:border-white/10 space-y-4">
                      <p className="text-[13px] text-[var(--text-primary)] dark:text-[#E2E8F0] leading-relaxed">
                        {item.mechanism}
                      </p>
                      <ul className="space-y-2 text-xs text-[var(--text-secondary)] dark:text-[#A1ADC2]">
                        {item.evidence.map((ev) => (
                          <li key={ev} className="flex items-start gap-2">
                            <CheckCircle2 className="w-3.5 h-3.5 text-teal-600 dark:text-[#22C58B] shrink-0 mt-0.5" />
                            <span>{ev}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                        <Button size="sm" onClick={() => handleLaunchApp(item.route)}>
                          <span>Open live view</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </Button>
                        <span className="text-xs font-display font-medium text-[var(--text-muted)] dark:text-[#8B97AE]">
                          Interactive workspace route
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </RevealBlock>
            );
          })}
        </div>
      </section>

      {/* Proof & Executive Outcomes Banner */}
      <section className="relative overflow-hidden border-y border-[var(--border-subtle)] dark:border-white/10 bg-[var(--bg-surface)] dark:bg-[#0B0F1A]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_55%_70%_at_90%_50%,rgba(37,99,235,0.06),transparent_70%),radial-gradient(ellipse_45%_60%_at_10%_50%,rgba(13,148,136,0.05),transparent_70%)] dark:bg-none"
        />
        <div className="relative max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#E87524]">
              Built for Engineering Leaders &amp; Platform Teams
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[var(--text-primary)] dark:text-white text-balance">
              Objective workflow telemetry without individual developer surveillance.
            </h2>
            <p className="text-sm text-[var(--text-secondary)] dark:text-[#A1ADC2] max-w-xl">
              Explore live DORA velocity, PR bottlenecks, investment allocation, and AI signal insights right inside the workspace.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <Button size="lg" onClick={() => handleLaunchApp('/dashboard')}>
              <span>Launch App</span>
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Link to="/signup">
              <Button size="lg" variant="outline">
                Create Demo Workspace
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Quiet Enterprise Footer */}
      <footer className="bg-[var(--bg-canvas)] dark:bg-[#070A12]">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-[var(--border-subtle)] dark:border-white/10">
            <div className="lg:col-span-2 space-y-3">
              <NexusLogo />
              <p className="text-xs text-[var(--text-secondary)] dark:text-[#8B97AE] max-w-xs leading-relaxed">
                Engineering Intelligence, Connected. Unify DORA metrics, PR flow, allocation analytics, and operational risk radar.
              </p>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">Platform</div>
              <ul className="space-y-1.5 text-[var(--text-secondary)] dark:text-[#8B97AE]">
                <li><a href="#product" className="hover:text-[var(--text-primary)] dark:hover:text-white">Product</a></li>
                <li><a href="#solutions" className="hover:text-[var(--text-primary)] dark:hover:text-white">Solutions</a></li>
                <li><a href="#integrations" className="hover:text-[var(--text-primary)] dark:hover:text-white">Integrations</a></li>
              </ul>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">Explore</div>
              <ul className="space-y-1.5 text-[var(--text-secondary)] dark:text-[#8B97AE]">
                <li><a href="#live-demo" className="hover:text-[var(--text-primary)] dark:hover:text-white">Product Sandbox</a></li>
                <li><button type="button" onClick={() => handleLaunchApp('/dashboard')} className="hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer">Executive Overview</button></li>
              </ul>
            </div>
            <div className="space-y-2 text-xs">
              <div className="font-semibold text-[var(--text-primary)] dark:text-[#F1F5F9]">Workspace</div>
              <ul className="space-y-1.5 text-[var(--text-secondary)] dark:text-[#8B97AE]">
                <li><Link to="/login" className="hover:text-[var(--text-primary)] dark:hover:text-white">Sign in</Link></li>
                <li><Link to="/signup" className="hover:text-[var(--text-primary)] dark:hover:text-white">Provision Workspace</Link></li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[var(--text-muted)] dark:text-[#8B97AE]">
            <span>© {new Date().getFullYear()} NexusIQ. Software Engineering Intelligence Platform.</span>
            <span className="font-display font-semibold">Deterministic Interactive Demo</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

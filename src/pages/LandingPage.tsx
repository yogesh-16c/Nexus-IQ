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
    accentClass: 'bg-[#F5EFFE] border-[#DFD0FA] text-[#7C3AED]',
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
    accentClass: 'bg-[#FFF1EB] border-[#FAD6C6] text-[#EA6A3B]',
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
    accentClass: 'bg-[#FDF0F6] border-[#F6CFE2] text-[#C65595]',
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
    accentClass: 'bg-[#F3F4F6] border-[#E5E7EB] text-[#111113]',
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

function MonochromeStackLogo({
  name,
}: {
  name: 'GitHub' | 'Jira' | 'Linear' | 'Jenkins' | 'SonarQube' | 'Slack';
}) {
  return (
    <div className="flex items-center justify-center gap-2.5 px-3 py-2 text-[#111113] opacity-90 hover:opacity-100 transition-opacity">
      {name === 'GitHub' && (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      )}
      {name === 'Jira' && (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84h-9.63ZM6.77 6.8a4.362 4.362 0 0 0 4.34 4.34h1.8v1.72a4.362 4.362 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77ZM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.72c.01 2.39 1.95 4.33 4.35 4.33v-9.56a.84.84 0 0 0-.84-.84H2Z" />
        </svg>
      )}
      {name === 'Linear' && (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3.17 13.38a9.97 9.97 0 0 0 7.45 7.45l-7.45-7.45Zm-1.08-3.04a10.03 10.03 0 0 0 .25 2.02l9.3 9.3c.66.15 1.34.24 2.02.25L2.09 10.34Zm1.55-3.44 13.46 13.46c.5-.26.98-.57 1.43-.91L4.55 5.47c-.34.45-.65.93-.91 1.43ZM7.01 3.74l13.25 13.25A9.97 9.97 0 0 0 7.01 3.74Z" />
        </svg>
      )}
      {name === 'Jenkins' && (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="12" r="2.5" />
          <circle cx="6" cy="18" r="2.5" />
          <path d="M8.5 6h3.5a2 2 0 0 1 2 2v4h1.5" />
          <path d="M8.5 18h3.5a2 2 0 0 0 2-2v-4" />
        </svg>
      )}
      {name === 'SonarQube' && (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
          <path d="M4 18c0-6.627 5.373-12 12-12" />
          <path d="M8 18c0-4.418 3.582-8 8-8" />
          <path d="M12 18c0-2.21 1.79-4 4-4" />
          <circle cx="16.5" cy="17.5" r="1.7" fill="currentColor" stroke="none" />
        </svg>
      )}
      {name === 'Slack' && (
        <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14.5 10c-.83 0-1.5-.67-1.5-1.5v-5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5Z" />
          <path d="M20.5 10H19V8.5c0-.83.67-1.5 1.5-1.5s1.5.67 1.5 1.5-.67 1.5-1.5 1.5Z" />
          <path d="M9.5 14c.83 0 1.5.67 1.5 1.5v5c0 .83-.67 1.5-1.5 1.5S8 21.33 8 20.5v-5c0-.83.67-1.5 1.5-1.5Z" />
          <path d="M3.5 14H5v1.5c0 .83-.67 1.5-1.5 1.5S2 16.33 2 15.5 2.67 14 3.5 14Z" />
          <path d="M14 14.5c0-.83.67-1.5 1.5-1.5h5c.83 0 1.5.67 1.5 1.5s-.67 1.5-1.5 1.5h-5c-.83 0-1.5-.67-1.5-1.5Z" />
          <path d="M15.5 19H14v1.5c0 .83.67 1.5 1.5 1.5s1.5-.67 1.5-1.5-.67-1.5-1.5-1.5Z" />
          <path d="M10 9.5C10 10.33 9.33 11 8.5 11h-5C2.67 11 2 10.33 2 9.5S2.67 8 3.5 8h5c.83 0 1.5.67 1.5 1.5Z" />
          <path d="M8.5 5H10V3.5C10 2.67 9.33 2 8.5 2S7 2.67 7 3.5 7.67 5 8.5 5Z" />
        </svg>
      )}
      <span className="font-landing-display text-[15px] font-semibold tracking-tight whitespace-nowrap">
        {name}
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
    { id: 'features', label: 'Feature Work', pct: 54, fte: '21.6 FTE', delta: '+4% vs Q3', color: '#7C3AED', desc: 'Checkout v3 edge flows & instant settlement webhooks' },
    { id: 'debt', label: 'Tech Debt', pct: 19, fte: '7.6 FTE', delta: '+2% vs target', color: '#C65595', desc: 'Kafka testcontainer isolation & settlement pool tuning' },
    { id: 'ai', label: 'AI Tooling', pct: 16, fte: '6.4 FTE', delta: '+6% adoption', color: '#EE7444', desc: 'Automated PR test generation & triage copilots' },
    { id: 'bugs', label: 'Bugs', pct: 11, fte: '4.4 FTE', delta: '-5% QoQ', color: '#111113', desc: 'Nullable webhook schema guards & auth retries' },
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

  const waveformHeights = [18, 34, 24, 48, 32, 56, 22, 44, 62, 28, 40, 20, 52, 36, 46, 24, 38, 54, 28, 42, 22, 32, 20, 26];

  return (
    <div className="nx-landing-shell min-h-screen p-2.5 sm:p-5 lg:p-7">
      <div className="max-w-[1360px] mx-auto space-y-6 lg:space-y-8">
        {/* Primary Reference Hero Card Sheet (Header + Blush Hero + Crisp White Logo Footer) */}
        <div className="rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_24px_70px_rgba(17,17,19,0.2)] overflow-hidden border border-white/60">
          {/* Upper Blush-Rose Surface */}
          <div className="nx-landing-hero-canvas">
            {/* Top Navigation Bar (Strict 3-zone contract, no dark mode toggle) */}
            <header className="px-5 sm:px-10 lg:px-14 h-20 flex items-center justify-between gap-8">
              <Link to="/" className="whitespace-nowrap shrink-0">
                <NexusLogo forceLight />
              </Link>

              <nav
                aria-label="Primary site navigation"
                className="hidden md:flex items-center gap-8 text-[14px] font-medium text-[#18181B]"
              >
                <a href="#product" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Product
                </a>
                <a href="#solutions" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Solutions
                </a>
                <a href="#integrations" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Integrations
                </a>
                <a href="#live-demo" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Live Demo
                </a>
              </nav>

              <div className="hidden md:flex items-center gap-2.5 shrink-0">
                <Link
                  to={isAuthenticated ? '/dashboard' : '/login'}
                  className="h-10 px-4 rounded-xl border border-[#DFD2D0] bg-white/75 hover:bg-white text-[13px] font-medium text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  {isAuthenticated ? 'Workspace' : 'Sign in'}
                </Link>
                <button
                  type="button"
                  onClick={() => handleLaunchApp('/dashboard')}
                  className="nx-landing-btn-gradient h-10 px-4 rounded-xl text-[13px] font-semibold text-white inline-flex items-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Launch App</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="md:hidden flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  aria-label="Toggle menu"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="p-2.5 rounded-xl border border-[#DFD2D0] bg-white/80 text-[#111113] active:scale-[0.98] cursor-pointer"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </header>

            {mobileMenuOpen && (
              <div className="md:hidden border-t border-[#EBDEDD] bg-white/95 px-5 py-4 space-y-3">
                <div className="flex flex-col gap-2 text-sm font-medium text-[#18181B]">
                  <a href="#product" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Product</a>
                  <a href="#solutions" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Solutions</a>
                  <a href="#integrations" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Integrations</a>
                  <a href="#live-demo" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Live Demo</a>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#EBDEDD]">
                  <Link
                    to={isAuthenticated ? '/dashboard' : '/login'}
                    className="flex-1 h-10 rounded-xl border border-[#DFD2D0] bg-white text-[13px] font-medium text-[#111113] inline-flex items-center justify-center"
                  >
                    {isAuthenticated ? 'Workspace' : 'Sign in'}
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleLaunchApp('/dashboard')}
                    className="flex-1 nx-landing-btn-gradient h-10 rounded-xl text-[13px] font-semibold text-white inline-flex items-center justify-center cursor-pointer"
                  >
                    Launch App
                  </button>
                </div>
              </div>
            )}

            {/* Split Hero Section matching the reference image */}
            <section className="px-5 sm:px-10 lg:px-14 pt-6 pb-12 lg:pt-10 lg:pb-16">
              <div className="grid lg:grid-cols-12 gap-10 lg:gap-8 items-center">
                {/* Left Editorial Typographic Column */}
                <div className="lg:col-span-6 space-y-6">
                  <p className="font-landing-display text-xs font-semibold uppercase tracking-[0.12em] nx-landing-gradient-text">
                    Software Engineering Intelligence Platform
                  </p>

                  <h1 className="font-landing-display text-[32px] sm:text-[50px] lg:text-[58px] leading-[1.06] sm:leading-[1.04] font-semibold tracking-[-0.03em] text-balance">
                    <span className="nx-landing-gradient-text">Turn engineering activity</span>{' '}
                    <span className="text-[#111113]">into predictable delivery.</span>
                  </h1>

                  <p className="text-[15px] sm:text-[16px] text-[#52525B] leading-relaxed max-w-xl">
                    Connect GitHub, Jira, Linear, Jenkins, and SonarQube to measure AI impact, unblock pull request flow, and align roadmap investments without developer surveillance.
                  </p>

                  <div className="flex flex-wrap items-center gap-3 sm:gap-3.5 pt-1">
                    <button
                      type="button"
                      onClick={() => handleLaunchApp('/dashboard')}
                      className="nx-landing-btn-gradient w-full sm:w-auto h-12 px-5 sm:px-6 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <span className="w-5 h-5 rounded-full border border-white/75 flex items-center justify-center shrink-0">
                        <ArrowRight className="w-3 h-3" />
                      </span>
                      <span>Launch Interactive Workspace</span>
                    </button>

                    <a
                      href="#live-demo"
                      className="w-full sm:w-auto h-12 px-5 sm:px-6 rounded-2xl border border-[#DDD0CE] bg-white/60 hover:bg-white text-sm font-medium text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
                    >
                      Explore Product Sandbox
                    </a>
                  </div>

                  {/* Dot-separated inline facts mirroring reference footer micro-line */}
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs font-medium text-[#52525B] tabular-nums">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#7C3AED]" />
                      Median PR Cycle Time: 1.8d (-24%)
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#C65595]" />
                      AI-Assisted Code Share: 42%
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="w-1 h-1 rounded-full bg-[#EE7444]" />
                      88.2% test coverage
                    </span>
                  </div>
                </div>

                {/* Right Hero Device & Floating Cluster Composition */}
                <div className="lg:col-span-6 relative py-4">
                  <div className="relative max-w-[600px] mx-auto flex items-center justify-center sm:min-h-[410px]">
                    {/* Subtle Curved Connector Line + Sparkle Dot (Desktop) */}
                    <svg
                      aria-hidden="true"
                      className="hidden sm:block pointer-events-none absolute left-[10%] top-[24%] w-40 h-40 z-10"
                      viewBox="0 0 180 180"
                      fill="none"
                    >
                      <path
                        d="M 28 16 C 24 84, 74 120, 146 120"
                        stroke="url(#nx-hero-curve)"
                        strokeWidth="1.5"
                        strokeDasharray="3 3"
                      />
                      <defs>
                        <linearGradient id="nx-hero-curve" x1="28" y1="16" x2="146" y2="120" gradientUnits="userSpaceOnUse">
                          <stop stopColor="#7C3AED" />
                          <stop offset="1" stopColor="#EE7444" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <span
                      aria-hidden="true"
                      className="hidden sm:flex items-center justify-center w-6 h-6 rounded-full nx-landing-btn-gradient text-white absolute left-[15%] top-[44%] z-20"
                    >
                      <Sparkles className="w-3 h-3" />
                    </span>

                    {/* Top-Left Floating KPI Card */}
                    <div className="hidden sm:block absolute left-0 top-5 z-20 w-[148px] p-3 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#EDE3E1] shadow-[0_14px_32px_rgba(17,17,19,0.08)] space-y-1">
                      <span className="text-xs font-medium text-[#6B7280] block leading-snug">
                        Median PR Cycle Time
                      </span>
                      <div className="font-landing-display text-lg font-semibold text-[#111113] tabular-nums flex items-baseline gap-1.5">
                        <span>1.8d</span>
                        <span className="text-xs font-semibold text-[#7C3AED] inline-flex items-center">
                          <ArrowDownRight className="w-3 h-3" />24%
                        </span>
                      </div>
                      <span className="text-xs text-[#6B7280] block leading-snug">
                        Across 6 active services
                      </span>
                    </div>

                    {/* Bottom-Left Floating Signal Card */}
                    <div className="hidden sm:block absolute left-0 bottom-5 z-20 w-[152px] p-3 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#EDE3E1] shadow-[0_14px_32px_rgba(17,17,19,0.08)] space-y-1">
                      <span className="text-xs font-semibold nx-landing-gradient-text block truncate">
                        Live · {liveEvent.tool}
                      </span>
                      <p className="text-xs font-medium text-[#111113] line-clamp-2 leading-snug">
                        {liveEvent.detail}
                      </p>
                    </div>

                    {/* Top-Right Floating KPI Card */}
                    <div className="hidden sm:block absolute right-0 top-5 z-20 w-[148px] p-3 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#EDE3E1] shadow-[0_14px_32px_rgba(17,17,19,0.08)] space-y-1">
                      <span className="text-xs font-medium text-[#6B7280] block leading-snug">
                        AI-Assisted Code Share
                      </span>
                      <div className="font-landing-display text-lg font-semibold text-[#111113] tabular-nums flex items-baseline gap-1.5">
                        <span>42%</span>
                        <span className="text-xs font-semibold text-[#EA6A3B] inline-flex items-center">
                          <ArrowUpRight className="w-3 h-3" />+11 pts
                        </span>
                      </div>
                      <span className="text-xs text-[#6B7280] block leading-snug">
                        88.2% test coverage
                      </span>
                    </div>

                    {/* Bottom-Right Floating Status Card */}
                    <div className="hidden sm:block absolute right-0 bottom-5 z-20 w-[148px] p-3 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#EDE3E1] shadow-[0_14px_32px_rgba(17,17,19,0.08)] space-y-1">
                      <span className="text-xs font-medium text-[#6B7280] block leading-snug">
                        Product Sandbox
                      </span>
                      <div className="text-xs font-semibold text-[#111113] truncate">
                        PR-421 · {currentPrStage}
                      </div>
                      <span className="text-xs text-[#6B7280] block tabular-nums leading-snug">
                        {liveEvent.time} · Correlated
                      </span>
                    </div>

                    {/* Central Vertical Showcase Card (Dark Upper / White Lower matching reference phone/card) */}
                    <div className="relative z-10 w-full max-w-[264px] rounded-[28px] bg-white border border-black/10 shadow-[0_28px_70px_-16px_rgba(17,17,19,0.28)] overflow-visible">
                      {/* Dark Top Half */}
                      <div className="bg-[#0B0B0E] text-white px-4 pt-4 pb-5 rounded-t-[27px] space-y-3.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-landing-display text-sm font-semibold leading-tight text-white truncate">
                              Acme Core Engineering
                            </div>
                            <div className="text-xs text-white/60">
                              Live Simulation
                            </div>
                          </div>
                          <span className="px-2 py-0.5 rounded-full bg-white/10 text-xs font-medium text-white/90 whitespace-nowrap shrink-0">
                            {currentPrStage}
                          </span>
                        </div>

                        {/* Crisp Telemetry Waveform */}
                        <div className="h-14 flex items-center justify-between gap-1 px-0.5" aria-hidden="true">
                          {waveformHeights.map((h, i) => (
                            <span
                              key={i}
                              className={cn(
                                'w-1 rounded-full transition-all duration-300',
                                i === 12
                                  ? 'bg-[#EA6A3B]'
                                  : i > 8 && i < 16
                                  ? 'bg-white/80'
                                  : 'bg-white/30'
                              )}
                              style={{ height: `${Math.round(h * 0.78)}%` }}
                            />
                          ))}
                        </div>

                        <div className="flex items-center justify-between text-xs text-white/65 tabular-nums border-t border-white/10 pt-2">
                          <span>1.8d avg (-24%)</span>
                          <span>42% AI Share</span>
                        </div>
                      </div>

                      {/* White Lower Stream Half */}
                      <div className="px-4 pt-3 pb-4 space-y-2.5 bg-white rounded-b-[27px]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-semibold text-[#111113] tabular-nums">PR-421</span>
                          <span className="inline-flex items-center gap-1 font-medium nx-landing-gradient-text">
                            <Sparkles className="w-3 h-3 text-[#C65595]" />
                            Live Signal
                          </span>
                        </div>

                        {/* Overlapping Elevated Active PR Card */}
                        <div className="-mx-1.5 px-3 py-2.5 rounded-2xl bg-white border border-[#EDE3E1] shadow-[0_12px_30px_rgba(17,17,19,0.12)] space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="text-xs font-semibold text-[#111113]">
                              PR Pipeline
                            </span>
                            <span className="px-2 py-0.5 rounded-full text-xs font-semibold text-white nx-landing-btn-gradient whitespace-nowrap">
                              {currentPrStage}
                            </span>
                          </div>
                          <p className="text-xs font-medium text-[#111113] leading-snug">
                            feat(settlement): idempotent retry lease guard
                          </p>
                          <p className="text-xs text-[#6B7280] tabular-nums truncate">
                            core-payments-api · +184 / -42 LOC
                          </p>
                        </div>

                        {/* SDLC Cycle Rows */}
                        <div className="space-y-1.5 pt-1 text-xs">
                          {[
                            { label: 'Coding Time', val: '14.2h' },
                            { label: 'Review Pickup', val: '4.1h' },
                            { label: 'Active Review', val: '18.6h' },
                          ].map((item) => (
                            <div key={item.label} className="flex items-center justify-between text-[#52525B] tabular-nums">
                              <span>{item.label}</span>
                              <span className="font-semibold text-[#111113]">{item.val}</span>
                            </div>
                          ))}
                        </div>

                        {/* Dark Circular Action Button matching bottom circle in reference image */}
                        <div className="flex justify-center pt-1">
                          <button
                            type="button"
                            aria-label="Advance PR State"
                            title="Advance PR State"
                            onClick={() => {
                              setAutoCycle(false);
                              setPrStageIdx((i) => (i + 1) % PR_STAGES.length);
                            }}
                            className="w-10 h-10 rounded-full bg-[#111113] hover:bg-[#27272A] text-white flex items-center justify-center shadow-lg transition-transform active:scale-95 cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5 ml-0.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Mobile KPI Cards Row (< sm) */}
                  <div className="grid grid-cols-2 gap-3 mt-5 sm:hidden">
                    <div className="p-3.5 rounded-2xl bg-white/95 border border-[#EDE3E1] space-y-1">
                      <span className="text-xs font-medium text-[#6B7280] block">Median PR Cycle Time</span>
                      <div className="font-landing-display text-lg font-semibold text-[#111113] tabular-nums">1.8d (-24%)</div>
                    </div>
                    <div className="p-3.5 rounded-2xl bg-white/95 border border-[#EDE3E1] space-y-1">
                      <span className="text-xs font-medium text-[#6B7280] block">AI-Assisted Code Share</span>
                      <div className="font-landing-display text-lg font-semibold text-[#111113] tabular-nums">42% (+11 pts)</div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Crisp Pure-White Bottom Bar Inside Hero Sheet (Matching reference bottom logo strip) */}
          <div id="integrations" className="bg-white border-t border-[#F1E8E6] px-5 sm:px-10 lg:px-14 py-6 space-y-5">
            <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-center text-xs">
              <span className="font-semibold text-[#111113]">
                Unified Telemetry Across Your Engineering Stack
              </span>
              <span className="text-[#6B7280]">
                Zero manual surveys · Real-time webhook sync
              </span>
              <button
                type="button"
                onClick={() => handleLaunchApp('/dashboard')}
                className="inline-flex items-center gap-1 font-semibold nx-landing-gradient-text hover:opacity-80 cursor-pointer whitespace-nowrap"
              >
                <ArrowRight className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span>Launch App</span>
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-center">
              {(['GitHub', 'Jira', 'Linear', 'Jenkins', 'SonarQube', 'Slack'] as const).map((tool) => (
                <MonochromeStackLogo key={tool} name={tool} />
              ))}
            </div>
          </div>
        </div>

        {/* Interactive Stateful Product Sandbox Section */}
        <section
          id="live-demo"
          className="rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_20px_60px_rgba(17,17,19,0.16)] border border-white/60 overflow-hidden"
        >
          {/* Sandbox Window Header + Workflow Tabs */}
          <div className="px-4 sm:px-8 py-4 border-b border-[#EFE7E5] bg-[#FDF6F5] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <NexusLogo size="sm" collapsed forceLight />
              <div>
                <div className="font-landing-display text-sm font-semibold text-[#111113]">
                  Interactive Product Sandbox
                </div>
                <div className="text-xs font-medium text-[#6B7280]">
                  Acme Core Engineering · Live Simulation
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto min-w-0">
              <div className="hidden xl:flex items-center gap-2.5 px-3.5 py-1.5 rounded-xl border border-[#EDE3E1] bg-white text-xs">
                <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                <span className="text-[#52525B]">AI Code Share:</span>
                <span className="font-semibold text-[#111113] tabular-nums">42%</span>
                <span className="text-[#D4C5C3]">|</span>
                <span className="text-[#52525B]">Cycle Time:</span>
                <span className="font-semibold nx-landing-gradient-text tabular-nums">1.8d ↓24%</span>
              </div>

              {/* Clickable Workflow Switcher */}
              <div
                role="tablist"
                aria-label="Product sandbox workflows"
                className="flex flex-nowrap sm:flex-wrap items-center gap-1 p-1 rounded-xl bg-white border border-[#E9DFDD] overflow-x-auto max-w-full"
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
                          ? 'nx-landing-btn-gradient text-white font-semibold'
                          : 'text-[#52525B] hover:text-[#111113]'
                      )}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Dynamic Sandbox Viewport */}
          <div className="p-5 sm:p-8 space-y-6">
            {sandboxTab === 'pr-flow' && (
              <div className="grid lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-7 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="font-landing-display text-lg font-semibold text-[#111113]">
                        Live Pull Request Transition Pipeline
                      </h2>
                      <p className="text-xs text-[#52525B]">
                        Watch PR #421 advance from peer review through CI gates to production merge.
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setAutoCycle(false);
                          setPrStageIdx((i) => (i + 1) % PR_STAGES.length);
                        }}
                        className="h-8 px-3 rounded-lg border border-[#E2D6D4] bg-[#FDF6F5] hover:bg-[#F9EAE8] text-xs font-semibold text-[#111113] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Play className="w-3 h-3 text-[#7C3AED]" />
                        <span>Advance PR State</span>
                      </button>
                      {!autoCycle && (
                        <button
                          type="button"
                          onClick={() => setAutoCycle(true)}
                          className="h-8 px-2.5 rounded-lg text-xs font-medium text-[#52525B] hover:text-[#111113] inline-flex items-center gap-1 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Auto</span>
                        </button>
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
                            'p-3.5 rounded-2xl border text-left transition-all duration-200 active:scale-[0.98] cursor-pointer min-w-0',
                            isCurrent
                              ? 'bg-[#FDF2F1] border-[#7C3AED]'
                              : isDone
                              ? 'bg-[#F5EFFE] border-[#DFD0FA]'
                              : 'bg-[#FAFAFA] border-[#ECE6E5]'
                          )}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-1.5 text-xs font-semibold mb-1.5">
                            <span className="text-[#6B7280] whitespace-nowrap">Stage 0{idx + 1}</span>
                            <span
                              className={cn(
                                'font-semibold whitespace-nowrap',
                                isCurrent
                                  ? 'nx-landing-gradient-text'
                                  : isDone
                                  ? 'text-[#7C3AED]'
                                  : 'text-[#6B7280]'
                              )}
                            >
                              {isCurrent ? 'Active' : isDone ? 'Complete' : 'Queued'}
                            </span>
                          </div>
                          <div className="font-landing-display font-semibold text-sm text-[#111113]">
                            {stage}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Active PR Detail Card */}
                  <div className="p-4 rounded-2xl border border-[#EDE3E1] bg-[#FDF6F5] flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1 min-w-0">
                      <div className="flex items-center gap-2 text-xs">
                        <GitMerge className="w-4 h-4 text-[#7C3AED] shrink-0" />
                        <span className="font-semibold text-[#6B7280]">PR-421</span>
                        <span className="font-semibold text-[#111113] truncate">
                          feat(settlement): idempotent retry lease guard
                        </span>
                      </div>
                      <div className="text-xs font-medium text-[#52525B] tabular-nums">
                        nexusiq-org/core-payments-api · +184 / -42 LOC · Pickup 1.4h
                      </div>
                    </div>
                    <span
                      className={cn(
                        'text-xs font-semibold px-3 py-1 rounded-full border whitespace-nowrap',
                        currentPrStage === 'Merged'
                          ? 'bg-[#F5EFFE] border-[#DFD0FA] text-[#7C3AED]'
                          : currentPrStage === 'CI Passed'
                          ? 'bg-[#FFF1EB] border-[#FAD6C6] text-[#EA6A3B]'
                          : 'bg-white border-[#E2D6D4] text-[#111113]'
                      )}
                    >
                      {currentPrStage}
                    </span>
                  </div>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <div className="p-4 rounded-2xl border border-[#EDE3E1] bg-[#FDF6F5] space-y-3">
                    <div className="flex items-center justify-between text-xs pb-2.5 border-b border-[#EDE3E1]">
                      <span className="font-semibold text-[#111113]">SDLC Cycle Breakdown</span>
                      <span className="font-semibold nx-landing-gradient-text tabular-nums">
                        1.8d avg (-24%)
                      </span>
                    </div>
                    {[
                      { label: 'Coding Time', hours: '14.2h', pct: 34, color: '#7C3AED' },
                      { label: 'Review Pickup', hours: '4.1h', pct: 16, color: '#A855C7' },
                      { label: 'Active Review', hours: '18.6h', pct: 40, color: '#EE7444' },
                      { label: 'CI & Deploy', hours: '2.4h', pct: 10, color: '#111113' },
                    ].map((row) => (
                      <div key={row.label} className="space-y-1 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="text-[#52525B]">{row.label}</span>
                          <span className="font-semibold text-[#111113] tabular-nums">
                            {row.hours}
                          </span>
                        </div>
                        <div className="h-1.5 rounded-full bg-white overflow-hidden border border-[#EDE3E1]">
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
                  <h2 className="font-landing-display text-lg font-semibold text-[#111113]">
                    Correlate AI Adoption with Real Delivery Outcomes
                  </h2>
                  <p className="text-xs text-[#52525B] leading-relaxed">
                    Measure where AI coding assistants compress PR cycle time versus where code review overhead or defect rework increases.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3.5 rounded-2xl border border-[#EDE3E1] bg-[#FDF6F5] space-y-1 min-w-0">
                      <span className="text-xs text-[#52525B] block">AI PR Share</span>
                      <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">42%</div>
                      <span className="text-xs font-semibold text-[#7C3AED] block">+11 pts MoM</span>
                    </div>
                    <div className="p-3.5 rounded-2xl border border-[#EDE3E1] bg-[#FDF6F5] space-y-1 min-w-0">
                      <span className="text-xs text-[#52525B] block">Cycle Speedup</span>
                      <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">-24%</div>
                      <span className="text-xs font-semibold text-[#EA6A3B] block">1.8d median</span>
                    </div>
                    <div className="p-3.5 rounded-2xl border border-[#EDE3E1] bg-[#FDF6F5] space-y-1 min-w-0">
                      <span className="text-xs text-[#52525B] block">Rework Rate</span>
                      <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">3.8%</div>
                      <span className="text-xs font-semibold text-[#111113] block">Within SLA</span>
                    </div>
                  </div>
                </div>

                <div className="lg:col-span-6 p-4 rounded-2xl border border-[#EDE3E1] bg-[#FDF6F5] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs pb-2 border-b border-[#EDE3E1]">
                    <span className="font-semibold text-[#111113]">Team AI Utilization vs Cycle Time</span>
                    <span className="text-xs text-[#6B7280] whitespace-nowrap">Last 30d</span>
                  </div>
                  {[
                    { team: 'Commerce & Checkout', share: 52, cycle: '1.4d' },
                    { team: 'Identity & Security', share: 44, cycle: '1.7d' },
                    { team: 'Core Platform API', share: 39, cycle: '2.1d' },
                    { team: 'Data & Telemetry', share: 31, cycle: '2.6d' },
                  ].map((row) => (
                    <div key={row.team} className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 text-xs">
                      <span className="sm:col-span-5 font-medium text-[#111113] truncate">{row.team}</span>
                      <div className="sm:col-span-4 h-2 rounded-full bg-white overflow-hidden border border-[#EDE3E1]">
                        <div className="h-full rounded-full nx-landing-btn-gradient" style={{ width: `${row.share}%` }} />
                      </div>
                      <span className="sm:col-span-3 sm:text-right text-xs font-medium text-[#52525B] tabular-nums whitespace-nowrap">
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
                    <h2 className="font-landing-display text-lg font-semibold text-[#111113]">
                      Engineering Investment &amp; Resource Allocation
                    </h2>
                    <p className="text-xs text-[#52525B]">
                      Click any allocation category to inspect live FTE effort and sprint focus.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleLaunchApp('/delivery')}
                    className="h-9 px-3.5 rounded-xl border border-[#DFD2D0] bg-[#FDF6F5] hover:bg-white text-xs font-semibold text-[#111113] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Open Allocation Analytics →
                  </button>
                </div>

                <div className="h-4 w-full rounded-full bg-[#FDF6F5] p-0.5 flex gap-0.5 border border-[#EDE3E1]">
                  {investmentData.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveInvestment(item.id)}
                      style={{ width: `${item.pct}%`, backgroundColor: item.color }}
                      aria-label={`${item.label}: ${item.pct}%`}
                      className={cn(
                        'h-full rounded-full transition-all duration-200 cursor-pointer',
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
                          'p-3.5 rounded-2xl border text-left transition-all duration-150 active:scale-[0.98] cursor-pointer min-w-0 space-y-1',
                          active
                            ? 'bg-[#FDF2F1] border-[#7C3AED]'
                            : 'bg-[#FAFAFA] border-[#EDE3E1]'
                        )}
                      >
                        <div className="flex items-center gap-1.5 text-xs text-[#52525B] min-w-0">
                          <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                          <span className="truncate">{item.label}</span>
                        </div>
                        <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">{item.pct}%</div>
                        <div className="text-xs text-[#6B7280] tabular-nums whitespace-nowrap">
                          {item.fte} · {item.delta}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="p-3.5 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <span>
                    <strong className="text-[#111113]">{selectedInv.label}:</strong>{' '}
                    <span className="text-[#52525B]">{selectedInv.desc}</span>
                  </span>
                  <span className="font-semibold nx-landing-gradient-text tabular-nums">
                    {selectedInv.fte} allocated
                  </span>
                </div>
              </div>
            )}

            {sandboxTab === 'risk-radar' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-landing-display text-lg font-semibold text-[#111113]">
                      Correlated Delivery Risk Radar
                    </h2>
                    <p className="text-xs text-[#52525B]">
                      Filter by severity or acknowledge active operational alerts inline.
                    </p>
                  </div>
                  <div className="flex items-center gap-1 p-1 rounded-xl bg-[#FDF6F5] border border-[#EDE3E1]">
                    {(['All', 'Critical', 'High'] as const).map((sev) => (
                      <button
                        key={sev}
                        type="button"
                        onClick={() => setRiskSeverityFilter(sev)}
                        className={cn(
                          'px-2.5 py-1 text-xs font-medium rounded-lg transition-colors cursor-pointer',
                          riskSeverityFilter === sev
                            ? 'nx-landing-btn-gradient text-white font-semibold'
                            : 'text-[#52525B] hover:text-[#111113]'
                        )}
                      >
                        {sev}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="divide-y divide-[#EDE3E1] border border-[#EDE3E1] rounded-2xl overflow-hidden">
                  {demoRisks.map((risk) => {
                    const ack = acknowledgedRisks.includes(risk.id);
                    return (
                      <div
                        key={risk.id}
                        className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                      >
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={cn(
                                'px-2.5 py-0.5 rounded-full border font-semibold shrink-0',
                                risk.severity === 'Critical'
                                  ? 'bg-[#FFF1EB] text-[#EA6A3B] border-[#FAD6C6]'
                                  : 'bg-[#F5EFFE] text-[#7C3AED] border-[#DFD0FA]'
                              )}
                            >
                              {risk.severity}
                            </span>
                            <span className="font-semibold text-[#6B7280] shrink-0">{risk.id}</span>
                            <span className="font-semibold text-[#111113]">
                              {risk.title}
                            </span>
                          </div>
                          <p className="font-medium text-xs text-[#52525B]">
                            {risk.evidence}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setAcknowledgedRisks((prev) =>
                                prev.includes(risk.id) ? prev.filter((id) => id !== risk.id) : [...prev, risk.id]
                              )
                            }
                            className="h-8 px-3 rounded-lg border border-[#E2D6D4] bg-[#FDF6F5] hover:bg-white text-xs font-medium text-[#111113] transition-colors whitespace-nowrap cursor-pointer"
                          >
                            {ack ? 'Acknowledged' : 'Acknowledge'}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleLaunchApp(risk.route)}
                            className="h-8 px-2.5 rounded-lg text-xs font-semibold nx-landing-gradient-text hover:opacity-80 whitespace-nowrap cursor-pointer"
                          >
                            Inspect →
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Live Simulated Telemetry Strip */}
            <div className="pt-4 border-t border-[#EFE7E5] flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="inline-flex items-center gap-1.5 font-semibold nx-landing-gradient-text shrink-0">
                  <Sparkles className="w-3.5 h-3.5 text-[#7C3AED]" />
                  Live Signal
                </span>
                <span className="font-medium text-xs text-[#52525B] truncate">
                  {liveEvent.tool} · {liveEvent.detail}
                </span>
              </div>
              <span className="font-medium text-xs text-[#6B7280] tabular-nums shrink-0">
                {liveEvent.time} · Correlated automatically
              </span>
            </div>
          </div>
        </section>

        {/* Expandable Insights Workflow Section ("Insights that find you") */}
        <section
          id="product"
          className="rounded-[22px] sm:rounded-[28px] nx-landing-hero-canvas shadow-[0_20px_60px_rgba(17,17,19,0.16)] border border-white/60 overflow-hidden px-4 sm:px-10 lg:px-14 py-10 sm:py-12 lg:py-16 space-y-10"
        >
          <RevealBlock className="max-w-2xl space-y-3">
            <p className="font-landing-display text-xs font-semibold uppercase tracking-[0.12em] nx-landing-gradient-text">
              Insights That Find You
            </p>
            <h2 className="font-landing-display text-3xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#111113] text-balance">
              Engineering diagnostics paired directly with team-level evidence.
            </h2>
            <p className="text-[15px] text-[#52525B] leading-relaxed">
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
                      'rounded-2xl border transition-all duration-200 bg-white',
                      expanded
                        ? 'border-[#7C3AED] shadow-[0_14px_34px_rgba(124,58,237,0.12)]'
                        : 'border-[#ECE2E0] hover:border-[#D7C4C0]'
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
                          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#6B7280] tabular-nums">
                            <span>{item.number}</span>
                            <span>·</span>
                            <span>{item.metric}</span>
                          </div>
                          <h3 className="font-landing-display text-lg font-semibold text-[#111113]">
                            {item.title}
                          </h3>
                          <p className="text-xs sm:text-[13px] text-[#52525B]">
                            {item.summary}
                          </p>
                        </div>
                      </div>
                      <ChevronDown
                        className={cn(
                          'w-4 h-4 text-[#52525B] shrink-0 mt-1 transition-transform duration-200',
                          expanded && 'rotate-180 text-[#7C3AED]'
                        )}
                      />
                    </button>

                    {expanded && (
                      <div className="px-6 pb-6 pt-4 border-t border-[#F1E8E6] space-y-4">
                        <p className="text-[13px] text-[#18181B] leading-relaxed">
                          {item.mechanism}
                        </p>
                        <ul className="space-y-2 text-xs text-[#52525B]">
                          {item.evidence.map((ev) => (
                            <li key={ev} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#7C3AED] shrink-0 mt-0.5" />
                              <span>{ev}</span>
                            </li>
                          ))}
                        </ul>
                        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => handleLaunchApp(item.route)}
                            className="nx-landing-btn-gradient h-9 px-4 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1.5 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <span>Open live view</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-xs font-medium text-[#6B7280]">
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

        {/* Proof & Executive Outcomes Banner + Quiet Enterprise Footer */}
        <div className="rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_20px_60px_rgba(17,17,19,0.16)] border border-white/60 overflow-hidden">
          <section className="nx-landing-hero-canvas px-4 sm:px-10 lg:px-14 py-10 sm:py-12 lg:py-14 border-b border-[#EFE7E5] grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-3">
              <p className="font-landing-display text-xs font-semibold uppercase tracking-[0.12em] nx-landing-gradient-text">
                Built for Engineering Leaders &amp; Platform Teams
              </p>
              <h2 className="font-landing-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#111113] text-balance">
                Objective workflow telemetry without individual developer surveillance.
              </h2>
              <p className="text-sm text-[#52525B] max-w-xl">
                Explore live DORA velocity, PR bottlenecks, investment allocation, and AI signal insights right inside the workspace.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
              <button
                type="button"
                onClick={() => handleLaunchApp('/dashboard')}
                className="nx-landing-btn-gradient w-full sm:w-auto h-12 px-6 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Launch App</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/signup"
                className="w-full sm:w-auto h-12 px-6 rounded-2xl border border-[#DDD0CE] bg-white/75 hover:bg-white text-sm font-medium text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
              >
                Create Demo Workspace
              </Link>
            </div>
          </section>

          <footer className="bg-white px-5 sm:px-10 lg:px-14 py-10">
            <div className="grid sm:grid-cols-2 lg:grid-cols-5 gap-8 pb-8 border-b border-[#EFE7E5]">
              <div className="lg:col-span-2 space-y-3">
                <NexusLogo forceLight />
                <p className="text-xs text-[#52525B] max-w-xs leading-relaxed">
                  Engineering Intelligence, Connected. Unify DORA metrics, PR flow, allocation analytics, and operational risk radar.
                </p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-[#111113]">Platform</div>
                <ul className="space-y-1.5 text-[#52525B]">
                  <li><a href="#product" className="hover:text-[#111113]">Product</a></li>
                  <li><a href="#solutions" className="hover:text-[#111113]">Solutions</a></li>
                  <li><a href="#integrations" className="hover:text-[#111113]">Integrations</a></li>
                </ul>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-[#111113]">Explore</div>
                <ul className="space-y-1.5 text-[#52525B]">
                  <li><a href="#live-demo" className="hover:text-[#111113]">Product Sandbox</a></li>
                  <li>
                    <button
                      type="button"
                      onClick={() => handleLaunchApp('/dashboard')}
                      className="hover:text-[#111113] cursor-pointer"
                    >
                      Executive Overview
                    </button>
                  </li>
                </ul>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-[#111113]">Workspace</div>
                <ul className="space-y-1.5 text-[#52525B]">
                  <li><Link to="/login" className="hover:text-[#111113]">Sign in</Link></li>
                  <li><Link to="/signup" className="hover:text-[#111113]">Provision Workspace</Link></li>
                </ul>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B7280]">
              <span>© {new Date().getFullYear()} NexusIQ. Software Engineering Intelligence Platform.</span>
              <span className="font-semibold text-[#111113]">Deterministic Interactive Demo</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

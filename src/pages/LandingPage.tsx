import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  Eye,
  Filter,
  Menu,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { useAuth } from '@/src/context/AuthContext';
import { cn } from '@/src/lib/utils';

type WorkflowStepTabId = 'spot-bottlenecks' | 'unblock-delays' | 'predict-launches' | 'protect-health';

const WORKFLOW_TABS: Array<{ id: WorkflowStepTabId; label: string }> = [
  { id: 'spot-bottlenecks', label: '1. Spot Bottlenecks' },
  { id: 'unblock-delays', label: '2. Unblock Delays' },
  { id: 'predict-launches', label: '3. Predict Launch Dates' },
  { id: 'protect-health', label: '4. Protect Team Health' },
];

const PIPELINE_STAGES = [
  { id: 'coding', step: 'Stage 01', label: 'Coding', doneLabel: 'Done', activeLabel: 'In Progress', nextLabel: 'Next' },
  { id: 'review', step: 'Stage 02', label: 'Waiting for Review', doneLabel: 'Unblocked', activeLabel: 'STUCK · 24h', nextLabel: 'Next' },
  { id: 'deploy', step: 'Stage 03', label: 'Testing & Deploy', doneLabel: 'Shipped', activeLabel: 'Running CI', nextLabel: 'Next' },
] as const;

const LIVE_SIGNAL_EVENTS = [
  { id: 'sig-1', source: 'Jira Sprint 48', detail: 'Checkout v3 unblocked by peer review', status: 'Shipping in 4 hours' },
  { id: 'sig-2', source: 'GitHub PR #421', detail: 'Senior review completed on core-payments-api', status: 'CI passing' },
  { id: 'sig-3', source: 'Slack #checkout-dev', detail: 'Unblock alert acknowledged in 11 minutes', status: 'On Track' },
  { id: 'sig-4', source: 'SonarQube Gate', detail: 'Coverage verified at 88.2% with zero blockers', status: 'Ready for Friday' },
];

const TIME_BREAKDOWN_ROWS = [
  { label: 'Waiting on Code Review', hours: '18.6 hrs', pct: 86, color: '#EA6A3B' },
  { label: 'Writing New Code', hours: '14.2 hrs', pct: 64, color: '#C65595' },
  { label: 'Waiting on Tests & Deploy', hours: '2.4 hrs', pct: 16, color: '#7C3AED' },
  { label: 'Handover & Waiting on Approval', hours: '4.1 hrs', pct: 24, color: '#B852A1' },
];

const PROBLEM_SOLUTION_CARDS = [
  {
    id: 'ps-1',
    number: 'PROBLEM 01',
    title: 'Invisible Bottlenecks',
    subtitle: '(Work sitting idle)',
    problem:
      'Code often waits days for someone to review it, but managers only find out after deadlines are missed.',
    solutionTitle: 'Instant Delay Alerts',
    solution:
      'NexusIQ automatically flags when work has been waiting too long so team members can unblock each other before deadlines slip.',
    icon: Filter,
    accentClass: 'bg-[#F5EFFE] border-[#DFD0FA] text-[#7C3AED]',
    route: '/pull-requests',
  },
  {
    id: 'ps-2',
    number: 'PROBLEM 02',
    title: 'Guessing Delivery Dates',
    subtitle: '(“When will it be ready?”)',
    problem:
      'Leaders have no accurate way to know when software will actually launch, leading to stressed teams and delayed promises.',
    solutionTitle: 'Real-Time Launch Predictions',
    solution:
      'Our smart workflow analytics study past patterns to predict exact, realistic shipping dates with 90%+ accuracy.',
    icon: CalendarDays,
    accentClass: 'bg-[#FFF1EB] border-[#FAD6C6] text-[#EA6A3B]',
    route: '/delivery',
  },
  {
    id: 'ps-3',
    number: 'PROBLEM 03',
    title: 'Micromanagement hurts teams',
    subtitle: '(“Developer Surveillance”)',
    problem:
      'Traditional tools spy on individual developer keystrokes or activity, killing morale and trust.',
    solutionTitle: 'Team-Level Insights, Zero Spying',
    solution:
      'NexusIQ never tracks or scores individual programmers. We measure workflow bottlenecks, team processes, and tool delays so everyone wins.',
    icon: Eye,
    accentClass: 'bg-[#FDF0F6] border-[#F6CFE2] text-[#C65595]',
    route: '/teams',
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
  name: 'GitHub' | 'Jira' | 'Linear' | 'Slack' | 'Jenkins' | 'SonarQube';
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
  const [activeTab, setActiveTab] = useState<WorkflowStepTabId>('spot-bottlenecks');
  const [pipelineStageIdx, setPipelineStageIdx] = useState<number>(1);
  const [alertSent, setAlertSent] = useState<boolean>(false);
  const [autoCycle, setAutoCycle] = useState<boolean>(true);
  const [signalIdx, setSignalIdx] = useState<number>(0);

  useEffect(() => {
    if (!autoCycle) return;
    const id = window.setInterval(() => {
      setSignalIdx((prev) => (prev + 1) % LIVE_SIGNAL_EVENTS.length);
    }, 3400);
    return () => window.clearInterval(id);
  }, [autoCycle]);

  const handleLaunchApp = (targetRoute = '/dashboard') => {
    if (!isAuthenticated) {
      navigate(`/login?redirect=${encodeURIComponent(targetRoute)}`);
      return;
    }
    navigate(targetRoute);
  };

  const handleSendSlackAlert = () => {
    setAlertSent(true);
    setAutoCycle(false);
    setPipelineStageIdx(2);
    setSignalIdx(0);
  };

  const handleResetSimulator = () => {
    setAlertSent(false);
    setPipelineStageIdx(1);
    setAutoCycle(true);
  };

  const currentSignal = LIVE_SIGNAL_EVENTS[signalIdx];

  return (
    <div className="nx-landing-shell min-h-screen p-2.5 sm:p-5 lg:p-7">
      <div className="max-w-[1360px] mx-auto space-y-6 lg:space-y-8">
        {/* Primary Hero Card Sheet */}
        <div className="rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_24px_70px_rgba(17,17,19,0.2)] overflow-hidden border border-white/60">
          {/* Upper Blush-Rose Surface */}
          <div className="nx-landing-hero-canvas">
            {/* Top Navigation Bar */}
            <header className="px-5 sm:px-10 lg:px-14 h-20 flex items-center justify-between gap-6">
              <Link to="/" className="whitespace-nowrap shrink-0">
                <NexusLogo forceLight />
              </Link>

              <nav
                aria-label="Primary site navigation"
                className="hidden lg:flex items-center gap-7 text-[14px] font-medium text-[#18181B]"
              >
                <a href="#product" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Product
                </a>
                <a href="#how-it-works" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  How It Works
                </a>
                <a href="#problem-solution" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Problem &amp; Solution
                </a>
                <a href="#why-teams-love-us" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Why Teams Love Us
                </a>
                <a href="#live-demo" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Live Demo
                </a>
              </nav>

              <div className="hidden lg:flex items-center gap-2.5 shrink-0">
                <a
                  href="#live-demo"
                  className="h-10 px-4 rounded-xl border border-[#DFD2D0] bg-white/75 hover:bg-white text-[13px] font-medium text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  Watch Demo
                </a>
                <button
                  type="button"
                  onClick={() => handleLaunchApp('/dashboard')}
                  className="nx-landing-btn-gradient h-10 px-4 rounded-xl text-[13px] font-semibold text-white inline-flex items-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Launch Free App</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="lg:hidden flex items-center gap-2 shrink-0">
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
              <div className="lg:hidden border-t border-[#EBDEDD] bg-white/95 px-5 py-4 space-y-3">
                <div className="flex flex-col gap-2 text-sm font-medium text-[#18181B]">
                  <a href="#product" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Product</a>
                  <a href="#how-it-works" onClick={() => setMobileMenuOpen(false)} className="py-1.5">How It Works</a>
                  <a href="#problem-solution" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Problem &amp; Solution</a>
                  <a href="#why-teams-love-us" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Why Teams Love Us</a>
                  <a href="#live-demo" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Live Demo</a>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#EBDEDD]">
                  <a
                    href="#live-demo"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 h-10 px-2 rounded-xl border border-[#DFD2D0] bg-white text-[13px] font-medium text-[#111113] inline-flex items-center justify-center whitespace-nowrap"
                  >
                    Watch Demo
                  </a>
                  <button
                    type="button"
                    onClick={() => handleLaunchApp('/dashboard')}
                    className="flex-1 nx-landing-btn-gradient h-10 px-2 rounded-xl text-[13px] font-semibold text-white inline-flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                  >
                    <span>Launch Free App</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </button>
                </div>
              </div>
            )}

            {/* Centered Hero Content Matching Source Image */}
            <section id="product" className="px-5 sm:px-10 lg:px-14 pt-8 pb-12 lg:pt-12 lg:pb-16 text-center space-y-10">
              <div className="max-w-4xl mx-auto space-y-6">
                <div className="inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-1.5 rounded-2xl sm:rounded-full bg-white/80 border border-[#EDE3E1] shadow-xs max-w-full">
                  <Sparkles className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <p className="font-landing-display text-[11px] sm:text-xs font-semibold uppercase tracking-[0.08em] sm:tracking-[0.12em] nx-landing-gradient-text text-center">
                    Software Engineering Intelligence for Everyone
                  </p>
                </div>

                <h1 className="font-landing-display text-[32px] sm:text-[50px] lg:text-[58px] leading-[1.06] sm:leading-[1.04] font-semibold tracking-[-0.03em] text-balance">
                  <span className="nx-landing-gradient-text">Stop guessing when your software will launch.</span>{' '}
                  <span className="text-[#111113]">See what’s stuck, and ship features on time.</span>
                </h1>

                <p className="text-[15px] sm:text-[16px] text-[#52525B] leading-relaxed max-w-3xl mx-auto">
                  Software projects delay because code gets stuck waiting for review, tests, or answers—not because developers aren’t working. NexusIQ automatically spots where work is stalling, predicts launch dates, and helps teams unblock delays in real-time. Zero developer tracking. Zero micromanagement.
                </p>

                <div className="flex flex-wrap items-center justify-center gap-3 sm:gap-3.5 pt-1">
                  <button
                    type="button"
                    onClick={() => handleLaunchApp('/dashboard')}
                    className="nx-landing-btn-gradient w-full sm:w-auto min-h-12 py-2.5 sm:py-0 sm:h-12 px-5 sm:px-6 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] whitespace-normal sm:whitespace-nowrap text-center cursor-pointer"
                  >
                    <span>See How It Works (Free Interactive Demo)</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </button>

                  <a
                    href="#live-demo"
                    className="w-full sm:w-auto min-h-12 py-2.5 sm:py-0 sm:h-12 px-5 sm:px-6 rounded-2xl border border-[#DDD0CE] bg-white/75 hover:bg-white text-sm font-medium text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-normal sm:whitespace-nowrap text-center"
                  >
                    Explore Sandbox Simulator
                  </a>
                </div>

                {/* Dot-separated inline facts */}
                <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 pt-1 text-xs font-medium text-[#52525B] tabular-nums">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-[#7C3AED]" />
                    Average team saves 12+ hours per week
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-[#C65595]" />
                    32% faster feature delivery
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="w-1 h-1 rounded-full bg-[#EE7444]" />
                    Connects in 5 minutes
                  </span>
                </div>
              </div>

              {/* Hero Interactive Team Workspace Preview with Floating Metric Cards */}
              <div className="relative max-w-4xl mx-auto pt-2 sm:px-8 lg:px-14">
                {/* Floating Left KPI Card */}
                <div className="hidden md:block absolute left-0 bottom-8 z-20 w-[168px] p-3.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#EDE3E1] shadow-[0_14px_32px_rgba(17,17,19,0.08)] text-left space-y-1">
                  <span className="text-xs font-medium text-[#6B7280] block leading-snug">
                    Median Delay
                  </span>
                  <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">
                    1.8 Days
                  </div>
                  <span className="text-xs font-semibold text-[#7C3AED] inline-flex items-center gap-0.5 tabular-nums">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    -24% this week
                  </span>
                </div>

                {/* Floating Right KPI Card */}
                <div className="hidden md:block absolute right-0 top-10 z-20 w-[184px] p-3.5 rounded-2xl bg-white/95 backdrop-blur-sm border border-[#EDE3E1] shadow-[0_14px_32px_rgba(17,17,19,0.08)] text-left space-y-1">
                  <span className="text-xs font-medium text-[#6B7280] block leading-snug">
                    Team Release Confidence
                  </span>
                  <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">
                    92%
                  </div>
                  <span className="text-xs font-semibold text-[#7C3AED] block">
                    On Track
                  </span>
                </div>

                {/* Central Interactive Workspace Window */}
                <div className="relative z-10 rounded-[24px] bg-white border border-[#ECE2E0] shadow-[0_24px_60px_-16px_rgba(17,17,19,0.16)] overflow-hidden text-left">
                  <div className="px-5 py-4 border-b border-[#EFE7E5] bg-[#FDF6F5] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <NexusLogo size="sm" collapsed forceLight />
                      <div>
                        <div className="font-landing-display text-sm font-semibold text-[#111113]">
                          Interactive Team Workspace
                        </div>
                        <div className="text-xs font-medium text-[#6B7280]">
                          What’s Delaying Our Launch?
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="p-5 sm:p-6 space-y-5">
                    <div className="text-sm font-landing-display font-semibold text-[#111113] pb-3 border-b border-[#EFE7E5]">
                      Feature: Customer Payment Checkout v3
                    </div>

                    {/* 4-Stage Visual Flow */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
                      {/* Step 1 */}
                      <div className="flex flex-col items-center text-center gap-2 p-3 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1]">
                        <span className="w-8 h-8 rounded-full bg-[#F5EFFE] border border-[#DFD0FA] text-[#7C3AED] flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </span>
                        <div className="font-landing-display text-sm font-semibold text-[#111113]">
                          Writing Code
                        </div>
                        <span className="text-xs font-semibold text-[#7C3AED]">Done</span>
                      </div>

                      {/* Step 2 */}
                      <div className="flex flex-col items-center text-center gap-2 p-3 rounded-2xl bg-[#FFF1EB] border border-[#FAD6C6]">
                        <span className="w-8 h-8 rounded-full bg-white border border-[#FAD6C6] text-[#EA6A3B] flex items-center justify-center">
                          <AlertTriangle className="w-4 h-4" />
                        </span>
                        <div className="font-landing-display text-sm font-semibold text-[#111113]">
                          Stuck in Code Review
                        </div>
                        <span className="text-xs font-semibold text-[#EA6A3B] tabular-nums">
                          Waiting 24 hours
                        </span>
                      </div>

                      {/* Step 3 */}
                      <div className="flex flex-col items-center text-center gap-2 p-3 rounded-2xl bg-[#FAFAFA] border border-[#ECE6E5]">
                        <span className="w-8 h-8 rounded-full bg-white border border-[#DFD2D0] text-[#52525B] flex items-center justify-center font-landing-display text-xs font-semibold">
                          3
                        </span>
                        <div className="font-landing-display text-sm font-semibold text-[#111113]">
                          Testing &amp; CI
                        </div>
                        <span className="text-xs font-medium text-[#6B7280]">Queued</span>
                      </div>

                      {/* Step 4 */}
                      <div className="flex flex-col items-center text-center gap-2 p-3 rounded-2xl bg-[#F5EFFE] border border-[#DFD0FA]">
                        <span className="w-8 h-8 rounded-full bg-white border border-[#DFD0FA] text-[#7C3AED] flex items-center justify-center">
                          <CheckCircle2 className="w-4 h-4" />
                        </span>
                        <div className="font-landing-display text-sm font-semibold text-[#111113]">
                          Released to Users
                        </div>
                        <span className="text-xs font-medium text-[#52525B]">Target: Friday</span>
                      </div>
                    </div>

                    {/* Unblock Needed Callout */}
                    <div className="max-w-md mx-auto p-3.5 rounded-2xl bg-[#FFF1EB] border border-[#FAD6C6] flex items-start gap-2.5 text-xs">
                      <AlertTriangle className="w-4 h-4 text-[#EA6A3B] shrink-0 mt-0.5" />
                      <div>
                        <div className="font-semibold text-[#EA6A3B]">Unblock needed:</div>
                        <div className="text-[#52525B]">Needs review from senior team</div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mobile KPI Cards (< md) */}
                <div className="grid grid-cols-2 gap-3 mt-4 md:hidden">
                  <div className="p-3.5 rounded-2xl bg-white/95 border border-[#EDE3E1] text-left space-y-1">
                    <span className="text-xs font-medium text-[#6B7280] block">Median Delay</span>
                    <div className="font-landing-display text-lg font-semibold text-[#111113] tabular-nums">1.8 Days</div>
                    <span className="text-xs font-semibold text-[#7C3AED] block">-24% this week</span>
                  </div>
                  <div className="p-3.5 rounded-2xl bg-white/95 border border-[#EDE3E1] text-left space-y-1">
                    <span className="text-xs font-medium text-[#6B7280] block">Team Release Confidence</span>
                    <div className="font-landing-display text-lg font-semibold text-[#111113] tabular-nums">92%</div>
                    <span className="text-xs font-semibold text-[#7C3AED] block">On Track</span>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Crisp Pure-White Tool Integration Bar */}
          <div id="integrations" className="bg-white border-t border-[#F1E8E6] px-5 sm:px-10 lg:px-14 py-6 space-y-4">
            <p className="text-center text-xs font-medium text-[#52525B]">
              Works instantly with tools your team already uses:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 items-center">
              {(['GitHub', 'Jira', 'Linear', 'Slack', 'Jenkins', 'SonarQube'] as const).map((tool) => (
                <MonochromeStackLogo key={tool} name={tool} />
              ))}
            </div>
          </div>
        </div>

        {/* How It Works + Interactive Product Sandbox */}
        <section id="how-it-works" className="space-y-6 scroll-mt-6">
          <div className="rounded-[22px] sm:rounded-[28px] nx-landing-hero-canvas shadow-[0_20px_60px_rgba(17,17,19,0.16)] border border-white/60 overflow-hidden px-4 sm:px-10 lg:px-14 py-10 sm:py-12 space-y-7">
            <RevealBlock className="text-center max-w-2xl mx-auto space-y-2">
              <p className="font-landing-display text-xs font-semibold uppercase tracking-[0.12em] nx-landing-gradient-text">
                How It Works
              </p>
              <h2 className="font-landing-display text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#111113] text-balance">
                See how a stuck feature gets unblocked in 3 simple steps
              </h2>
            </RevealBlock>

            {/* 4 Interactive Step Tabs */}
            <div
              role="tablist"
              aria-label="How NexusIQ works"
              className="flex flex-wrap items-center justify-center gap-2"
            >
              {WORKFLOW_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    aria-selected={active}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={cn(
                      'px-4 py-2 rounded-xl text-xs font-semibold transition-all duration-150 active:scale-[0.98] whitespace-nowrap cursor-pointer border',
                      active
                        ? 'nx-landing-btn-gradient text-white border-transparent'
                        : 'bg-white text-[#111113] border-[#E9DFDD] hover:border-[#7C3AED]'
                    )}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Interactive Product Sandbox Window */}
            <div
              id="live-demo"
              className="rounded-[24px] bg-white shadow-[0_20px_50px_rgba(17,17,19,0.12)] border border-[#ECE2E0] overflow-hidden scroll-mt-6"
            >
              {/* Window Header */}
              <div className="px-5 sm:px-8 py-4 border-b border-[#EFE7E5] bg-[#FDF6F5] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <NexusLogo size="sm" collapsed forceLight />
                  <div>
                    <div className="font-landing-display text-sm font-semibold text-[#111113]">
                      Interactive Product Sandbox
                    </div>
                    <div className="text-xs font-medium text-[#6B7280]">
                      Live Workflow Simulator
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setAutoCycle(false);
                      setPipelineStageIdx((i) => (i + 1) % PIPELINE_STAGES.length);
                    }}
                    className="h-9 px-3.5 rounded-xl border border-[#E2D6D4] bg-white hover:bg-[#FDF6F5] text-xs font-semibold text-[#111113] inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Play className="w-3 h-3 text-[#7C3AED]" />
                    <span>Advance Stage</span>
                  </button>
                  {(alertSent || !autoCycle) && (
                    <button
                      type="button"
                      onClick={handleResetSimulator}
                      className="h-9 px-3 rounded-xl text-xs font-medium text-[#52525B] hover:text-[#111113] inline-flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="p-5 sm:p-8 space-y-6">
                {activeTab === 'spot-bottlenecks' && (
                  <>
                    <div className="space-y-4">
                      <h3 className="font-landing-display text-base sm:text-lg font-semibold text-[#111113]">
                        Live Pipeline: Code Written → Code Merged → Shipped to Customers
                      </h3>

                      {/* 3-Stage Interactive Pipeline */}
                      <div className="grid grid-cols-1 md:grid-cols-11 gap-3 items-center">
                        {PIPELINE_STAGES.map((stage, idx) => {
                          const isCurrent = idx === pipelineStageIdx;
                          const isDone = idx < pipelineStageIdx;
                          const isStuck = idx === 1 && isCurrent && !alertSent;
                          return (
                            <React.Fragment key={stage.id}>
                              <button
                                type="button"
                                onClick={() => {
                                  setAutoCycle(false);
                                  setPipelineStageIdx(idx);
                                }}
                                className={cn(
                                  'md:col-span-3 p-4 rounded-2xl border text-left transition-all duration-200 active:scale-[0.98] cursor-pointer space-y-1',
                                  isStuck
                                    ? 'bg-[#FFF1EB] border-[#EA6A3B]'
                                    : isCurrent
                                    ? 'bg-[#FDF2F1] border-[#7C3AED]'
                                    : isDone
                                    ? 'bg-[#F5EFFE] border-[#DFD0FA]'
                                    : 'bg-[#FAFAFA] border-[#ECE6E5]'
                                )}
                              >
                                <div className="text-xs font-medium text-[#6B7280]">{stage.step}</div>
                                <div className="font-landing-display text-sm font-semibold text-[#111113]">
                                  {stage.label}
                                </div>
                                <div
                                  className={cn(
                                    'text-xs font-semibold inline-flex items-center gap-1',
                                    isStuck
                                      ? 'text-[#EA6A3B]'
                                      : isDone || (idx === 1 && alertSent)
                                      ? 'text-[#7C3AED]'
                                      : 'text-[#6B7280]'
                                  )}
                                >
                                  {isStuck && <AlertTriangle className="w-3.5 h-3.5" />}
                                  <span>
                                    {isDone
                                      ? stage.doneLabel
                                      : isCurrent
                                      ? stage.activeLabel
                                      : stage.nextLabel}
                                  </span>
                                </div>
                              </button>
                              {idx < PIPELINE_STAGES.length - 1 && (
                                <div className="hidden md:flex md:col-span-1 justify-center text-[#6B7280]" aria-hidden="true">
                                  <ChevronRight className="w-4 h-4" />
                                </div>
                              )}
                            </React.Fragment>
                          );
                        })}
                      </div>

                      {/* Full-width Slack Unblock Action */}
                      <div className="p-2 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1]">
                        <button
                          type="button"
                          onClick={handleSendSlackAlert}
                          className="nx-landing-btn-gradient w-full sm:w-auto sm:min-w-[280px] mx-auto h-11 px-6 rounded-xl text-sm font-semibold text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
                        >
                          <Zap className="w-4 h-4" />
                          <span>
                            {alertSent ? 'Unblock Alert Sent to Slack ✓' : 'Send Unblock Alert to Slack'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Weekly Average Time Breakdown */}
                    <div className="p-5 rounded-2xl border border-[#EDE3E1] bg-[#FDF6F5] space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#EDE3E1]">
                        <span className="font-landing-display text-sm font-semibold text-[#111113]">
                          Where Time Is Actually Spent on Your Team (Weekly Average)
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF1EB] border border-[#FAD6C6] text-xs font-semibold text-[#EA6A3B]">
                          <AlertTriangle className="w-3 h-3" />
                          <span>Main delay!</span>
                        </span>
                      </div>

                      <div className="space-y-3.5">
                        {TIME_BREAKDOWN_ROWS.map((row) => (
                          <div key={row.label} className="space-y-1.5 text-xs">
                            <div className="flex items-center justify-between gap-3">
                              <span className="font-medium text-[#111113]">{row.label}</span>
                              <span className="font-semibold text-[#111113] tabular-nums whitespace-nowrap">
                                {row.hours}
                              </span>
                            </div>
                            <div className="h-2 rounded-full bg-white overflow-hidden border border-[#EDE3E1]">
                              <div
                                className="h-full rounded-full transition-all duration-500"
                                style={{
                                  width: `${alertSent && row.label === 'Waiting on Code Review' ? 32 : row.pct}%`,
                                  backgroundColor: row.color,
                                }}
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {activeTab === 'unblock-delays' && (
                  <div className="grid lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-6 space-y-3">
                      <h3 className="font-landing-display text-lg font-semibold text-[#111113]">
                        Instant Delay Alerts Where Teams Already Talk
                      </h3>
                      <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
                        Instead of chasing engineers for status updates, NexusIQ automatically nudges the right Slack channel the moment a pull request or review crosses your team’s waiting threshold.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleLaunchApp('/pull-requests')}
                        className="nx-landing-btn-gradient h-10 px-5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>Open Pull Request View</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="lg:col-span-6 space-y-3">
                      {[
                        { title: 'PR #421 · Customer Payment Checkout v3', status: 'Waiting 24h · Alert Ready', tag: 'Senior Review' },
                        { title: 'PR #418 · Retry Queue Guard', status: 'Picked up in 11m via Slack', tag: 'Unblocked' },
                        { title: 'PR #409 · Billing Webhook Timeout Fix', status: 'Passed CI & Ready to Ship', tag: 'On Track' },
                      ].map((item) => (
                        <div key={item.title} className="p-4 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1] flex flex-wrap items-center justify-between gap-3">
                          <div className="space-y-0.5 min-w-0">
                            <div className="text-xs font-semibold text-[#111113] truncate">{item.title}</div>
                            <div className="text-xs text-[#52525B]">{item.status}</div>
                          </div>
                          <span className="px-2.5 py-1 rounded-full bg-white border border-[#DFD0FA] text-xs font-semibold text-[#7C3AED] whitespace-nowrap">
                            {item.tag}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeTab === 'predict-launches' && (
                  <div className="grid lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-6 space-y-3">
                      <h3 className="font-landing-display text-lg font-semibold text-[#111113]">
                        Realistic Shipping Dates Without Guesswork
                      </h3>
                      <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
                        NexusIQ learns from historical review speed, test reliability, and sprint throughput to forecast exact launch windows with 90%+ confidence—before deadlines slip.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleLaunchApp('/delivery')}
                        className="nx-landing-btn-gradient h-10 px-5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>Explore Delivery Forecasts</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className="p-4 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1] space-y-1">
                        <span className="text-xs text-[#52525B] block">Release Confidence</span>
                        <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">92%</div>
                        <span className="text-xs font-semibold text-[#7C3AED]">On Track</span>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1] space-y-1">
                        <span className="text-xs text-[#52525B] block">Median Delay</span>
                        <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">1.8d</div>
                        <span className="text-xs font-semibold text-[#EA6A3B]">-24% this week</span>
                      </div>
                      <div className="p-4 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1] space-y-1">
                        <span className="text-xs text-[#52525B] block">Forecast Accuracy</span>
                        <div className="font-landing-display text-2xl font-semibold text-[#111113] tabular-nums">90%+</div>
                        <span className="text-xs font-semibold text-[#111113]">Historical avg</span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'protect-health' && (
                  <div className="grid lg:grid-cols-12 gap-6 items-center">
                    <div className="lg:col-span-6 space-y-3">
                      <h3 className="font-landing-display text-lg font-semibold text-[#111113]">
                        Team-Level Insights, Zero Individual Spying
                      </h3>
                      <p className="text-xs sm:text-sm text-[#52525B] leading-relaxed">
                        Build trust across every squad. NexusIQ highlights overloaded review queues, flaky test suites, and process wait times—never individual keystrokes or developer scores.
                      </p>
                      <button
                        type="button"
                        onClick={() => handleLaunchApp('/teams')}
                        className="nx-landing-btn-gradient h-10 px-5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-2 cursor-pointer"
                      >
                        <span>View Team Health</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="lg:col-span-6 grid sm:grid-cols-2 gap-3">
                      {[
                        { label: 'Individual Tracking', value: 'Disabled', desc: 'Zero keystroke or commit scoring' },
                        { label: 'Review Load Balance', value: 'Healthy', desc: 'Shared across senior maintainers' },
                        { label: 'Average Time Saved', value: '12+ hrs', desc: 'Per team, every week' },
                        { label: 'Setup Effort', value: '5 min', desc: 'No laptop agent required' },
                      ].map((item) => (
                        <div key={item.label} className="p-4 rounded-2xl bg-[#FDF6F5] border border-[#EDE3E1] space-y-1">
                          <div className="flex items-center gap-1.5 text-xs text-[#6B7280]">
                            <ShieldCheck className="w-3.5 h-3.5 text-[#7C3AED]" />
                            <span>{item.label}</span>
                          </div>
                          <div className="font-landing-display text-lg font-semibold text-[#111113]">{item.value}</div>
                          <div className="text-xs text-[#52525B]">{item.desc}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Bottom Live Signal Bar */}
                <div className="pt-4 border-t border-[#EFE7E5] flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2 h-2 rounded-full bg-[#EA6A3B] shrink-0" />
                    <span className="font-semibold text-[#EA6A3B] shrink-0">Live Signal:</span>
                    <span className="font-medium text-[#52525B] truncate">
                      {currentSignal.source} · {currentSignal.detail}
                    </span>
                  </div>
                  <span className="font-semibold text-[#111113] tabular-nums shrink-0">
                    {currentSignal.status}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Problem & Solution Section (3 Cards matching source image layout) */}
        <section
          id="problem-solution"
          className="rounded-[22px] sm:rounded-[28px] nx-landing-hero-canvas shadow-[0_20px_60px_rgba(17,17,19,0.16)] border border-white/60 overflow-hidden px-4 sm:px-10 lg:px-14 py-10 sm:py-12 lg:py-16 space-y-10 scroll-mt-6"
        >
          <RevealBlock className="text-center max-w-2xl mx-auto space-y-2">
            <h2 className="font-landing-display text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#111113] text-balance">
              The 3 biggest reasons software ships late—and how NexusIQ fixes them
            </h2>
          </RevealBlock>

          <div id="why-teams-love-us" className="grid grid-cols-1 md:grid-cols-2 gap-5 lg:gap-6 scroll-mt-6">
            {PROBLEM_SOLUTION_CARDS.map((card, idx) => {
              const Icon = card.icon;
              const isThird = idx === 2;
              return (
                <RevealBlock
                  key={card.id}
                  delayMs={idx * 80}
                  className={cn(isThird && 'md:col-span-2 md:max-w-[560px] md:mx-auto w-full')}
                >
                  <div className="h-full rounded-2xl border border-[#ECE2E0] hover:border-[#7C3AED]/50 bg-white p-6 sm:p-7 shadow-[0_14px_34px_rgba(17,17,19,0.06)] transition-all duration-200 space-y-4">
                    <div className="flex items-start gap-4">
                      <span
                        className={cn(
                          'w-11 h-11 rounded-xl border flex items-center justify-center shrink-0',
                          card.accentClass
                        )}
                      >
                        <Icon className="w-5 h-5 stroke-[2.15]" />
                      </span>
                      <div className="space-y-0.5 min-w-0">
                        <div className="text-xs font-semibold uppercase tracking-[0.08em] text-[#EA6A3B]">
                          {card.number}
                        </div>
                        <h3 className="font-landing-display text-lg font-semibold text-[#111113]">
                          {card.title}
                        </h3>
                        <p className="text-xs font-medium text-[#6B7280]">{card.subtitle}</p>
                      </div>
                    </div>

                    <p className="text-[13px] text-[#52525B] leading-relaxed">
                      {card.problem}
                    </p>

                    <div className="pt-3 border-t border-[#F1E8E6] space-y-1.5">
                      <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] nx-landing-gradient-text">
                        <ArrowRight className="w-3.5 h-3.5 text-[#7C3AED]" />
                        <span>SOLUTION</span>
                      </div>
                      <h4 className="font-landing-display text-[15px] font-semibold text-[#111113]">
                        {card.solutionTitle}
                      </h4>
                      <p className="text-[13px] text-[#52525B] leading-relaxed">
                        {card.solution}
                      </p>
                    </div>
                  </div>
                </RevealBlock>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA Banner + Footer */}
        <div className="rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_20px_60px_rgba(17,17,19,0.16)] border border-white/60 overflow-hidden">
          <section className="nx-landing-hero-canvas px-4 sm:px-10 lg:px-14 py-12 sm:py-14 border-b border-[#EFE7E5] text-center space-y-5">
            <h2 className="font-landing-display text-2xl sm:text-4xl font-semibold tracking-[-0.03em] text-[#111113] text-balance max-w-3xl mx-auto">
              Get predictability without micromanaging your engineers.
            </h2>
            <p className="text-sm sm:text-[15px] text-[#52525B] max-w-xl mx-auto leading-relaxed">
              Connect GitHub and Jira in 5 minutes. No software to install on developer laptops. Start seeing where your team is stuck today.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => handleLaunchApp('/dashboard')}
                className="nx-landing-btn-gradient w-full sm:w-auto h-12 px-6 rounded-2xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Try the Free Live Demo</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <Link
                to="/signup"
                className="w-full sm:w-auto h-12 px-6 rounded-2xl border border-[#DDD0CE] bg-white/80 hover:bg-white text-sm font-medium text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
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
                  Software Engineering Intelligence Platform. Making software delivery predictable, painless, and transparent.
                </p>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-[#111113]">Product</div>
                <ul className="space-y-1.5 text-[#52525B]">
                  <li><a href="#product" className="hover:text-[#111113]">Overview</a></li>
                  <li><a href="#live-demo" className="hover:text-[#111113]">Live Sandbox</a></li>
                  <li><a href="#integrations" className="hover:text-[#111113]">Integrations</a></li>
                </ul>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-[#111113]">Solutions</div>
                <ul className="space-y-1.5 text-[#52525B]">
                  <li><a href="#problem-solution" className="hover:text-[#111113]">For Engineering Leaders</a></li>
                  <li><a href="#how-it-works" className="hover:text-[#111113]">For Team Leads</a></li>
                  <li><a href="#why-teams-love-us" className="hover:text-[#111113]">For Developers</a></li>
                </ul>
              </div>
              <div className="space-y-2 text-xs">
                <div className="font-semibold text-[#111113]">Company</div>
                <ul className="space-y-1.5 text-[#52525B]">
                  <li><Link to="/login" className="hover:text-[#111113]">Privacy Pledge</Link></li>
                  <li><Link to="/login" className="hover:text-[#111113]">Security</Link></li>
                  <li><Link to="/signup" className="hover:text-[#111113]">Contact</Link></li>
                </ul>
              </div>
            </div>

            <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6B7280]">
              <span>© 2026 NexusIQ</span>
              <span className="font-semibold text-[#111113]">
                Developer-First Intelligence · Zero Individual Surveillance
              </span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

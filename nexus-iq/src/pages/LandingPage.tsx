import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  FileBarChart2,
  Menu,
  ShieldCheck,
  Sparkles,
  X,
  Zap,
} from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { cn } from '@/src/lib/utils';

type PreviewTabId = 'bottlenecks' | 'dora' | 'insights';

const PREVIEW_TABS: Array<{ id: PreviewTabId; label: string }> = [
  { id: 'bottlenecks', label: 'Bottlenecks' },
  { id: 'dora', label: 'DORA Metrics' },
  { id: 'insights', label: 'AI Insights' },
];

const IMPACT_STATS = [
  { value: '32%', label: 'Faster feature delivery', detail: 'by clearing review queues early' },
  { value: '12+ hrs', label: 'Saved per team weekly', detail: 'less manual status chasing' },
  { value: '90%+', label: 'Forecast accuracy', detail: 'backed by real sprint history' },
  { value: '0', label: 'Individual surveillance', detail: 'team workflows only, zero spying' },
];

const VALUE_PILLARS = [
  {
    index: '01',
    title: 'Spot Delays Before Deadlines Slip',
    problem: 'Code sits waiting days for review or broken CI runs while managers only hear about it late.',
    outcome: 'Instant alerts flag stuck PRs, failing Jenkins builds, and slow handoffs the moment they stall.',
    icon: AlertTriangle,
    accentClass: 'bg-[#FFF1EB] border-[#FAD6C6] text-[#EA6A3B]',
  },
  {
    index: '02',
    title: 'Predict Launches With Real Data',
    problem: 'Spreadsheets and guesswork lead to missed release dates and stressed engineering teams.',
    outcome: 'Combines GitHub, Jira, and SonarQube signals into honest delivery forecasts and DORA trends.',
    icon: BarChart3,
    accentClass: 'bg-[#F5EFFE] border-[#DFD0FA] text-[#7C3AED]',
  },
  {
    index: '03',
    title: 'Built for Trust & Executive Clarity',
    problem: 'Surveillance tools erode morale, while raw engineering dashboards confuse stakeholders.',
    outcome: 'Measures systems—never individual keystrokes—and exports visual PDF reports in one click.',
    icon: ShieldCheck,
    accentClass: 'bg-[#FDF0F6] border-[#F6CFE2] text-[#C65595]',
  },
];

const INCLUDED_CAPABILITIES = [
  'GitHub repo import & PR aging',
  'Jira sprint health & blockers',
  'SonarQube quality gates & debt',
  'Jenkins pipeline stability',
  'Visual PDF executive reports',
  'No laptop agents required',
];

function MonochromeStackLogo({
  name,
}: {
  name: 'GitHub' | 'Jira' | 'Linear' | 'Slack' | 'Jenkins' | 'SonarQube';
}) {
  return (
    <div className="flex items-center justify-center gap-2 px-2 py-1 text-[#111113] opacity-85 hover:opacity-100 transition-opacity">
      {name === 'GitHub' && (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
          />
        </svg>
      )}
      {name === 'Jira' && (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84h-9.63ZM6.77 6.8a4.362 4.362 0 0 0 4.34 4.34h1.8v1.72a4.362 4.362 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77ZM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.72c.01 2.39 1.95 4.33 4.35 4.33v-9.56a.84.84 0 0 0-.84-.84H2Z" />
        </svg>
      )}
      {name === 'Linear' && (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M3.17 13.38a9.97 9.97 0 0 0 7.45 7.45l-7.45-7.45Zm-1.08-3.04a10.03 10.03 0 0 0 .25 2.02l9.3 9.3c.66.15 1.34.24 2.02.25L2.09 10.34Zm1.55-3.44 13.46 13.46c.5-.26.98-.57 1.43-.91L4.55 5.47c-.34.45-.65.93-.91 1.43ZM7.01 3.74l13.25 13.25A9.97 9.97 0 0 0 7.01 3.74Z" />
        </svg>
      )}
      {name === 'Jenkins' && (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="6" cy="6" r="2.5" />
          <circle cx="18" cy="12" r="2.5" />
          <circle cx="6" cy="18" r="2.5" />
          <path d="M8.5 6h3.5a2 2 0 0 1 2 2v4h1.5" />
          <path d="M8.5 18h3.5a2 2 0 0 0 2-2v-4" />
        </svg>
      )}
      {name === 'SonarQube' && (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
          <path d="M4 18c0-6.627 5.373-12 12-12" />
          <path d="M8 18c0-4.418 3.582-8 8-8" />
          <path d="M12 18c0-2.21 1.79-4 4-4" />
          <circle cx="16.5" cy="17.5" r="1.7" fill="currentColor" stroke="none" />
        </svg>
      )}
      {name === 'Slack' && (
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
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
      <span className="font-landing-display text-sm font-semibold tracking-tight whitespace-nowrap">
        {name}
      </span>
    </div>
  );
}

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState<PreviewTabId>('bottlenecks');
  const [nudged, setNudged] = useState(false);

  return (
    <div className="nx-landing-shell min-h-screen p-2.5 sm:p-5 lg:p-6">
      <div className="max-w-[1320px] mx-auto space-y-5 lg:space-y-6">
        {/* Sheet 1: Compact Header + Split Hero + Interactive Product Preview + Integrations Strip */}
        <div className="rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_24px_70px_rgba(17,17,19,0.2)] overflow-hidden border border-white/60">
          <div className="nx-landing-hero-canvas">
            {/* Top Bar */}
            <header className="px-5 sm:px-9 lg:px-12 h-18 flex items-center justify-between gap-6">
              <Link to="/" className="whitespace-nowrap shrink-0">
                <NexusLogo forceLight />
              </Link>

              <nav
                aria-label="Primary site navigation"
                className="hidden md:flex items-center gap-7 text-sm font-medium text-[#18181B]"
              >
                <a href="#features" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Features
                </a>
                <a href="#why-nexusiq" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Why NexusIQ
                </a>
                <a href="#integrations" className="hover:text-[#7C3AED] transition-colors whitespace-nowrap shrink-0">
                  Integrations
                </a>
              </nav>

              <div className="hidden md:flex items-center gap-2.5 shrink-0">
                <Link
                  to="/login"
                  className="h-9.5 px-4 rounded-xl border border-[#DFD2D0] bg-white/80 hover:bg-white text-[13px] font-semibold text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  className="nx-landing-btn-gradient h-9.5 px-4 rounded-xl text-[13px] font-semibold text-white inline-flex items-center gap-1.5 transition-all active:scale-[0.98] whitespace-nowrap shrink-0"
                >
                  <span>Sign Up</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              <div className="md:hidden flex items-center shrink-0">
                <button
                  type="button"
                  aria-label="Toggle menu"
                  onClick={() => setMobileMenuOpen((v) => !v)}
                  className="p-2 rounded-xl border border-[#DFD2D0] bg-white/80 text-[#111113] active:scale-[0.98] cursor-pointer"
                >
                  {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                </button>
              </div>
            </header>

            {mobileMenuOpen && (
              <div className="md:hidden border-t border-[#EBDEDD] bg-white/95 px-5 py-4 space-y-3">
                <div className="flex flex-col gap-2 text-sm font-medium text-[#18181B]">
                  <a href="#features" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Features</a>
                  <a href="#why-nexusiq" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Why NexusIQ</a>
                  <a href="#integrations" onClick={() => setMobileMenuOpen(false)} className="py-1.5">Integrations</a>
                </div>
                <div className="flex items-center gap-2 pt-2 border-t border-[#EBDEDD]">
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 h-10 px-3 rounded-xl border border-[#DFD2D0] bg-white text-[13px] font-semibold text-[#111113] inline-flex items-center justify-center whitespace-nowrap"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="flex-1 nx-landing-btn-gradient h-10 px-3 rounded-xl text-[13px] font-semibold text-white inline-flex items-center justify-center gap-1.5 whitespace-nowrap"
                  >
                    <span>Sign Up</span>
                    <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                  </Link>
                </div>
              </div>
            )}

            {/* Split Hero Section */}
            <section
              id="features"
              className="px-5 sm:px-9 lg:px-12 pt-5 pb-9 lg:pt-8 lg:pb-11 grid lg:grid-cols-12 gap-8 lg:gap-10 items-center"
            >
              {/* Left Copy & CTAs */}
              <div className="lg:col-span-6 space-y-5 text-center lg:text-left">
                <p className="font-landing-display text-xs font-semibold tracking-[0.08em] uppercase nx-landing-gradient-text">
                  Software Engineering Intelligence
                </p>

                <h1 className="font-landing-display text-[32px] sm:text-[44px] lg:text-[50px] leading-[1.06] font-semibold tracking-[-0.03em] text-balance">
                  <span className="nx-landing-gradient-text">Ship software on time</span>{' '}
                  <span className="text-[#111113]">without micromanaging your team.</span>
                </h1>

                <p className="text-[15px] text-[#52525B] leading-relaxed max-w-xl mx-auto lg:mx-0">
                  NexusIQ unites GitHub, Jira, SonarQube, and Jenkins in one clear workspace. Spot
                  stuck code reviews, predict real release dates, and share executive PDF reports—with
                  zero developer tracking.
                </p>

                <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3 pt-1">
                  <Link
                    to="/login"
                    className="w-full sm:w-auto h-11 px-7 rounded-xl border border-[#DDD0CE] bg-white/90 hover:bg-white text-sm font-semibold text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    className="nx-landing-btn-gradient w-full sm:w-auto h-11 px-7 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
                  >
                    <span>Sign Up</span>
                    <ArrowRight className="w-4 h-4 shrink-0" />
                  </Link>
                </div>

                <p className="text-xs font-medium text-[#52525B] tabular-nums">
                  12+ hrs saved weekly · 32% faster delivery · 5-min setup
                </p>
              </div>

              {/* Right Interactive Product Showcase Card */}
              <div className="lg:col-span-6">
                <div className="rounded-2xl bg-white border border-[#ECE2E0] shadow-[0_20px_50px_-14px_rgba(17,17,19,0.16)] overflow-hidden">
                  {/* Card Header + 3 Interactive View Tabs */}
                  <div className="px-4 sm:px-5 py-3.5 border-b border-[#EFE7E5] bg-[#FDF6F5] flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <NexusLogo size="sm" collapsed forceLight />
                      <div className="min-w-0">
                        <div className="font-landing-display text-[13px] font-semibold text-[#111113] truncate">
                          NexusIQ Overview
                        </div>
                        <div className="text-[11px] text-[#6B7280] truncate">
                          Live product preview
                        </div>
                      </div>
                    </div>

                    <div
                      role="tablist"
                      aria-label="Product preview views"
                      className="inline-flex items-center gap-1 p-1 rounded-xl bg-white border border-[#E9DFDD] max-w-full overflow-x-auto"
                    >
                      {PREVIEW_TABS.map((tab) => {
                        const active = previewTab === tab.id;
                        return (
                          <button
                            key={tab.id}
                            role="tab"
                            aria-selected={active}
                            type="button"
                            onClick={() => setPreviewTab(tab.id)}
                            className={cn(
                              'px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer',
                              active
                                ? 'nx-landing-btn-gradient text-white'
                                : 'text-[#52525B] hover:text-[#111113]'
                            )}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Card Body */}
                  <div className="p-4 sm:p-5 space-y-4">
                    {previewTab === 'bottlenecks' && (
                      <>
                        <div className="flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b border-[#F1E8E6]">
                          <div className="min-w-0">
                            <div className="font-landing-display text-sm font-semibold text-[#111113] truncate">
                              Customer Payment Checkout v3
                            </div>
                            <div className="text-xs text-[#6B7280]">
                              Release target: Friday · Confidence{' '}
                              <span className="font-semibold text-[#7C3AED] tabular-nums">92%</span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => setNudged((v) => !v)}
                            className={cn(
                              'h-8 px-3 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-all cursor-pointer',
                              nudged
                                ? 'bg-[#F5EFFE] text-[#7C3AED] border border-[#DFD0FA]'
                                : 'nx-landing-btn-gradient text-white'
                            )}
                          >
                            <Zap className="w-3.5 h-3.5" />
                            <span>{nudged ? 'Unblocked' : 'Nudge Slack'}</span>
                          </button>
                        </div>

                        <div className="space-y-3">
                          {[
                            {
                              label: 'Waiting on Code Review',
                              value: nudged ? '11 min' : '18.6 hrs',
                              pct: nudged ? 18 : 86,
                              color: nudged ? '#7C3AED' : '#EA6A3B',
                              note: nudged ? 'Picked up by senior team' : 'Main bottleneck',
                            },
                            {
                              label: 'Writing New Code',
                              value: '14.2 hrs',
                              pct: 62,
                              color: '#C65595',
                              note: 'On schedule',
                            },
                            {
                              label: 'Tests & Jenkins Deploy',
                              value: '2.4 hrs',
                              pct: 18,
                              color: '#7C3AED',
                              note: 'Passing',
                            },
                          ].map((row) => (
                            <div key={row.label} className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="font-medium text-[#111113]">
                                  {row.label}
                                  <span className="text-[#6B7280] font-normal"> · {row.note}</span>
                                </span>
                                <span className="font-semibold text-[#111113] tabular-nums whitespace-nowrap">
                                  {row.value}
                                </span>
                              </div>
                              <div className="h-2 rounded-full bg-[#FDF6F5] overflow-hidden border border-[#EFE7E5]">
                                <div
                                  className="h-full rounded-full transition-all duration-300"
                                  style={{ width: `${row.pct}%`, backgroundColor: row.color }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    )}

                    {previewTab === 'dora' && (
                      <div className="space-y-3.5">
                        <div className="grid grid-cols-2 gap-3">
                          {[
                            { label: 'Deploy Frequency', value: '34/wk', delta: '+9.7% vs last month', tone: 'text-[#7C3AED]' },
                            { label: 'Average Lead Time', value: '21.4 hrs', delta: '-15.7% faster', tone: 'text-[#7C3AED]' },
                            { label: 'PR Cycle Time', value: '16.8 hrs', delta: 'Review queue alert', tone: 'text-[#EA6A3B]' },
                            { label: 'Change Failure Rate', value: '4.2%', delta: '-1.2 pts improved', tone: 'text-[#7C3AED]' },
                          ].map((kpi) => (
                            <div
                              key={kpi.label}
                              className="p-3 rounded-xl bg-[#FDF6F5] border border-[#EDE3E1] space-y-0.5"
                            >
                              <div className="text-[11px] font-medium text-[#6B7280]">{kpi.label}</div>
                              <div className="font-landing-display text-xl font-semibold text-[#111113] tabular-nums">
                                {kpi.value}
                              </div>
                              <div className={cn('text-[11px] font-semibold tabular-nums', kpi.tone)}>
                                {kpi.delta}
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="text-xs text-[#52525B] flex items-center justify-between pt-2 border-t border-[#F1E8E6]">
                          <span>Automatically correlated from GitHub &amp; Jenkins</span>
                          <span className="font-semibold text-[#111113] tabular-nums">86/100 Health</span>
                        </div>
                      </div>
                    )}

                    {previewTab === 'insights' && (
                      <div className="space-y-2.5">
                        {[
                          {
                            icon: AlertTriangle,
                            color: 'text-[#EA6A3B]',
                            title: 'Review backlog in core-payments-api',
                            detail: '4 pull requests waited over 18h. Rebalancing reviewers saves ~6h this sprint.',
                          },
                          {
                            icon: Sparkles,
                            color: 'text-[#7C3AED]',
                            title: 'Jenkins pipeline retry trend detected',
                            detail: 'telemetry-ingestion-ci failed 3 times on integration tests—fix queued.',
                          },
                          {
                            icon: FileBarChart2,
                            color: 'text-[#C65595]',
                            title: 'Board-ready PDF reports in one click',
                            detail: 'Export KPI cards, workflow diagrams, charts, and plain-English analysis.',
                          },
                        ].map((item) => {
                          const Icon = item.icon;
                          return (
                            <div
                              key={item.title}
                              className="p-3 rounded-xl bg-[#FDF6F5] border border-[#EDE3E1] flex items-start gap-3"
                            >
                              <Icon className={cn('w-4 h-4 shrink-0 mt-0.5', item.color)} />
                              <div className="space-y-0.5 min-w-0">
                                <div className="text-xs font-semibold text-[#111113]">{item.title}</div>
                                <div className="text-xs text-[#52525B] leading-relaxed">{item.detail}</div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* Compact Tool Integration Strip */}
          <div
            id="integrations"
            className="bg-white border-t border-[#F1E8E6] px-5 sm:px-9 lg:px-12 py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 scroll-mt-6"
          >
            <p className="text-xs font-medium text-[#52525B] text-center lg:text-left shrink-0">
              Connects in 5 minutes with:
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2 sm:gap-5 items-center flex-1 lg:max-w-3xl">
              {(['GitHub', 'Jira', 'Linear', 'Slack', 'Jenkins', 'SonarQube'] as const).map((tool) => (
                <MonochromeStackLogo key={tool} name={tool} />
              ))}
            </div>
          </div>
        </div>

        {/* Sheet 2: Proof Stats + 3-Column Value Pitch + CTA Banner + Quiet Footer */}
        <div
          id="why-nexusiq"
          className="rounded-[22px] sm:rounded-[28px] bg-white shadow-[0_20px_60px_rgba(17,17,19,0.16)] border border-white/60 overflow-hidden scroll-mt-6"
        >
          {/* Compact 4-Stat Proof Row */}
          <section className="px-5 sm:px-9 lg:px-12 py-7 border-b border-[#EFE7E5] grid grid-cols-2 lg:grid-cols-4 gap-5">
            {IMPACT_STATS.map((stat) => (
              <div key={stat.label} className="space-y-0.5 text-center lg:text-left">
                <div className="font-landing-display text-2xl sm:text-3xl font-semibold tracking-tight nx-landing-gradient-text tabular-nums">
                  {stat.value}
                </div>
                <div className="text-xs sm:text-[13px] font-semibold text-[#111113]">
                  {stat.label}
                </div>
                <div className="text-xs text-[#6B7280]">{stat.detail}</div>
              </div>
            ))}
          </section>

          {/* 3 Equal Value Pillar Cards */}
          <section className="px-5 sm:px-9 lg:px-12 py-8 sm:py-10 space-y-6">
            <div className="max-w-2xl mx-auto text-center space-y-1.5">
              <h2 className="font-landing-display text-2xl sm:text-3xl font-semibold tracking-[-0.03em] text-[#111113] text-balance">
                Why engineering teams switch to NexusIQ
              </h2>
              <p className="text-sm text-[#52525B]">
                Turn scattered tool data into predictable launches and calmer sprints.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {VALUE_PILLARS.map((card) => {
                const Icon = card.icon;
                return (
                  <div
                    key={card.index}
                    className="rounded-2xl border border-[#ECE2E0] hover:border-[#7C3AED]/45 bg-[#FFFCFC] p-5 sm:p-6 transition-colors flex flex-col gap-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          'w-9 h-9 rounded-xl border flex items-center justify-center shrink-0',
                          card.accentClass
                        )}
                      >
                        <Icon className="w-4 h-4 stroke-[2.15]" />
                      </span>
                      <span className="font-landing-display text-xs font-semibold text-[#6B7280] tabular-nums">
                        {card.index}.
                      </span>
                    </div>

                    <h3 className="font-landing-display text-base font-semibold text-[#111113] leading-snug">
                      {card.title}
                    </h3>

                    <p className="text-[13px] text-[#6B7280] leading-relaxed">
                      {card.problem}
                    </p>

                    <div className="pt-3 mt-auto border-t border-[#F1E8E6] text-[13px] font-medium text-[#111113] leading-relaxed">
                      {card.outcome}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Compact Capabilities Checklist */}
            <div className="pt-2 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs font-medium text-[#52525B]">
              {INCLUDED_CAPABILITIES.map((cap) => (
                <span key={cap} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#7C3AED] shrink-0" />
                  <span>{cap}</span>
                </span>
              ))}
            </div>
          </section>

          {/* Compact Final CTA Band */}
          <section className="nx-landing-hero-canvas px-5 sm:px-9 lg:px-12 py-8 sm:py-9 border-t border-b border-[#EFE7E5] flex flex-col md:flex-row items-center justify-between gap-5 text-center md:text-left">
            <div className="space-y-1 max-w-xl">
              <h2 className="font-landing-display text-xl sm:text-2xl font-semibold tracking-[-0.02em] text-[#111113] text-balance">
                Ready to see where your software gets stuck?
              </h2>
              <p className="text-sm text-[#52525B]">
                Connect GitHub, Jira, Jenkins, and SonarQube in 5 minutes—zero laptop agents.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 shrink-0 w-full md:w-auto">
              <Link
                to="/login"
                className="flex-1 md:flex-none h-11 px-6 rounded-xl border border-[#DDD0CE] bg-white/90 hover:bg-white text-sm font-semibold text-[#111113] inline-flex items-center justify-center transition-all active:scale-[0.98] whitespace-nowrap"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="nx-landing-btn-gradient flex-1 md:flex-none h-11 px-6 rounded-xl text-sm font-semibold text-white inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] whitespace-nowrap"
              >
                <span>Sign Up</span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
            </div>
          </section>

          {/* Quiet Footer */}
          <footer className="bg-white px-5 sm:px-9 lg:px-12 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#6B7280]">
            <div className="flex items-center gap-4">
              <NexusLogo size="sm" forceLight />
              <span className="hidden sm:inline text-[#D4C7C5]">|</span>
              <span>© 2026 NexusIQ</span>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-5 font-medium text-[#52525B]">
              <a href="#features" className="hover:text-[#111113]">Features</a>
              <a href="#why-nexusiq" className="hover:text-[#111113]">Why NexusIQ</a>
              <a href="#integrations" className="hover:text-[#111113]">Integrations</a>
              <span className="font-semibold text-[#111113]">Zero Individual Surveillance</span>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

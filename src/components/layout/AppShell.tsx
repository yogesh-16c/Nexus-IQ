import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Topbar } from './Topbar';
import { Dialog } from '@/src/components/ui/Dialog';
import { Button } from '@/src/components/ui/Button';
import { useAuth } from '@/src/context/AuthContext';
import { cn } from '@/src/lib/utils';

export function AppShell({ children }: { children: React.ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const { preferences } = useAuth();

  return (
    <div className="min-h-screen flex bg-[var(--bg-canvas)] dark:bg-[#070A12] text-[var(--text-primary)] dark:text-[#F1F5F9]">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <div className="flex-1 flex flex-col min-w-0 nx-canvas-grid">
        <Topbar
          onOpenMobileMenu={() => setMobileOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
        />

        <main
          className={cn(
            'flex-1 w-full max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8',
            preferences.compactDensity ? 'py-4' : 'py-6'
          )}
        >
          {children}
        </main>
      </div>

      <Dialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="NexusIQ Help & Documentation"
        description="Guide to navigating the connected engineering intelligence demonstration."
        footer={
          <Button size="sm" onClick={() => setHelpOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-4 text-[13px] text-[#697386] dark:text-[#A6B0C2] leading-relaxed">
          <div>
            <h3 className="font-semibold text-[#252A34] dark:text-[#F1F4F9] mb-1">
              Connected Engineering Correlation
            </h3>
            <p>
              NexusIQ correlates repository activity (GitHub), sprint execution (Jira), code quality
              gates (SonarQube), and pipeline telemetry (Jenkins) into unified delivery and risk metrics.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#252A34] dark:text-[#F1F4F9] mb-1">
              Frontend Demonstration Scope
            </h3>
            <p>
              All workspaces, projects, risks, reports, Copilot conversations, and integration statuses
              run on deterministic local demonstration state persisted in your browser&apos;s LocalStorage.
              You can reset demo state anytime from Settings.
            </p>
          </div>
          <div>
            <h3 className="font-semibold text-[#252A34] dark:text-[#F1F4F9] mb-1">
              Keyboard Shortcuts
            </h3>
            <p>
              Press <kbd className="px-1.5 py-0.5 text-xs font-mono bg-[#F5F6F8] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] rounded">⌘K</kbd> or{' '}
              <kbd className="px-1.5 py-0.5 text-xs font-mono bg-[#F5F6F8] dark:bg-[#1C222D] border border-[#E5E8ED] dark:border-[#262E3D] rounded">Ctrl+K</kbd> anywhere to open Global Search.
            </p>
          </div>
        </div>
      </Dialog>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { Button } from '@/src/components/ui/Button';
import { BackButton } from '@/src/components/ui/BackButton';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';
import { useAuth } from '@/src/context/AuthContext';

export function NotFoundPage() {
  const { isAuthenticated } = useAuth();
  const homePath = isAuthenticated ? '/dashboard' : '/';

  return (
    <div className="nx-app-gradient-frame">
      <div className="nx-app-inner-sheet flex flex-col items-center justify-center p-4 pt-16 sm:p-6 bg-[var(--bg-canvas)] dark:bg-[#0B0B0E] border border-white/50 dark:border-white/10 nx-canvas-grid text-center space-y-5 relative">
        <div className="absolute top-4 right-4 sm:top-5 sm:right-5">
          <ThemeToggle showLabel />
        </div>
        <NexusLogo />
        <div className="space-y-1.5 max-w-md bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 rounded-2xl p-6 sm:p-8 shadow-[var(--shadow-card)]">
          <p className="text-xs font-mono font-semibold nx-landing-gradient-text">404 · Route Not Found</p>
          <h1 className="font-display text-2xl font-bold text-[var(--text-primary)] dark:text-[#F4F3F8]">
            This engineering view does not exist
          </h1>
          <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">
            The requested URL could not be matched to a NexusIQ module.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <BackButton fallbackTo={homePath} />
          <Link to={homePath}>
            <Button size="sm">
              <Home className="w-3.5 h-3.5" />
              <span>{isAuthenticated ? 'Return to Dashboard' : 'Return Home'}</span>
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

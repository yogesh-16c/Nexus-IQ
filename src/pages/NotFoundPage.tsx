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
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#F5F6F8] dark:bg-[#0E1117] text-center space-y-5 relative">
      <div className="absolute top-5 right-5">
        <ThemeToggle showLabel />
      </div>
      <NexusLogo />
      <div className="space-y-1.5 max-w-md">
        <p className="text-xs font-mono font-semibold text-[#E87524]">404 · Route Not Found</p>
        <h1 className="font-display text-2xl font-bold text-[#252A34] dark:text-[#F1F4F9]">
          This engineering view does not exist
        </h1>
        <p className="text-xs text-[#697386] dark:text-[#9299A5]">
          The requested URL could not be matched to a NexusIQ module.
        </p>
      </div>
      <div className="flex items-center gap-3">
        <BackButton fallbackTo={homePath} />
        <Link to={homePath}>
          <Button size="sm">
            <Home className="w-3.5 h-3.5" />
            <span>{isAuthenticated ? 'Return to Dashboard' : 'Return Home'}</span>
          </Button>
        </Link>
      </div>
    </div>
  );
}

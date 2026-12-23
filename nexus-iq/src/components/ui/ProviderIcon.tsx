import { IntegrationProvider } from '@/src/types/integration';
import { cn } from '@/src/lib/utils';

interface ProviderIconProps {
  provider: IntegrationProvider;
  className?: string;
}

export function ProviderIcon({ provider, className }: ProviderIconProps) {
  const baseClass = cn(
    'inline-flex items-center justify-center w-11 h-10 rounded-xl border shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_2px_4px_rgba(16,24,40,0.07)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_2px_6px_rgba(0,0,0,0.28)]',
    className
  );

  switch (provider) {
    case 'github':
      return (
        <span
          className={cn(
            baseClass,
            'bg-gradient-to-b from-[#2A3040] to-[#1D222E] dark:from-[#333E54] dark:to-[#242C3D] border-[#3B445B] dark:border-[#566585] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_2px_5px_rgba(16,24,40,0.14)]'
          )}
        >
          <svg className="w-[56%] h-[56%]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
            />
          </svg>
        </span>
      );
    case 'jira':
      return (
        <span
          className={cn(
            baseClass,
            'bg-gradient-to-b from-[#EDF4FF] to-[#DFECFF] dark:from-[#1C365E] dark:to-[#142746] border-[#ADCFFF] dark:border-[#3464A6] text-[#0052CC] dark:text-[#60A5FA]'
          )}
        >
          <svg className="w-[54%] h-[54%]" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M11.53 2c0 2.4 1.97 4.35 4.35 4.35h1.78v1.7c0 2.4 1.94 4.34 4.34 4.35V2.84a.84.84 0 0 0-.84-.84h-9.63ZM6.77 6.8a4.362 4.362 0 0 0 4.34 4.34h1.8v1.72a4.362 4.362 0 0 0 4.34 4.34V7.63a.84.84 0 0 0-.83-.83H6.77ZM2 11.6c0 2.4 1.95 4.34 4.35 4.35h1.78v1.72c.01 2.39 1.95 4.33 4.35 4.33v-9.56a.84.84 0 0 0-.84-.84H2Z" />
          </svg>
        </span>
      );
    case 'sonarqube':
      return (
        <span
          className={cn(
            baseClass,
            'bg-gradient-to-b from-[#E9FBF3] to-[#D9F5E9] dark:from-[#153C2E] dark:to-[#0E2B21] border-[#9AE1C4] dark:border-[#266E54] text-[#098257] dark:text-[#34D399]'
          )}
        >
          <svg className="w-[56%] h-[56%]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" aria-hidden="true">
            <path d="M4 18c0-6.627 5.373-12 12-12" />
            <path d="M8 18c0-4.418 3.582-8 8-8" />
            <path d="M12 18c0-2.21 1.79-4 4-4" />
            <circle cx="16.5" cy="17.5" r="1.7" fill="currentColor" stroke="none" />
          </svg>
        </span>
      );
    case 'jenkins':
      return (
        <span
          className={cn(
            baseClass,
            'bg-gradient-to-b from-[#FFF4EB] to-[#FFE7D4] dark:from-[#402515] dark:to-[#2E1A0E] border-[#F8C398] dark:border-[#7A4421] text-[#D4550C] dark:text-[#FB923C]'
          )}
        >
          <svg className="w-[56%] h-[56%]" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.15" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <circle cx="6" cy="6" r="2.5" />
            <circle cx="18" cy="12" r="2.5" />
            <circle cx="6" cy="18" r="2.5" />
            <path d="M8.5 6h3.5a2 2 0 0 1 2 2v4h1.5" />
            <path d="M8.5 18h3.5a2 2 0 0 0 2-2v-4" />
          </svg>
        </span>
      );
  }
}

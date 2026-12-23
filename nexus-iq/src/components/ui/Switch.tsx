import { cn } from '@/src/lib/utils';

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: string;
  description?: string;
  disabled?: boolean;
}

export function Switch({ checked, onChange, label, description, disabled = false }: SwitchProps) {
  return (
    <label className={cn('flex items-start justify-between gap-4 cursor-pointer', disabled && 'opacity-50 pointer-events-none')}>
      {(label || description) && (
        <div className="space-y-0.5">
          {label && <span className="block text-[13px] font-medium text-[var(--text-primary)] dark:text-[#F4F3F8]">{label}</span>}
          {description && <span className="block text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">{description}</span>}
        </div>
      )}
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cn(
          'relative inline-flex h-5 w-9 shrink-0 rounded-full border-2 border-transparent transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40 cursor-pointer',
          checked ? 'bg-gradient-to-r from-[#7C3AED] to-[#EE7444]' : 'bg-[#DDD0CE] dark:bg-[#2D2C3A]'
        )}
      >
        <span
          className={cn(
            'pointer-events-none inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform duration-150',
            checked ? 'translate-x-4' : 'translate-x-0'
          )}
        />
      </button>
    </label>
  );
}

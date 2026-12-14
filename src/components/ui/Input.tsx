import React from 'react';
import { Search, X } from 'lucide-react';
import { cn } from '@/src/lib/utils';

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
}

export function Input({ label, error, hint, id, className, ...props }: InputProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]">
          {label}
        </label>
      )}
      <input
        id={inputId}
        className={cn(
          'w-full h-9 px-3 text-[13px] rounded-lg border bg-[var(--bg-surface)] dark:bg-[#161B24] text-[var(--text-primary)] dark:text-[#F1F4F9] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:focus:ring-[#E87524]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#E87524]',
          error ? 'border-rose-500 dark:border-[#D9534F]' : 'border-[var(--border-subtle)] dark:border-[#262E3D]',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 dark:text-[#D9534F]">{error}</p>}
      {!error && hint && <p className="text-xs text-[var(--text-muted)] dark:text-[#9299A5]">{hint}</p>}
    </div>
  );
}

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
}

export function Textarea({ label, error, id, className, ...props }: TextareaProps) {
  const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={inputId} className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]">
          {label}
        </label>
      )}
      <textarea
        id={inputId}
        className={cn(
          'w-full px-3 py-2 text-[13px] rounded-lg border bg-[var(--bg-surface)] dark:bg-[#161B24] text-[var(--text-primary)] dark:text-[#F1F4F9] placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:focus:ring-[#E87524]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#E87524]',
          error ? 'border-rose-500 dark:border-[#D9534F]' : 'border-[var(--border-subtle)] dark:border-[#262E3D]',
          className
        )}
        {...props}
      />
      {error && <p className="text-xs text-rose-600 dark:text-[#D9534F]">{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Array<{ value: string; label: string }>;
  error?: string;
}

export function Select({ label, options, error, id, className, ...props }: SelectProps) {
  const selectId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
  return (
    <div className="space-y-1.5">
      {label && (
        <label htmlFor={selectId} className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]">
          {label}
        </label>
      )}
      <select
        id={selectId}
        className={cn(
          'h-9 px-3 text-[13px] rounded-lg border bg-[var(--bg-surface)] dark:bg-[#161B24] text-[var(--text-primary)] dark:text-[#F1F4F9] transition-colors focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:focus:ring-[#E87524]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#E87524]',
          error ? 'border-rose-500 dark:border-[#D9534F]' : 'border-[var(--border-subtle)] dark:border-[#262E3D]',
          className
        )}
        {...props}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
      {error && <p className="text-xs text-rose-600 dark:text-[#D9534F]">{error}</p>}
    </div>
  );
}

interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
}

export function SearchInput({
  value,
  onChange,
  placeholder = 'Search...',
  className,
}: SearchInputProps) {
  return (
    <div className={cn('relative flex items-center', className)}>
      <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full h-9 pl-8 pr-8 text-[13px] rounded-lg border border-[var(--border-subtle)] dark:border-[#262E3D] bg-[var(--bg-surface-subtle)] dark:bg-[#161B24] text-[var(--text-primary)] dark:text-[#F1F4F9] placeholder:text-[var(--text-muted)] focus:bg-[var(--bg-surface)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:focus:ring-[#E87524]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#E87524]"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => onChange('')}
          className="absolute right-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      )}
    </div>
  );
}

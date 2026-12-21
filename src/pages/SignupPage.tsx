import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { BackButton } from '@/src/components/ui/BackButton';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';
import { cn } from '@/src/lib/utils';

const signupSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Full name is required'),
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters')
      .regex(/^[a-zA-Z0-9._-]+$/, 'Use only letters, numbers, dots, underscores, or hyphens'),
    email: z.string().trim().min(1, 'Work email is required').email('Enter a valid email address'),
    workspaceName: z.string().trim().min(2, 'Organization / Workspace name is required'),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    confirmPassword: z.string().min(1, 'Please confirm your password'),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type SignupFormValues = z.infer<typeof signupSchema>;

function getPasswordStrength(pw: string): { label: string; score: number; color: string } {
  if (!pw) return { label: 'Enter a password', score: 0, color: 'bg-[var(--border-subtle)]' };
  let score = 0;
  if (pw.length >= 8) score += 1;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score += 1;
  if (/\d/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { label: 'Weak', score: 25, color: 'bg-rose-600' };
  if (score === 2) return { label: 'Fair', score: 50, color: 'bg-amber-500' };
  if (score === 3) return { label: 'Good', score: 75, color: 'bg-[#7C3AED]' };
  return { label: 'Strong', score: 100, color: 'bg-emerald-600' };
}

export function SignupPage() {
  const { registerAccount } = useAuth();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawRedirect = searchParams.get('redirect');
  const redirectTarget =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/dashboard';
  const loginPath =
    redirectTarget !== '/dashboard'
      ? `/login?redirect=${encodeURIComponent(redirectTarget)}`
      : '/login';

  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [registerError, setRegisterError] = useState('');
  const [successName, setSuccessName] = useState<string | null>(null);

  const {
    register,
    watch,
    handleSubmit,
    formState: { errors },
  } = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      fullName: '',
      username: '',
      email: '',
      workspaceName: '',
      password: '',
      confirmPassword: '',
    },
  });

  const passwordVal = watch('password');
  const strength = getPasswordStrength(passwordVal || '');

  const onSubmit = async (data: SignupFormValues) => {
    setRegisterError('');
    setSubmitting(true);
    const result = await registerAccount({
      name: data.fullName,
      username: data.username,
      email: data.email,
      workspaceName: data.workspaceName,
      password: data.password,
    });
    if (!result.ok) {
      setRegisterError(result.error);
      setSubmitting(false);
      return;
    }

    setSuccessName(data.workspaceName);
    pushToast({
      title: 'Registration complete',
      description: `Welcome to NexusIQ, ${data.fullName}.`,
      variant: 'success',
    });
    setSubmitting(false);
    window.setTimeout(() => navigate(redirectTarget, { replace: true }), 600);
  };

  return (
    <div className="nx-app-gradient-frame">
      <div className="nx-app-inner-sheet grid lg:grid-cols-2 bg-[var(--bg-canvas)] dark:bg-[#0B0B0E] border border-white/50 dark:border-white/10">
        {/* Left Hero Column — Blush canvas + violet/coral radial mesh + crisp white feature cards */}
        <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 bg-[var(--bg-canvas)] dark:bg-[#0F0F15] border-r border-[var(--border-subtle)] dark:border-white/10 text-[var(--text-primary)] dark:text-white nx-canvas-grid">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_20%_15%,rgba(124,58,237,0.12),transparent_65%),radial-gradient(ellipse_65%_55%_at_85%_85%,rgba(238,116,68,0.12),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.14),transparent_65%)]"
          />

          <Link to="/" className="relative z-10 inline-flex w-fit">
            <NexusLogo size="lg" />
          </Link>

          <div className="relative z-10 space-y-6 max-w-md">
            <p className="text-xs font-semibold uppercase tracking-wider nx-landing-gradient-text">
              Workspace Setup
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight text-[var(--text-primary)] dark:text-white text-balance">
              Register your connected{' '}
              <span className="nx-landing-gradient-text">NexusIQ account.</span>
            </h1>
            <p className="text-sm text-[var(--text-secondary)] dark:text-[#A4A1B5] leading-relaxed">
              Create your NexusIQ account to connect GitHub, Jira, SonarQube, and Jenkins, track
              delivery speed, and keep every team unblocked.
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 shadow-[var(--shadow-card)] space-y-1">
                <div className="font-mono text-lg font-bold text-[#7C3AED] dark:text-[#C084FC] tabular-nums">4 Tools</div>
                <div className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">GitHub, Jira, SonarQube &amp; Jenkins ready to connect</div>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 shadow-[var(--shadow-card)] space-y-1">
                <div className="font-mono text-lg font-bold text-[#EA6A3B] dark:text-[#EE7444] tabular-nums">Instant</div>
                <div className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">Your workspace is ready immediately after sign up</div>
              </div>
            </div>
          </div>

          <p className="relative z-10 text-xs font-mono text-[var(--text-muted)] dark:text-[#8E8BA0]">
            NexusIQ Registration · Secure password hashing in browser storage.
          </p>
        </div>

        <div className="flex items-center justify-center p-4 sm:p-8 lg:p-10 bg-[var(--bg-canvas)] dark:bg-[#0B0B0E]">
          <div className="w-full max-w-md bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 shadow-[var(--shadow-card)] rounded-2xl p-5 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-2">
              <BackButton fallbackTo="/login" label="Back" />
              <ThemeToggle showLabel />
            </div>

            <div className="lg:hidden">
              <Link to="/">
                <NexusLogo />
              </Link>
            </div>

            <div className="space-y-1">
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] dark:text-[#F4F3F8]">
                Register for NexusIQ
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] dark:text-[#A4A1B5]">
                Create your account and organization workspace to get started.
              </p>
            </div>

            {registerError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-[#311A1B] border border-rose-200 dark:border-[#4E2627] flex items-start gap-2.5 text-xs text-rose-700 dark:text-[#FB7185]">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{registerError}</span>
              </div>
            )}

            {successName ? (
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-[#132C22] border border-emerald-200 dark:border-[#1E4736] text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-700 dark:text-[#34D399] mx-auto" />
                <p className="text-sm font-semibold text-emerald-800 dark:text-[#34D399]">
                  Account created · &ldquo;{successName}&rdquo; ready
                </p>
                <p className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5]">
                  Redirecting to Engineering Overview...
                </p>
              </div>
            ) : (
              <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
                <Input
                  label="Full Name"
                  placeholder="Jordan Taylor"
                  error={errors.fullName?.message}
                  {...register('fullName')}
                />
                <Input
                  label="Username"
                  autoComplete="username"
                  placeholder="jordan.taylor"
                  error={errors.username?.message}
                  {...register('username')}
                />
                <Input
                  label="Work Email"
                  type="email"
                  autoComplete="email"
                  placeholder="jordan@company.com"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <Input
                  label="Organization / Workspace Name"
                  placeholder="Acme Platform Engineering"
                  error={errors.workspaceName?.message}
                  {...register('workspaceName')}
                />

                <div className="space-y-1.5">
                  <label
                    htmlFor="signup-password"
                    className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]"
                  >
                    Password
                  </label>
                  <div className="relative">
                    <input
                      id="signup-password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="At least 8 characters"
                      className="w-full h-9.5 pl-3 pr-10 text-[13px] rounded-xl border border-[var(--border-subtle)] dark:border-white/15 bg-[var(--bg-surface)] dark:bg-[#13131A] text-[var(--text-primary)] dark:text-[#F4F3F8] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 dark:focus:ring-[#A855F7]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#A855F7]"
                      {...register('password')}
                    />
                    <button
                      type="button"
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      onClick={() => setShowPassword((s) => !s)}
                      className="absolute right-2.5 top-2.5 text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {passwordVal && (
                    <div className="space-y-1 pt-1">
                      <div className="h-1.5 w-full rounded-full bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] overflow-hidden">
                        <div
                          className={cn('h-full transition-all duration-200', strength.color)}
                          style={{ width: `${strength.score}%` }}
                        />
                      </div>
                      <p className="text-xs text-[var(--text-muted)] dark:text-[#8E8BA0]">
                        Strength: <span className="font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]">{strength.label}</span>
                      </p>
                    </div>
                  )}
                  {errors.password && (
                    <p className="text-xs text-rose-600 dark:text-[#F87171]">{errors.password.message}</p>
                  )}
                </div>

                <Input
                  label="Confirm Password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Re-enter password"
                  error={errors.confirmPassword?.message}
                  {...register('confirmPassword')}
                />

                <Button type="submit" className="w-full" loading={submitting}>
                  <span>Sign Up</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </form>
            )}

            <p className="text-center text-xs text-[var(--text-secondary)] dark:text-[#8E8BA0]">
              Already have an account?{' '}
              <Link to={loginPath} className="font-semibold text-[var(--accent-primary)] dark:text-[#EE7444] hover:underline">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

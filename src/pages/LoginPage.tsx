import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { ArrowRight, CheckCircle2, Eye, EyeOff, Lock, ShieldAlert } from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { Button } from '@/src/components/ui/Button';
import { Input } from '@/src/components/ui/Input';
import { BackButton } from '@/src/components/ui/BackButton';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';

const loginSchema = z.object({
  email: z.string().min(1, 'Work email is required').email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginPage() {
  const { loginDemo } = useAuth();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();

  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: 'elena.vance@nexusiq.io',
      password: '',
      rememberMe: true,
    },
  });

  const onSubmit = (data: LoginFormValues) => {
    setSubmitting(true);
    window.setTimeout(() => {
      loginDemo(data.email);
      pushToast({
        title: 'Signed in to NexusIQ Demo',
        description: `Workspace session active for ${data.email}`,
        variant: 'success',
      });
      setSubmitting(false);
      navigate('/dashboard');
    }, 350);
  };

  const handleDemoLogin = () => {
    setSubmitting(true);
    window.setTimeout(() => {
      loginDemo('elena.vance@nexusiq.io');
      pushToast({
        title: 'Demo session initialized',
        description: 'Loaded NexusIQ Core Engineering workspace.',
        variant: 'success',
      });
      setSubmitting(false);
      navigate('/dashboard');
    }, 250);
  };

  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-[var(--bg-canvas)] dark:bg-[#0E1117]">
      {/* Left Hero Column — Light Mode: soft cobalt/teal radial mesh + crisp white feature cards + #0F172A typography; Dark Mode: obsidian intact */}
      <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 bg-[var(--bg-canvas)] dark:bg-[#0B0F1A] border-r border-[var(--border-subtle)] dark:border-white/10 text-[var(--text-primary)] dark:text-white nx-canvas-grid">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_18%_18%,rgba(37,99,235,0.12),transparent_65%),radial-gradient(ellipse_65%_55%_at_85%_85%,rgba(13,148,136,0.11),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.1),transparent_65%)]"
        />

        <Link to="/" className="relative z-10 inline-flex w-fit">
          <NexusLogo size="lg" />
        </Link>

        <div className="relative z-10 space-y-6 max-w-md">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-primary)] dark:text-[#F48638]">
            Connected Engineering Intelligence
          </p>
          <h1 className="font-display text-3xl font-bold leading-tight text-[var(--text-primary)] dark:text-white text-balance">
            Engineering Intelligence, Connected.
          </h1>
          <p className="text-sm text-[var(--text-secondary)] dark:text-[#A6B0C2] leading-relaxed">
            Correlate GitHub pull requests, Jira sprint progress, SonarQube quality gates, and
            Jenkins CI/CD pipelines inside one operational workspace.
          </p>
          <div className="space-y-3">
            {[
              'DORA delivery velocity, PR cycle bottlenecks, and sprint burndown telemetry.',
              'Cross-project engineering risk detection and mitigation tracking.',
              'Simulated Engineering Copilot and executive report exports.',
            ].map((item) => (
              <div
                key={item}
                className="p-3.5 rounded-xl bg-[var(--bg-surface)] dark:bg-[#0E1320] border border-[var(--border-subtle)] dark:border-white/10 shadow-[var(--shadow-card)] flex items-start gap-2.5 text-[13px] text-[var(--text-primary)] dark:text-[#E2E8F0]"
              >
                <CheckCircle2 className="w-4 h-4 text-teal-600 dark:text-[#E87524] mt-0.5 shrink-0" />
                <span>{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-[13px] font-display font-medium text-[var(--text-secondary)] dark:text-[#94A3B8]">
          Frontend Demonstration Mode · Session state persisted locally in browser storage.
        </p>
      </div>

      {/* Right Login Form */}
      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-[var(--bg-surface)] dark:bg-[#161B24] border border-[var(--border-subtle)] dark:border-[#262E3D] shadow-[var(--shadow-card)] rounded-xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between gap-2">
            <BackButton fallbackTo="/" label="Back to Home" />
            <ThemeToggle showLabel />
          </div>

          <div className="lg:hidden">
            <Link to="/">
              <NexusLogo />
            </Link>
          </div>

          <div className="space-y-1">
            <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] dark:text-[#F1F4F9]">
              Sign in to NexusIQ
            </h2>
            <p className="text-[13px] text-[var(--text-secondary)] dark:text-[#A6B0C2]">
              Access your engineering intelligence workspace.
            </p>
          </div>

          <div className="p-3 rounded-lg bg-[var(--bg-surface-subtle)] dark:bg-[#1C222D] border border-[var(--border-subtle)] dark:border-[#262E3D] flex items-start gap-2.5 text-xs text-[var(--text-secondary)] dark:text-[#A6B0C2]">
            <ShieldAlert className="w-4 h-4 text-[var(--accent-primary)] dark:text-[#E87524] shrink-0 mt-0.5" />
            <span>
              Simulated frontend authentication using LocalStorage. Production SSO and backend token
              validation are designed for future Spring Boot API integration.
            </span>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Work Email"
              type="email"
              placeholder="name@company.com"
              error={errors.email?.message}
              {...register('email')}
            />

            <div className="space-y-1.5">
              <label
                htmlFor="login-password"
                className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]"
              >
                Password
              </label>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter password (min 6 characters)"
                  className="w-full h-9 pl-3 pr-10 text-[13px] rounded-lg border border-[var(--border-subtle)] dark:border-[#262E3D] bg-[var(--bg-surface)] dark:bg-[#161B24] text-[var(--text-primary)] dark:text-[#F1F4F9] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[#2563EB]/25 dark:focus:ring-[#E87524]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#E87524]"
                  {...register('password')}
                />
                <button
                  type="button"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  onClick={() => setShowPassword((s) => !s)}
                  className="absolute right-2.5 top-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] dark:hover:text-white cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="text-xs text-rose-600 dark:text-[#D9534F]">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[var(--text-secondary)] dark:text-[#A6B0C2] cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded border-[var(--border-subtle)] text-[var(--accent-primary)] focus:ring-[#2563EB] dark:text-[#E87524] dark:focus:ring-[#E87524]"
                  {...register('rememberMe')}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice((v) => !v)}
                className="text-[var(--accent-primary)] dark:text-[#E87524] font-medium hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {forgotNotice && (
              <div className="p-2.5 rounded-lg bg-[var(--accent-soft)] dark:bg-[#312015] border border-blue-200 dark:border-transparent text-xs text-[var(--accent-primary)] dark:text-[#FB923C]">
                Password reset emails are disabled in frontend demo mode. Use &ldquo;Continue with
                Demo Account&rdquo; below or enter any valid email and 6+ character password.
              </div>
            )}

            <div className="space-y-2.5 pt-1">
              <Button type="submit" className="w-full" loading={submitting}>
                <Lock className="w-3.5 h-3.5" />
                <span>Sign in</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={handleDemoLogin}
                disabled={submitting}
              >
                <span>Continue with Demo Account</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </div>
          </form>

          <p className="text-center text-xs text-[var(--text-secondary)] dark:text-[#9299A5]">
            New to NexusIQ?{' '}
            <Link to="/signup" className="font-semibold text-[var(--accent-primary)] dark:text-[#E87524] hover:underline">
              Create a demo workspace
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

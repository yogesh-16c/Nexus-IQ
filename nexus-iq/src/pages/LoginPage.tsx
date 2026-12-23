import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle2, Eye, EyeOff, Lock, Mail, ShieldAlert } from 'lucide-react';
import { NexusLogo } from '@/src/components/ui/NexusLogo';
import { Button } from '@/src/components/ui/Button';
import { Dialog } from '@/src/components/ui/Dialog';
import { Input } from '@/src/components/ui/Input';
import { BackButton } from '@/src/components/ui/BackButton';
import { ThemeToggle } from '@/src/components/ui/ThemeToggle';
import { CaptchaField, generateCaptchaCode } from '@/src/components/auth/CaptchaField';
import { useAuth } from '@/src/context/AuthContext';
import { useNotifications } from '@/src/context/NotificationContext';

const loginSchema = z.object({
  username: z.string().trim().min(3, 'Username or email is required (min 3 characters)'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const PRESET_GMAIL_ACCOUNTS = [
  {
    name: 'Elena Vance',
    email: 'elena.vance.eng@gmail.com',
    role: 'VP of Platform Engineering',
    initials: 'EV',
  },
  {
    name: 'Alex Rivera',
    email: 'alex.rivera.dev@gmail.com',
    role: 'Staff Platform Engineer',
    initials: 'AR',
  },
];

function GoogleGIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.3 0 6.08-1.09 8.11-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.23 1.18-3.25 0-6.01-2.19-6.99-5.14H1.01v3.14C3.05 21.22 7.21 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.01 14.03a7.17 7.17 0 0 1 0-4.06V6.83H1.01a11.98 11.98 0 0 0 0 10.34l4-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.83c1.8 0 3.41.62 4.68 1.83l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.78 1.01 6.83l4 3.14c.98-2.95 3.74-5.14 6.99-5.14Z"
      />
    </svg>
  );
}

export function LoginPage() {
  const { loginWithCredentials, loginWithGoogle } = useAuth();
  const { pushToast } = useNotifications();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const rawRedirect = searchParams.get('redirect');
  const redirectTarget =
    rawRedirect && rawRedirect.startsWith('/') && !rawRedirect.startsWith('//')
      ? rawRedirect
      : '/dashboard';
  const signupPath =
    redirectTarget !== '/dashboard'
      ? `/signup?redirect=${encodeURIComponent(redirectTarget)}`
      : '/signup';

  const [showPassword, setShowPassword] = useState(false);
  const [forgotNotice, setForgotNotice] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [authError, setAuthError] = useState('');

  const [captchaCode, setCaptchaCode] = useState<string>(() => generateCaptchaCode());
  const [captchaInput, setCaptchaInput] = useState('');
  const [captchaError, setCaptchaError] = useState('');

  const [googleDialogOpen, setGoogleDialogOpen] = useState(false);
  const [gmailInput, setGmailInput] = useState('');
  const [gmailName, setGmailName] = useState('');
  const [gmailError, setGmailError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      username: '',
      password: '',
      rememberMe: true,
    },
  });

  const refreshCaptcha = () => {
    setCaptchaCode(generateCaptchaCode());
    setCaptchaInput('');
    setCaptchaError('');
  };

  const onSubmit = async (data: LoginFormValues) => {
    setAuthError('');
    if (!captchaInput.trim()) {
      setCaptchaError('Please enter the captcha code shown above.');
      return;
    }
    if (captchaInput.trim().toUpperCase() !== captchaCode.toUpperCase()) {
      setCaptchaError('Captcha code did not match. Please try the new code.');
      setCaptchaCode(generateCaptchaCode());
      setCaptchaInput('');
      return;
    }
    setCaptchaError('');

    setSubmitting(true);
    const result = await loginWithCredentials(data.username, data.password);
    if (!result.ok) {
      setAuthError(result.error);
      setCaptchaCode(generateCaptchaCode());
      setCaptchaInput('');
      setSubmitting(false);
      return;
    }

    pushToast({
      title: 'Signed in to NexusIQ',
      description: `Welcome back, ${result.session.user.name}.`,
      variant: 'success',
    });
    setSubmitting(false);
    navigate(redirectTarget, { replace: true });
  };

  const completeGoogleSignIn = (email: string, name?: string) => {
    setSubmitting(true);
    setGoogleDialogOpen(false);
    window.setTimeout(() => {
      const session = loginWithGoogle({ email, name });
      pushToast({
        title: 'Signed in with Google',
        description: `Continuing with Gmail account ${session.user.email}`,
        variant: 'success',
      });
      setSubmitting(false);
      navigate(redirectTarget, { replace: true });
    }, 250);
  };

  const handleCustomGmailSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const normalized = gmailInput.trim().toLowerCase();
    const validGmail = /^[a-z0-9._%+-]+@(gmail\.com|googlemail\.com)$/i.test(normalized);
    if (!validGmail) {
      setGmailError('Please enter a valid Gmail address (e.g., name@gmail.com).');
      return;
    }
    setGmailError('');
    completeGoogleSignIn(normalized, gmailName.trim() || undefined);
  };

  return (
    <div className="nx-app-gradient-frame">
      <div className="nx-app-inner-sheet grid lg:grid-cols-2 bg-[var(--bg-canvas)] dark:bg-[#0B0B0E] border border-white/50 dark:border-white/10">
        {/* Left Hero Column — Blush canvas with soft violet/coral radial mesh & crisp white feature cards */}
        <div className="hidden lg:flex relative overflow-hidden flex-col justify-between p-12 bg-[var(--bg-canvas)] dark:bg-[#0F0F15] border-r border-[var(--border-subtle)] dark:border-white/10 text-[var(--text-primary)] dark:text-white nx-canvas-grid">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_60%_at_18%_18%,rgba(124,58,237,0.12),transparent_65%),radial-gradient(ellipse_65%_55%_at_85%_85%,rgba(238,116,68,0.12),transparent_65%)] dark:bg-[radial-gradient(ellipse_at_top,rgba(168,85,247,0.14),transparent_65%)]"
          />

          <Link to="/" className="relative z-10 inline-flex w-fit">
            <NexusLogo size="lg" />
          </Link>

          <div className="relative z-10 space-y-6 max-w-md">
            <p className="text-xs font-semibold uppercase tracking-wider nx-landing-gradient-text">
              Connected Engineering Intelligence
            </p>
            <h1 className="font-display text-3xl font-bold leading-tight text-[var(--text-primary)] dark:text-white text-balance">
              Engineering Intelligence,{' '}
              <span className="nx-landing-gradient-text">Connected.</span>
            </h1>
            <p className="text-sm text-[var(--text-secondary)] dark:text-[#A4A1B5] leading-relaxed">
              See your GitHub pull requests, Jira sprint progress, SonarQube quality gates, and
              Jenkins CI/CD pipelines all in one simple workspace.
            </p>
            <div className="space-y-3">
              {[
                'Track DORA delivery speed, where PR reviews wait, and sprint progress.',
                'Spot project risks early and follow the plan to fix them.',
                'Ask the demo Engineering Copilot questions and export easy reports.',
              ].map((item) => (
                <div
                  key={item}
                  className="p-3.5 rounded-2xl bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 shadow-[var(--shadow-card)] flex items-start gap-2.5 text-[13px] text-[var(--text-primary)] dark:text-[#E2E8F0]"
                >
                  <CheckCircle2 className="w-4 h-4 text-[#7C3AED] dark:text-[#EE7444] mt-0.5 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-[13px] font-display font-medium text-[var(--text-secondary)] dark:text-[#8E8BA0]">
            Demo Mode · Your changes are saved only in this browser (LocalStorage).
          </p>
        </div>

        {/* Right Login Form */}
        <div className="flex items-center justify-center p-4 sm:p-8 lg:p-10 bg-[var(--bg-canvas)] dark:bg-[#0B0B0E]">
          <div className="w-full max-w-md bg-[var(--bg-surface)] dark:bg-[#13131A] border border-[var(--border-subtle)] dark:border-white/10 shadow-[var(--shadow-card)] rounded-2xl p-5 sm:p-8 space-y-6">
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
              <h2 className="font-display text-2xl font-bold text-[var(--text-primary)] dark:text-[#F4F3F8]">
                Login to NexusIQ
              </h2>
              <p className="text-[13px] text-[var(--text-secondary)] dark:text-[#A4A1B5]">
                Enter your username or email, password, and captcha — or sign in with Google.
              </p>
            </div>

            {authError && (
              <div className="p-3 rounded-xl bg-rose-50 dark:bg-[#311A1B] border border-rose-200 dark:border-[#4E2627] flex items-start gap-2.5 text-xs text-rose-700 dark:text-[#FB7185]">
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
            <Input
              label="Username or Email"
              type="text"
              autoComplete="username"
              placeholder="username or name@company.com"
              error={errors.username?.message}
              {...register('username')}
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
              {errors.password && <p className="text-xs text-rose-600 dark:text-[#F87171]">{errors.password.message}</p>}
            </div>

            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex items-center gap-2 text-[var(--text-secondary)] dark:text-[#A4A1B5] cursor-pointer">
                <input
                  type="checkbox"
                  className="rounded-md border-[var(--border-subtle)] text-[var(--accent-primary)] focus:ring-[#7C3AED] dark:text-[#EE7444] dark:focus:ring-[#EE7444]"
                  {...register('rememberMe')}
                />
                <span>Remember me</span>
              </label>
              <button
                type="button"
                onClick={() => setForgotNotice((v) => !v)}
                className="text-[var(--accent-primary)] dark:text-[#EE7444] font-medium hover:underline cursor-pointer"
              >
                Forgot password?
              </button>
            </div>

            {forgotNotice && (
              <div className="p-2.5 rounded-xl bg-[var(--accent-soft)] dark:bg-[#231938] border border-[#DFD0FA] dark:border-[#A855F7]/30 text-xs text-[var(--accent-primary)] dark:text-[#C084FC]">
                Password reset emails are not available in local mode. Please sign in with Google or register a new account.
              </div>
            )}

            <CaptchaField
              code={captchaCode}
              value={captchaInput}
              error={captchaError}
              onChange={(val) => {
                setCaptchaInput(val);
                if (captchaError) setCaptchaError('');
              }}
              onRefresh={refreshCaptcha}
            />

            <div className="space-y-2.5 pt-1">
              <Button type="submit" className="w-full" loading={submitting}>
                <Lock className="w-3.5 h-3.5" />
                <span>Login</span>
              </Button>

              <div className="relative py-1 flex items-center">
                <div className="flex-1 border-t border-[var(--border-subtle)] dark:border-white/10" />
                <span className="px-2.5 text-xs font-medium text-[var(--text-muted)] dark:text-[#8E8BA0] whitespace-nowrap">
                  or continue with
                </span>
                <div className="flex-1 border-t border-[var(--border-subtle)] dark:border-white/10" />
              </div>

              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => {
                  setGmailError('');
                  setGoogleDialogOpen(true);
                }}
                disabled={submitting}
              >
                <GoogleGIcon className="w-4 h-4 shrink-0" />
                <span>Continue with Google (Gmail)</span>
              </Button>
            </div>
          </form>

          <p className="text-center text-xs text-[var(--text-secondary)] dark:text-[#8E8BA0]">
            New to NexusIQ?{' '}
            <Link to={signupPath} className="font-semibold text-[var(--accent-primary)] dark:text-[#EE7444] hover:underline">
              Sign Up
            </Link>
          </p>
        </div>
      </div>
      </div>

      {/* Google Sign-In / Gmail Account Chooser Dialog */}
      <Dialog
        open={googleDialogOpen}
        onClose={() => setGoogleDialogOpen(false)}
        title="Sign in with Google"
        description="Choose a Gmail account to continue to your NexusIQ engineering workspace."
        size="sm"
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] dark:text-[#8E8BA0]">
              Saved Gmail Accounts
            </p>
            <div className="space-y-2">
              {PRESET_GMAIL_ACCOUNTS.map((acct) => (
                <button
                  key={acct.email}
                  type="button"
                  onClick={() => completeGoogleSignIn(acct.email, acct.name)}
                  className="w-full p-3 rounded-xl border border-[var(--border-subtle)] dark:border-white/15 bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] hover:border-[var(--accent-primary)] dark:hover:border-[#A855F7] flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-full nx-landing-btn-gradient text-white font-mono text-xs font-semibold flex items-center justify-center shrink-0">
                      {acct.initials}
                    </span>
                    <div className="min-w-0">
                      <div className="text-[13px] font-semibold text-[var(--text-primary)] dark:text-[#F4F3F8] truncate">
                        {acct.name}
                      </div>
                      <div className="text-xs text-[var(--text-secondary)] dark:text-[#A4A1B5] truncate">
                        {acct.email}
                      </div>
                    </div>
                  </div>
                  <GoogleGIcon className="w-4 h-4 shrink-0" />
                </button>
              ))}
            </div>
          </div>

          <div className="relative flex items-center">
            <div className="flex-1 border-t border-[var(--border-subtle)] dark:border-white/10" />
            <span className="px-2.5 text-xs text-[var(--text-muted)] dark:text-[#8E8BA0] whitespace-nowrap">
              or use another Gmail
            </span>
            <div className="flex-1 border-t border-[var(--border-subtle)] dark:border-white/10" />
          </div>

          <form onSubmit={handleCustomGmailSubmit} className="space-y-3" noValidate>
            <Input
              label="Gmail Address"
              type="email"
              placeholder="you@gmail.com"
              value={gmailInput}
              onChange={(e) => {
                setGmailInput(e.target.value);
                if (gmailError) setGmailError('');
              }}
              error={gmailError}
            />
            <Input
              label="Full Name (optional)"
              type="text"
              placeholder="Jordan Taylor"
              value={gmailName}
              onChange={(e) => setGmailName(e.target.value)}
            />
            <div className="flex items-center justify-end gap-2 pt-1">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setGoogleDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" size="sm">
                <Mail className="w-3.5 h-3.5" />
                <span>Continue with Gmail</span>
              </Button>
            </div>
          </form>
        </div>
      </Dialog>
    </div>
  );
}

import { useCallback, useEffect, useRef } from 'react';
import { RefreshCw } from 'lucide-react';

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export function generateCaptchaCode(length = 6): string {
  const bytes = new Uint32Array(length);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 0xffffffff);
    }
  }
  let code = '';
  for (let i = 0; i < length; i += 1) {
    code += CAPTCHA_CHARS[bytes[i] % CAPTCHA_CHARS.length];
  }
  return code;
}

interface CaptchaFieldProps {
  code: string;
  value: string;
  error?: string;
  onChange: (value: string) => void;
  onRefresh: () => void;
}

export function CaptchaField({
  code,
  value,
  error,
  onChange,
  onRefresh,
}: CaptchaFieldProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const drawCaptcha = useCallback((text: string) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const isDark = document.documentElement.classList.contains('dark');

    // Background gradient
    const bg = ctx.createLinearGradient(0, 0, w, h);
    if (isDark) {
      bg.addColorStop(0, '#1D182E');
      bg.addColorStop(1, '#281A1D');
    } else {
      bg.addColorStop(0, '#F5EFFE');
      bg.addColorStop(1, '#FFF1EB');
    }
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // Noise lines
    for (let i = 0; i < 6; i += 1) {
      ctx.beginPath();
      ctx.moveTo(Math.random() * w, Math.random() * h);
      ctx.bezierCurveTo(
        Math.random() * w,
        Math.random() * h,
        Math.random() * w,
        Math.random() * h,
        Math.random() * w,
        Math.random() * h
      );
      ctx.strokeStyle = isDark
        ? `rgba(192, 132, 252, ${0.22 + Math.random() * 0.25})`
        : `rgba(124, 58, 237, ${0.18 + Math.random() * 0.22})`;
      ctx.lineWidth = 1.1;
      ctx.stroke();
    }

    // Subtle noise dots
    for (let i = 0; i < 36; i += 1) {
      ctx.fillStyle = isDark
        ? 'rgba(238, 116, 68, 0.35)'
        : 'rgba(234, 106, 59, 0.3)';
      ctx.beginPath();
      ctx.arc(Math.random() * w, Math.random() * h, 1 + Math.random(), 0, Math.PI * 2);
      ctx.fill();
    }

    // Draw characters with slight jitter/rotation
    const palette = isDark
      ? ['#E9D5FF', '#FDBA74', '#F472B6', '#C4B5FD']
      : ['#5B21B6', '#C2410C', '#9D174D', '#4338CA'];

    const spacing = w / (text.length + 1);
    for (let i = 0; i < text.length; i += 1) {
      const ch = text[i];
      const x = spacing * (i + 1) + (Math.random() - 0.5) * 4;
      const y = h / 2 + 7 + (Math.random() - 0.5) * 6;
      const angle = (Math.random() - 0.5) * 0.42;

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.font = '700 21px ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = palette[i % palette.length];
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    }
  }, []);

  useEffect(() => {
    drawCaptcha(code);
    const observer = new MutationObserver(() => drawCaptcha(code));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, [code, drawCaptcha]);

  return (
    <div className="space-y-2">
      <label
        htmlFor="login-captcha"
        className="block text-xs font-medium text-[var(--text-primary)] dark:text-[#E2E8F0]"
      >
        Security Verification (Captcha)
      </label>

      <div className="flex items-center gap-2">
        <div className="rounded-xl overflow-hidden border border-[var(--border-subtle)] dark:border-white/15 shrink-0">
          <canvas
            ref={canvasRef}
            width={168}
            height={44}
            aria-label="Captcha security code image"
            className="block select-none"
          />
        </div>
        <button
          type="button"
          onClick={onRefresh}
          aria-label="Refresh captcha code"
          title="Get a new captcha code"
          className="h-11 px-3 rounded-xl border border-[var(--border-subtle)] dark:border-white/15 bg-[var(--bg-surface-subtle)] dark:bg-[#1B1B25] text-[var(--text-secondary)] hover:text-[var(--text-primary)] dark:hover:text-white inline-flex items-center gap-1.5 text-xs font-medium transition-colors cursor-pointer shrink-0"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      <input
        id="login-captcha"
        type="text"
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Enter the 6-character code above"
        className={`w-full h-9.5 px-3 text-[13px] font-mono tracking-widest uppercase rounded-xl border bg-[var(--bg-surface)] dark:bg-[#13131A] text-[var(--text-primary)] dark:text-[#F4F3F8] placeholder:font-sans placeholder:tracking-normal placeholder:normal-case placeholder:text-[var(--text-muted)] transition-colors focus:outline-none focus:ring-2 focus:ring-[#7C3AED]/25 dark:focus:ring-[#A855F7]/30 focus:border-[var(--accent-primary)] dark:focus:border-[#A855F7] ${
          error ? 'border-rose-500 dark:border-[#F87171]' : 'border-[var(--border-subtle)] dark:border-white/15'
        }`}
      />
      {error && <p className="text-xs text-rose-600 dark:text-[#F87171]">{error}</p>}
    </div>
  );
}

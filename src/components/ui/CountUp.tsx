import { useEffect, useRef, useState } from 'react';
import { cn } from '@/src/lib/utils';

interface CountUpProps {
  value: string | number;
  durationMs?: number;
  className?: string;
}

function parseNumericToken(val: string | number): {
  prefix: string;
  target: number;
  decimals: number;
  suffix: string;
  isNumeric: boolean;
} {
  if (typeof val === 'number') {
    const str = String(val);
    const decimals = str.includes('.') ? str.split('.')[1]?.length || 0 : 0;
    return { prefix: '', target: val, decimals, suffix: '', isNumeric: Number.isFinite(val) };
  }
  const match = val.trim().match(/^([^0-9.-]*)(-?\d+(?:\.\d+)?)(.*)$/);
  if (!match) {
    return { prefix: '', target: 0, decimals: 0, suffix: '', isNumeric: false };
  }
  const numStr = match[2];
  const decimals = numStr.includes('.') ? numStr.split('.')[1]?.length || 0 : 0;
  return {
    prefix: match[1] || '',
    target: Number(numStr),
    decimals,
    suffix: match[3] || '',
    isNumeric: Number.isFinite(Number(numStr)),
  };
}

export function CountUp({ value, durationMs = 460, className }: CountUpProps) {
  const parsed = parseNumericToken(value);
  const [display, setDisplay] = useState<number>(parsed.target);
  const prevRef = useRef<number>(parsed.target);

  useEffect(() => {
    if (!parsed.isNumeric) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplay(parsed.target);
      prevRef.current = parsed.target;
      return;
    }

    const startVal = prevRef.current === parsed.target ? parsed.target * 0.72 : prevRef.current;
    const endVal = parsed.target;
    const startTime = performance.now();
    let frameId = 0;

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(startVal + (endVal - startVal) * eased);
      if (t < 1) {
        frameId = requestAnimationFrame(step);
      } else {
        prevRef.current = endVal;
      }
    };

    frameId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frameId);
  }, [parsed.target, parsed.isNumeric, durationMs]);

  if (!parsed.isNumeric) {
    return <span className={cn('font-mono tabular-nums', className)}>{value}</span>;
  }

  return (
    <span className={cn('font-mono tabular-nums', className)}>
      {parsed.prefix}
      {display.toFixed(parsed.decimals)}
      {parsed.suffix}
    </span>
  );
}

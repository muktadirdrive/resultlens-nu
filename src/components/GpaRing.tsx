import React, { useEffect, useState } from 'react';

interface GpaRingProps {
  gpa: number;
  label: string;
  size?: number;
  classId: 'first' | 'second' | 'third' | 'fail';
}

export const GpaRing: React.FC<GpaRingProps> = ({ gpa, label, size = 180, classId }) => {
  const [displayGpa, setDisplayGpa] = useState(gpa);
  const strokeWidth = 14;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(1, Math.max(0, displayGpa / 4.0));
  const strokeDashoffset = circumference * (1 - progress);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setDisplayGpa(gpa);
      return;
    }

    let frameId = 0;
    const duration = 700;
    const start = performance.now();
    const from = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Ease out cubic
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayGpa(from + (gpa - from) * eased);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [gpa]);

  const strokeColors: Record<GpaRingProps['classId'], [string, string]> = {
    first: ['#4338CA', '#0D9488'],
    second: ['#0284C7', '#0D9488'],
    third: ['#D97706', '#EA580C'],
    fail: ['#E11D48', '#BE123C'],
  };
  const [c1, c2] = strokeColors[classId];

  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <defs>
          <linearGradient id={`gpaRingGrad-${classId}`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor={c1} />
            <stop offset="100%" stopColor={c2} />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200/80 dark:text-slate-800"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#gpaRingGrad-${classId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="font-mono text-4xl font-bold tracking-tight tabular-nums text-slate-900 dark:text-white">
          {displayGpa.toFixed(2)}
        </span>
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mt-0.5">
          {label} · / 4.00
        </span>
      </div>
    </div>
  );
};

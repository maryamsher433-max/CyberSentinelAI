interface ThreatGaugeProps {
  score: number;
}

export function ThreatGauge({ score }: ThreatGaugeProps) {
  const clamped = Math.min(100, Math.max(0, score));
  const radius = 50;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  const colorClass =
    clamped >= 60
      ? 'text-red-500'
      : clamped >= 25
        ? 'text-amber-400'
        : 'text-emerald-400';

  const glowColor =
    clamped >= 60
      ? 'rgba(239, 68, 68, 0.28)'
      : clamped >= 25
        ? 'rgba(245, 158, 11, 0.25)'
        : 'rgba(16, 185, 129, 0.25)';

  return (
    <div className="relative flex h-32 w-32 shrink-0 items-center justify-center">
      <svg className="h-full w-full -rotate-90 transform" viewBox="0 0 120 120">
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          className="text-slate-800"
        />
        <circle
          cx="60"
          cy="60"
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          className={`${colorClass} transition-all duration-700 ease-out`}
          style={{ filter: `drop-shadow(0 0 8px ${glowColor})` }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`font-mono text-3xl font-bold tracking-tight ${colorClass}`}>
          {clamped}
        </span>
        <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400">
          / 100 RISK
        </span>
      </div>
    </div>
  );
}

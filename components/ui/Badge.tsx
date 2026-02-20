import { cn } from '@/lib/utils';
import type { FixtureStatus } from '@/lib/types';
import { getStatusLabel, getStatusColor, isLive } from '@/lib/utils';

interface StatusBadgeProps {
  status: FixtureStatus;
  elapsed?: number | null;
  className?: string;
  compact?: boolean;
}

export function StatusBadge({ status, elapsed, className, compact = false }: StatusBadgeProps) {
  const label = getStatusLabel(status, elapsed);
  const colorClass = getStatusColor(status);
  const live = isLive(status);

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold tracking-wide',
        colorClass,
        compact && 'px-1.5',
        className,
      )}
      aria-label={`Statut: ${label}`}
    >
      {live && (
        <span className="h-1.5 w-1.5 animate-live-pulse rounded-full bg-red-500" aria-hidden="true" />
      )}
      {status === 'HT' ? (
        <span>MT</span>
      ) : live && elapsed ? (
        <span>{elapsed}&apos;</span>
      ) : (
        <span>{label}</span>
      )}
    </span>
  );
}

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info' | 'ghost';
  size?: 'sm' | 'md';
  className?: string;
}

const variantStyles: Record<string, string> = {
  default: 'bg-slate-700/60 text-slate-300 border-slate-600/40',
  success: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
  warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  danger: 'bg-red-500/20 text-red-400 border-red-500/30',
  info: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  ghost: 'bg-transparent text-slate-400 border-slate-700/60',
};

export function Badge({ children, variant = 'default', size = 'sm', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border font-medium',
        size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm',
        variantStyles[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

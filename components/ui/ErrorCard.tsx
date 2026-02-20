'use client';

import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { ApiError } from '@/lib/api';

interface ErrorCardProps {
  error: Error | null;
  onRetry?: () => void;
  className?: string;
  compact?: boolean;
}

export function ErrorCard({ error, onRetry, className, compact = false }: ErrorCardProps) {
  const isRateLimit = error instanceof ApiError && error.isRateLimit;

  const title = isRateLimit
    ? 'Limite de requêtes atteinte'
    : 'Une erreur est survenue';

  const message = error?.message || 'Impossible de charger les données.';

  if (compact) {
    return (
      <div className={cn('flex items-center gap-2 rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400', className)}>
        <AlertCircle className="h-4 w-4 shrink-0" />
        <span>{message}</span>
        {onRetry && (
          <button
            onClick={onRetry}
            className="ml-auto text-xs underline hover:no-underline focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
          >
            Réessayer
          </button>
        )}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-4 rounded-xl border border-red-500/20 bg-red-500/5 px-6 py-10 text-center',
        className,
      )}
      role="alert"
    >
      {isRateLimit ? (
        <WifiOff className="h-10 w-10 text-red-400" aria-hidden="true" />
      ) : (
        <AlertCircle className="h-10 w-10 text-red-400" aria-hidden="true" />
      )}
      <div>
        <p className="text-base font-semibold text-slate-200">{title}</p>
        <p className="mt-1 text-sm text-slate-400">{message}</p>
        {isRateLimit && (
          <p className="mt-1 text-xs text-slate-500">L&apos;API a une limite d&apos;appels. Patientez quelques secondes.</p>
        )}
      </div>
      {onRetry && (
        <button
          onClick={onRetry}
          className="flex items-center gap-2 rounded-lg bg-slate-800 px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
        >
          <RefreshCw className="h-4 w-4" />
          Réessayer
        </button>
      )}
    </div>
  );
}

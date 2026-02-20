'use client';

import { useState } from 'react';
import { Radio } from 'lucide-react';
import type { Metadata } from 'next';
import { useLiveFixtures } from '@/hooks/useFixtures';
import { LeagueSection } from '@/components/match/LeagueSection';
import { LeagueSectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { groupFixturesByLeague } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function LivePage() {
  const [selectedLeague, setSelectedLeague] = useState<number | null>(null);
  const { data, isLoading, isError, error, refetch, dataUpdatedAt } = useLiveFixtures();

  const allGroups = groupFixturesByLeague(data ?? []);
  const groups = selectedLeague
    ? allGroups.filter((g) => g.leagueId === selectedLeague)
    : allGroups;

  const totalMatches = data?.length ?? 0;
  const lastUpdate = dataUpdatedAt ? new Date(dataUpdatedAt).toLocaleTimeString('fr-FR') : null;

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
            <span className="flex h-2.5 w-2.5 animate-live-pulse rounded-full bg-red-500" aria-hidden="true" />
            Matchs en direct
            {totalMatches > 0 && (
              <span className="rounded-full bg-red-500/20 px-2.5 py-0.5 text-sm text-red-400">
                {totalMatches}
              </span>
            )}
          </h1>
          {lastUpdate && (
            <p className="mt-1 text-xs text-slate-500">Mis à jour à {lastUpdate} · Actualisation auto toutes les 15s</p>
          )}
        </div>
      </div>

      {/* League filter chips */}
      {allGroups.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par ligue">
          <button
            onClick={() => setSelectedLeague(null)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
              selectedLeague === null
                ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                : 'border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200',
            )}
          >
            Toutes ({totalMatches})
          </button>
          {allGroups.map((g) => (
            <button
              key={g.leagueId}
              onClick={() => setSelectedLeague(g.leagueId === selectedLeague ? null : g.leagueId)}
              className={cn(
                'rounded-full border px-3 py-1 text-xs font-medium transition',
                'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                selectedLeague === g.leagueId
                  ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                  : 'border-slate-700 text-slate-400 hover:border-slate-600 hover:text-slate-200',
              )}
            >
              {g.leagueName} ({g.fixtures.length})
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          <LeagueSectionSkeleton />
          <LeagueSectionSkeleton />
        </div>
      ) : isError ? (
        <ErrorCard error={error as Error} onRetry={() => refetch()} />
      ) : groups.length === 0 ? (
        <EmptyState type="live" />
      ) : (
        <div className="space-y-4">
          {groups.map((group) => (
            <LeagueSection key={group.leagueId} group={group} />
          ))}
        </div>
      )}
    </div>
  );
}

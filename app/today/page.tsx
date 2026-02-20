'use client';

import { useState } from 'react';
import { Calendar } from 'lucide-react';
import { useTodayFixtures } from '@/hooks/useFixtures';
import { LeagueSection } from '@/components/match/LeagueSection';
import { LeagueSectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { DatePicker } from '@/components/ui/DatePicker';
import { groupFixturesByLeague, toApiDate } from '@/lib/utils';
import { cn } from '@/lib/utils';

export default function TodayPage() {
  const [date, setDate] = useState<Date>(new Date());
  const [selectedLeague, setSelectedLeague] = useState<number | null>(null);

  const apiDate = toApiDate(date);
  const { data, isLoading, isError, error, refetch } = useTodayFixtures(apiDate);

  const allGroups = groupFixturesByLeague(data ?? []);
  const groups = selectedLeague
    ? allGroups.filter((g) => g.leagueId === selectedLeague)
    : allGroups;

  const totalMatches = data?.length ?? 0;

  return (
    <div className="page-container space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="flex items-center gap-2 text-2xl font-bold text-white">
          <Calendar className="h-6 w-6 text-brand-400" aria-hidden="true" />
          Programme
          {totalMatches > 0 && (
            <span className="rounded-full bg-brand-500/20 px-2.5 py-0.5 text-sm text-brand-400">
              {totalMatches} matchs
            </span>
          )}
        </h1>
        <DatePicker date={date} onChange={(d) => { setDate(d); setSelectedLeague(null); }} />
      </div>

      {/* League filters */}
      {allGroups.length > 1 && (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filtrer par ligue">
          <button
            onClick={() => setSelectedLeague(null)}
            className={cn(
              'rounded-full border px-3 py-1 text-xs font-medium transition',
              'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
              selectedLeague === null
                ? 'border-brand-500 bg-brand-500/10 text-brand-400'
                : 'border-slate-700 text-slate-400 hover:border-slate-600',
            )}
          >
            Toutes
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
                  : 'border-slate-700 text-slate-400 hover:border-slate-600',
              )}
            >
              {g.leagueName}
            </button>
          ))}
        </div>
      )}

      {/* Content */}
      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => <LeagueSectionSkeleton key={i} />)}
        </div>
      ) : isError ? (
        <ErrorCard error={error as Error} onRetry={() => refetch()} />
      ) : groups.length === 0 ? (
        <EmptyState type="fixtures" />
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

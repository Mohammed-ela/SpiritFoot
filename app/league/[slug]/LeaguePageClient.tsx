'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useStandings } from '@/hooks/useStandings';
import { useLeagueFixtures } from '@/hooks/useFixtures';
import { StandingsTable } from '@/components/league/StandingsTable';
import { LeagueSection } from '@/components/match/LeagueSection';
import { StandingsSkeleton, LeagueSectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { groupFixturesByLeague, toApiDate } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { LeagueConfig } from '@/config/leagues';

interface Props {
  league: LeagueConfig;
}

type Tab = 'standings' | 'today' | 'results';

export function LeaguePageClient({ league }: Props) {
  const [tab, setTab] = useState<Tab>('standings');
  const today = toApiDate(new Date());

  const standings = useStandings(league.id, league.defaultSeason);
  const todayFixtures = useLeagueFixtures(league.id, league.defaultSeason, today);

  const todayGroups = groupFixturesByLeague(todayFixtures.data ?? []);

  const standingItems = standings.data?.standings?.[0] ?? [];

  return (
    <div className="page-container space-y-6">
      {/* League header */}
      <div className="flex items-center gap-4 rounded-xl border border-slate-800/80 bg-slate-900 px-6 py-5">
        <div className="h-14 w-14 shrink-0">
          <Image
            src={league.logo}
            alt={league.name}
            width={56}
            height={56}
            className="h-full w-full object-contain"
            priority
          />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white sm:text-2xl">{league.name}</h1>
          <div className="mt-1 flex items-center gap-2">
            {league.flag && (
              <Image src={league.flag} alt={league.country} width={16} height={12} className="rounded-sm" />
            )}
            <span className="text-sm text-slate-400">{league.country}</span>
            <span className="text-slate-600">·</span>
            <span className="text-sm text-slate-500">Saison {league.defaultSeason}</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div
        className="flex border-b border-slate-800"
        role="tablist"
        aria-label="Sections"
      >
        {([
          { id: 'standings', label: 'Classement' },
          { id: 'today', label: "Aujourd'hui" },
          { id: 'results', label: 'Résultats récents' },
        ] as { id: Tab; label: string }[]).map(({ id, label }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              'px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
              tab === id
                ? 'tab-active'
                : 'tab-inactive',
            )}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div role="tabpanel" aria-label={tab}>
        {tab === 'standings' && (
          <>
            {standings.isLoading ? (
              <StandingsSkeleton />
            ) : standings.isError ? (
              <ErrorCard error={standings.error as Error} onRetry={() => standings.refetch()} />
            ) : standingItems.length === 0 ? (
              <EmptyState type="standings" />
            ) : (
              <StandingsTable standings={standingItems} />
            )}
          </>
        )}

        {tab === 'today' && (
          <>
            {todayFixtures.isLoading ? (
              <LeagueSectionSkeleton />
            ) : todayFixtures.isError ? (
              <ErrorCard error={todayFixtures.error as Error} onRetry={() => todayFixtures.refetch()} />
            ) : todayGroups.length === 0 ? (
              <EmptyState type="fixtures" message="Aucun match aujourd'hui dans cette compétition." />
            ) : (
              <div className="space-y-4">
                {todayGroups.map((g) => (
                  <LeagueSection key={g.leagueId} group={g} />
                ))}
              </div>
            )}
          </>
        )}

        {tab === 'results' && <RecentResultsTab league={league} />}
      </div>
    </div>
  );
}

// ─── Recent results sub-section ───────────────────────────────────────────────

function RecentResultsTab({ league }: { league: LeagueConfig }) {
  const [date] = useState(() => {
    const d = new Date();
    d.setDate(d.getDate() - 1); // Hier par défaut
    return toApiDate(d);
  });

  const { data, isLoading, isError, error, refetch } = useLeagueFixtures(league.id, league.defaultSeason, date);
  const groups = groupFixturesByLeague((data ?? []).filter((f) => f.fixture.status.short === 'FT'));

  if (isLoading) return <LeagueSectionSkeleton />;
  if (isError) return <ErrorCard error={error as Error} onRetry={() => refetch()} />;
  if (groups.length === 0) return <EmptyState type="results" message="Aucun résultat récent disponible." />;

  return (
    <div className="space-y-4">
      {groups.map((g) => <LeagueSection key={g.leagueId} group={g} />)}
    </div>
  );
}

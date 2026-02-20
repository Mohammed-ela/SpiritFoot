'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Radio, Calendar, ChevronRight, Wifi } from 'lucide-react';
import { useLiveFixtures, useTodayFixtures } from '@/hooks/useFixtures';
import { LeagueSection } from '@/components/match/LeagueSection';
import { MatchCard } from '@/components/match/MatchCard';
import { LeagueSectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { groupFixturesByLeague } from '@/lib/utils';
import { LEAGUES, TOP_LEAGUES } from '@/config/leagues';

export default function HomePage() {
  const live = useLiveFixtures();
  const today = useTodayFixtures();

  const liveGroups = groupFixturesByLeague(live.data ?? []);
  const todayGroups = groupFixturesByLeague(today.data ?? []);

  return (
    <div className="page-container space-y-10">
      {/* Hero */}
      <section className="rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 border border-slate-800/60 px-6 py-8 sm:px-10">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white sm:text-3xl">
              ⚽ Bienvenue sur <span className="text-brand-400">SpiritFoot</span>
            </h1>
            <p className="mt-2 text-slate-400 text-sm sm:text-base">
              Scores en direct, résultats et classements — mis à jour en temps réel.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/live"
              className="flex items-center gap-2 rounded-lg bg-red-500/90 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
            >
              <Radio className="h-4 w-4" />
              En direct
              {live.data && live.data.length > 0 && (
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-red-600 text-xs font-bold">
                  {live.data.length}
                </span>
              )}
            </Link>
            <Link
              href="/today"
              className="flex items-center gap-2 rounded-lg bg-brand-600/80 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <Calendar className="h-4 w-4" />
              Programme du jour
            </Link>
          </div>
        </div>
      </section>

      {/* Live section */}
      <section aria-labelledby="live-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="live-heading" className="section-title">
            <span className="flex h-2 w-2 animate-live-pulse rounded-full bg-red-500" aria-hidden="true" />
            En direct
            {live.data && live.data.length > 0 && (
              <span className="ml-1 rounded-full bg-red-500/20 px-2 py-0.5 text-xs text-red-400">
                {live.data.length}
              </span>
            )}
          </h2>
          <Link href="/live" className="flex items-center gap-1 text-sm text-brand-400 hover:text-brand-300 transition">
            Tout voir <ChevronRight className="h-3 w-3" />
          </Link>
        </div>

        {live.isLoading ? (
          <div className="space-y-4">
            <LeagueSectionSkeleton />
          </div>
        ) : live.isError ? (
          <ErrorCard error={live.error as Error} onRetry={() => live.refetch()} />
        ) : liveGroups.length === 0 ? (
          <EmptyState type="live" />
        ) : (
          <div className="space-y-4">
            {liveGroups.map((group) => (
              <LeagueSection key={group.leagueId} group={group} />
            ))}
          </div>
        )}
      </section>

      {/* Today section */}
      <section aria-labelledby="today-heading">
        <div className="mb-4 flex items-center justify-between">
          <h2 id="today-heading" className="section-title">
            <Calendar className="h-5 w-5 text-brand-400" aria-hidden="true" />
            Programme d&apos;aujourd&apos;hui
          </h2>
          <Link href="/today" className="flex items-center gap-1 text-sm text-brand-400 hover:text-brand-300 transition">
            Tout voir <ChevronRight className="h-3 w-3" />
          </Link>
        </div>

        {today.isLoading ? (
          <div className="space-y-4">
            <LeagueSectionSkeleton />
            <LeagueSectionSkeleton />
          </div>
        ) : today.isError ? (
          <ErrorCard error={today.error as Error} onRetry={() => today.refetch()} />
        ) : todayGroups.length === 0 ? (
          <EmptyState type="fixtures" />
        ) : (
          <div className="space-y-4">
            {todayGroups.slice(0, 5).map((group) => (
              <LeagueSection key={group.leagueId} group={group} defaultOpen={false} />
            ))}
            {todayGroups.length > 5 && (
              <Link
                href="/today"
                className="flex items-center justify-center gap-2 rounded-xl border border-slate-800 py-3 text-sm text-slate-400 transition hover:border-slate-700 hover:text-slate-200"
              >
                Voir {todayGroups.length - 5} ligue(s) supplémentaire(s)
                <ChevronRight className="h-4 w-4" />
              </Link>
            )}
          </div>
        )}
      </section>

      {/* Featured leagues */}
      <section aria-labelledby="leagues-heading">
        <h2 id="leagues-heading" className="section-title mb-4">
          🏆 Championnats
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {TOP_LEAGUES.map((league) => (
            <Link
              key={league.id}
              href={`/league/${league.slug}`}
              className="group flex items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-3 transition hover:border-slate-700 hover:bg-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            >
              <div className="h-8 w-8 shrink-0">
                <Image
                  src={league.logo}
                  alt={league.name}
                  width={32}
                  height={32}
                  className="h-full w-full object-contain"
                />
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-200 group-hover:text-white">
                  {league.name}
                </p>
                <p className="text-xs text-slate-500">{league.country}</p>
              </div>
              <ChevronRight className="ml-auto h-4 w-4 shrink-0 text-slate-600 group-hover:text-slate-400 transition" />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

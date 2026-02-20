'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useMatchLive } from '@/hooks/useMatch';
import { MatchTimeline } from '@/components/match/MatchTimeline';
import { MatchLineups } from '@/components/match/MatchLineups';
import { MatchStats } from '@/components/match/MatchStats';
import { StatusBadge } from '@/components/ui/Badge';
import { MatchDetailSkeleton } from '@/components/ui/Skeleton';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { cn, getTeamInitials, formatDate, formatKickoff } from '@/lib/utils';

interface Props {
  fixtureId: number;
}

type Tab = 'events' | 'lineups' | 'stats';

export function MatchPageClient({ fixtureId }: Props) {
  const [tab, setTab] = useState<Tab>('events');
  const { data, isLoading, isError, error, refetch } = useMatchLive(fixtureId);

  if (isLoading) {
    return (
      <div className="page-container">
        <MatchDetailSkeleton />
      </div>
    );
  }

  if (isError) {
    return (
      <div className="page-container">
        <ErrorCard error={error as Error} onRetry={() => refetch()} />
      </div>
    );
  }

  if (!data) {
    return (
      <div className="page-container py-20 text-center text-slate-500">
        Match introuvable.
      </div>
    );
  }

  const { fixture, events, lineups, statistics } = data;
  const { fixture: info, teams, goals, league, score } = fixture;
  const status = info.status.short;

  const TABS: { id: Tab; label: string; count?: number }[] = [
    { id: 'events', label: 'Événements', count: events.length || undefined },
    { id: 'lineups', label: 'Compositions', count: lineups.length > 0 ? lineups.length : undefined },
    { id: 'stats', label: 'Statistiques', count: statistics.length > 0 ? undefined : undefined },
  ];

  return (
    <div className="page-container space-y-6">
      {/* Back link */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour
      </Link>

      {/* League context */}
      <div className="flex items-center gap-2 text-sm text-slate-500">
        {league.logo && (
          <Image src={league.logo} alt={league.name} width={16} height={16} className="h-4 w-4 object-contain" />
        )}
        <Link href={`/league/${league.id}`} className="hover:text-slate-300 transition">
          {league.name}
        </Link>
        <span>·</span>
        <span>{league.round}</span>
        <span>·</span>
        <span>{formatDate(info.date)}</span>
      </div>

      {/* Match header */}
      <div className="rounded-2xl border border-slate-800/80 bg-slate-900 px-4 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          {/* Home team */}
          <TeamBlock team={teams.home} side="home" />

          {/* Score */}
          <div className="flex flex-col items-center gap-2 text-center">
            {(status === 'FT' || status === '1H' || status === '2H' || status === 'HT' || status === 'ET' || status === 'AET' || status === 'PEN') ? (
              <div className="text-4xl font-black tabular-nums text-white sm:text-5xl">
                <span className={teams.home.winner === false ? 'text-slate-500' : ''}>{goals.home ?? '?'}</span>
                <span className="mx-2 text-slate-600">–</span>
                <span className={teams.away.winner === false ? 'text-slate-500' : ''}>{goals.away ?? '?'}</span>
              </div>
            ) : (
              <div className="text-2xl font-bold text-slate-300">{formatKickoff(info.date)}</div>
            )}

            <StatusBadge status={status} elapsed={info.status.elapsed} />

            {/* Halftime score */}
            {score.halftime.home !== null && (status === 'FT' || status === 'AET' || status === 'PEN') && (
              <span className="text-xs text-slate-500">
                Mi-temps: {score.halftime.home} – {score.halftime.away}
              </span>
            )}
            {score.penalty.home !== null && (
              <span className="text-xs text-amber-400">
                Tab: {score.penalty.home} – {score.penalty.away}
              </span>
            )}

            {/* Venue */}
            {info.venue.name && (
              <span className="text-xs text-slate-600">{info.venue.name}, {info.venue.city}</span>
            )}
          </div>

          {/* Away team */}
          <TeamBlock team={teams.away} side="away" />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-800" role="tablist" aria-label="Détails du match">
        {TABS.map(({ id, label, count }) => (
          <button
            key={id}
            role="tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
            className={cn(
              'flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
              tab === id ? 'tab-active' : 'tab-inactive',
            )}
          >
            {label}
            {count !== undefined && (
              <span className="rounded-full bg-slate-700/60 px-1.5 py-0.5 text-xs text-slate-400">
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div role="tabpanel" className="rounded-xl border border-slate-800/80 bg-slate-900 p-4">
        {tab === 'events' && <MatchTimeline events={events} fixture={fixture} />}
        {tab === 'lineups' && <MatchLineups lineups={lineups} />}
        {tab === 'stats' && <MatchStats statistics={statistics} />}
      </div>
    </div>
  );
}

// ─── Team block ────────────────────────────────────────────────────────────────

interface TeamBlockProps {
  team: { id: number; name: string; logo: string; winner: boolean | null };
  side: 'home' | 'away';
}

function TeamBlock({ team, side }: TeamBlockProps) {
  return (
    <Link
      href={`/team/${team.id}`}
      className={cn(
        'group flex flex-1 flex-col items-center gap-2 text-center',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-lg p-2',
        side === 'away' && 'items-center',
      )}
    >
      <div className="relative h-16 w-16 sm:h-20 sm:w-20">
        {team.logo ? (
          <Image
            src={team.logo}
            alt={team.name}
            fill
            className="object-contain transition group-hover:scale-105"
            sizes="80px"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-full bg-slate-700 text-lg font-bold text-slate-300">
            {getTeamInitials(team.name)}
          </div>
        )}
      </div>
      <span
        className={cn(
          'text-sm font-semibold leading-tight text-slate-200 group-hover:text-white transition',
          team.winner === false && 'text-slate-500 group-hover:text-slate-400',
          team.winner === true && 'text-white',
        )}
      >
        {team.name}
      </span>
    </Link>
  );
}

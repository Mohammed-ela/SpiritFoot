'use client';

import Image from 'next/image';
import Link from 'next/link';
import { ArrowLeft, MapPin, Calendar, Users } from 'lucide-react';
import { useTeam } from '@/hooks/useTeam';
import { MatchCard } from '@/components/match/MatchCard';
import { LeagueSectionSkeleton } from '@/components/ui/Skeleton';
import { ErrorCard } from '@/components/ui/ErrorCard';
import { EmptyState } from '@/components/ui/EmptyState';
import { isUpcoming, isFinished } from '@/lib/utils';
import { cn } from '@/lib/utils';
import type { FixtureItem } from '@/lib/types';

interface Props {
  teamId: number;
}

export function TeamPageClient({ teamId }: Props) {
  const { data, isLoading, isError, error, refetch } = useTeam(teamId);

  if (isLoading) {
    return (
      <div className="page-container space-y-6">
        <div className="h-32 animate-pulse rounded-xl bg-slate-800" />
        <LeagueSectionSkeleton />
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

  if (!data?.info) {
    return (
      <div className="page-container py-20 text-center text-slate-500">
        Équipe introuvable.
      </div>
    );
  }

  const { info, fixtures } = data;
  const { team, venue } = info;

  // Sépare résultats récents et matchs à venir
  const recent = fixtures
    .filter((f) => isFinished(f.fixture.status.short))
    .slice(-10)
    .reverse();

  const upcoming = fixtures
    .filter((f) => isUpcoming(f.fixture.status.short))
    .slice(0, 5);

  return (
    <div className="page-container space-y-6">
      {/* Back */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-sm text-slate-400 transition hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
      >
        <ArrowLeft className="h-4 w-4" />
        Retour
      </Link>

      {/* Team header */}
      <div className="flex flex-col gap-5 rounded-2xl border border-slate-800/80 bg-slate-900 px-6 py-6 sm:flex-row sm:items-center">
        {team.logo && (
          <div className="h-20 w-20 shrink-0 sm:h-24 sm:w-24">
            <Image
              src={team.logo}
              alt={team.name}
              width={96}
              height={96}
              className="h-full w-full object-contain"
              priority
            />
          </div>
        )}
        <div className="flex-1">
          <h1 className="text-2xl font-bold text-white sm:text-3xl">{team.name}</h1>
          {team.code && <p className="mt-0.5 text-sm text-slate-500">{team.code}</p>}
          <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-400">
            {team.country && (
              <span className="flex items-center gap-1.5">
                <Users className="h-4 w-4 text-slate-600" />
                {team.country}
              </span>
            )}
            {team.founded && (
              <span className="flex items-center gap-1.5">
                <Calendar className="h-4 w-4 text-slate-600" />
                Fondé en {team.founded}
              </span>
            )}
            {venue.name && (
              <span className="flex items-center gap-1.5">
                <MapPin className="h-4 w-4 text-slate-600" />
                {venue.name}
                {venue.city && `, ${venue.city}`}
                {venue.capacity && ` (${venue.capacity.toLocaleString('fr-FR')} places)`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Upcoming */}
      <Section title="Prochains matchs" icon="🗓">
        {upcoming.length === 0 ? (
          <EmptyState type="fixtures" message="Pas de match à venir trouvé." />
        ) : (
          <div className="space-y-2">
            {upcoming.map((f) => <MatchCard key={f.fixture.id} fixture={f} />)}
          </div>
        )}
      </Section>

      {/* Recent results */}
      <Section title="Résultats récents" icon="📊">
        {recent.length === 0 ? (
          <EmptyState type="results" message="Pas de résultats récents trouvés." />
        ) : (
          <div className="space-y-2">
            {recent.map((f) => <MatchCard key={f.fixture.id} fixture={f} />)}
          </div>
        )}
      </Section>
    </div>
  );
}

function Section({ title, icon, children }: { title: string; icon: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="section-title mb-3">
        <span>{icon}</span> {title}
      </h2>
      {children}
    </section>
  );
}

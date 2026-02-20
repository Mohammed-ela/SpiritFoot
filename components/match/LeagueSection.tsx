'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { MatchCard } from './MatchCard';
import type { GroupedFixtures } from '@/lib/types';
import { getLeagueById } from '@/config/leagues';

interface LeagueSectionProps {
  group: GroupedFixtures;
  defaultOpen?: boolean;
  className?: string;
}

export function LeagueSection({ group, defaultOpen = true, className }: LeagueSectionProps) {
  const [open, setOpen] = useState(defaultOpen);
  const leagueConfig = getLeagueById(group.leagueId);
  const slug = leagueConfig?.slug;

  return (
    <div
      className={cn('overflow-hidden rounded-xl border border-slate-800/80 bg-slate-900', className)}
    >
      {/* League header */}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn(
          'flex w-full items-center gap-3 px-4 py-3 text-left transition',
          'hover:bg-slate-800/60 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
          open ? 'border-b border-slate-800/60' : '',
        )}
        aria-expanded={open}
        aria-controls={`league-section-${group.leagueId}`}
      >
        {/* Logo */}
        <div className="h-5 w-5 shrink-0">
          {group.leagueLogo ? (
            <Image
              src={group.leagueLogo}
              alt={group.leagueName}
              width={20}
              height={20}
              className="h-full w-full object-contain"
            />
          ) : (
            <div className="h-5 w-5 rounded-sm bg-slate-700" />
          )}
        </div>

        {/* Name + country */}
        <div className="flex-1 min-w-0">
          {slug ? (
            <Link
              href={`/league/${slug}`}
              onClick={(e) => e.stopPropagation()}
              className="text-sm font-semibold text-slate-200 hover:text-brand-400 transition-colors focus:outline-none focus-visible:underline"
            >
              {group.leagueName}
            </Link>
          ) : (
            <span className="text-sm font-semibold text-slate-200">{group.leagueName}</span>
          )}
          <span className="ml-2 text-xs text-slate-500">{group.leagueCountry}</span>
        </div>

        {/* Match count */}
        <span className="text-xs text-slate-500 tabular-nums">{group.fixtures.length}</span>

        {/* Chevron */}
        <ChevronDown
          className={cn('h-4 w-4 shrink-0 text-slate-500 transition-transform', open && 'rotate-180')}
          aria-hidden="true"
        />
      </button>

      {/* Matches */}
      {open && (
        <div
          id={`league-section-${group.leagueId}`}
          className="animate-fade-in divide-y divide-slate-800/40"
        >
          {group.fixtures.map((fixture) => (
            <div key={fixture.fixture.id} className="px-3 py-2">
              <MatchCard fixture={fixture} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

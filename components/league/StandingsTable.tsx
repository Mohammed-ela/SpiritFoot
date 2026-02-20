'use client';

import Image from 'next/image';
import Link from 'next/link';
import { cn, getFormColor } from '@/lib/utils';
import type { StandingItem } from '@/lib/types';

interface StandingsTableProps {
  standings: StandingItem[];
  highlightTeamId?: number;
  compact?: boolean;
}

export function StandingsTable({ standings, highlightTeamId, compact = false }: StandingsTableProps) {
  if (!standings.length) return null;

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-800 bg-slate-900">
      <table className="w-full text-sm" role="grid" aria-label="Classement">
        <thead>
          <tr className="border-b border-slate-800 text-xs uppercase tracking-wider text-slate-500">
            <th scope="col" className="px-3 py-2.5 text-left w-8">#</th>
            <th scope="col" className="px-3 py-2.5 text-left">Équipe</th>
            <th scope="col" className="px-3 py-2.5 text-center">MJ</th>
            {!compact && (
              <>
                <th scope="col" className="px-3 py-2.5 text-center">V</th>
                <th scope="col" className="px-3 py-2.5 text-center">N</th>
                <th scope="col" className="px-3 py-2.5 text-center">D</th>
                <th scope="col" className="px-3 py-2.5 text-center hidden sm:table-cell">BP</th>
                <th scope="col" className="px-3 py-2.5 text-center hidden sm:table-cell">BC</th>
                <th scope="col" className="px-3 py-2.5 text-center hidden md:table-cell">+/-</th>
              </>
            )}
            <th scope="col" className="px-3 py-2.5 text-center font-bold text-slate-300">Pts</th>
            {!compact && (
              <th scope="col" className="px-3 py-2.5 text-center hidden lg:table-cell">Forme</th>
            )}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-800/60">
          {standings.map((item) => (
            <StandingRow
              key={item.rank}
              item={item}
              isHighlighted={item.team.id === highlightTeamId}
              compact={compact}
            />
          ))}
        </tbody>
      </table>
    </div>
  );
}

// ─── Row ──────────────────────────────────────────────────────────────────────

interface StandingRowProps {
  item: StandingItem;
  isHighlighted: boolean;
  compact: boolean;
}

function StandingRow({ item, isHighlighted, compact }: StandingRowProps) {
  const { rank, team, points, goalsDiff, all, form, description } = item;

  // Couleur de fond selon la description (UCL, UEL, relégation, etc.)
  const rowBg = getDescriptionBg(description);

  return (
    <tr
      className={cn(
        'transition hover:bg-slate-800/40',
        isHighlighted && 'bg-brand-500/10 hover:bg-brand-500/15',
        rowBg,
      )}
      aria-current={isHighlighted ? 'true' : undefined}
    >
      {/* Position */}
      <td className="px-3 py-2.5 text-left">
        <span className={cn('text-xs font-bold tabular-nums', getRankColor(rank))}>
          {rank}
        </span>
        {description && (
          <div
            className={cn('mt-0.5 h-0.5 w-4 rounded-full', getDescriptionColor(description))}
            title={description}
          />
        )}
      </td>

      {/* Team */}
      <td className="px-3 py-2.5">
        <Link
          href={`/team/${team.id}`}
          className="flex items-center gap-2 hover:text-brand-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
        >
          {team.logo && (
            <Image
              src={team.logo}
              alt={team.name}
              width={20}
              height={20}
              className="h-5 w-5 object-contain"
            />
          )}
          <span className="truncate font-medium text-slate-200 max-w-[140px]">{team.name}</span>
        </Link>
      </td>

      {/* MJ */}
      <td className="px-3 py-2.5 text-center tabular-nums text-slate-400">{all.played}</td>

      {!compact && (
        <>
          <td className="px-3 py-2.5 text-center tabular-nums text-emerald-400">{all.win}</td>
          <td className="px-3 py-2.5 text-center tabular-nums text-slate-400">{all.draw}</td>
          <td className="px-3 py-2.5 text-center tabular-nums text-red-400">{all.lose}</td>
          <td className="px-3 py-2.5 text-center tabular-nums text-slate-400 hidden sm:table-cell">{all.goals.for}</td>
          <td className="px-3 py-2.5 text-center tabular-nums text-slate-400 hidden sm:table-cell">{all.goals.against}</td>
          <td className="px-3 py-2.5 text-center tabular-nums hidden md:table-cell">
            <span className={goalsDiff > 0 ? 'text-emerald-400' : goalsDiff < 0 ? 'text-red-400' : 'text-slate-400'}>
              {goalsDiff > 0 ? '+' : ''}{goalsDiff}
            </span>
          </td>
        </>
      )}

      {/* Points */}
      <td className="px-3 py-2.5 text-center">
        <span className="font-bold tabular-nums text-white">{points}</span>
      </td>

      {/* Form */}
      {!compact && (
        <td className="px-3 py-2.5 text-center hidden lg:table-cell">
          {form && (
            <div className="flex items-center justify-center gap-0.5">
              {form.slice(-5).split('').map((char, i) => (
                <span
                  key={i}
                  className={cn('flex h-4 w-4 items-center justify-center rounded-sm text-[9px] font-bold text-white', getFormColor(char))}
                  title={char === 'W' ? 'Victoire' : char === 'D' ? 'Nul' : 'Défaite'}
                >
                  {char}
                </span>
              ))}
            </div>
          )}
        </td>
      )}
    </tr>
  );
}

// ─── Helpers visuels ──────────────────────────────────────────────────────────

function getRankColor(rank: number): string {
  if (rank <= 4) return 'text-blue-400';
  if (rank <= 6) return 'text-orange-400';
  return 'text-slate-400';
}

function getDescriptionBg(desc: string | null): string {
  if (!desc) return '';
  const d = desc.toLowerCase();
  if (d.includes('champions')) return 'border-l-2 border-l-blue-500/60';
  if (d.includes('europa')) return 'border-l-2 border-l-orange-500/60';
  if (d.includes('relegation') || d.includes('relégation')) return 'border-l-2 border-l-red-500/60';
  return '';
}

function getDescriptionColor(desc: string | null): string {
  if (!desc) return 'bg-transparent';
  const d = desc.toLowerCase();
  if (d.includes('champions')) return 'bg-blue-500';
  if (d.includes('europa')) return 'bg-orange-500';
  if (d.includes('relegation') || d.includes('relégation')) return 'bg-red-500';
  if (d.includes('conference')) return 'bg-emerald-500';
  return 'bg-slate-600';
}

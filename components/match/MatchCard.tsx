import Image from 'next/image';
import Link from 'next/link';
import { cn, formatKickoff, isLive, isFinished, getTeamInitials } from '@/lib/utils';
import { StatusBadge } from '@/components/ui/Badge';
import type { FixtureItem } from '@/lib/types';

interface MatchCardProps {
  fixture: FixtureItem;
  compact?: boolean;
  className?: string;
}

export function MatchCard({ fixture, compact = false, className }: MatchCardProps) {
  const { fixture: info, teams, goals, league } = fixture;
  const status = info.status.short;
  const live = isLive(status);
  const finished = isFinished(status);
  const showScore = live || finished || status === 'HT';
  const kickoff = formatKickoff(info.date);

  return (
    <Link
      href={`/match/${info.id}`}
      className={cn(
        'group flex items-center gap-3 rounded-xl border border-slate-800/80 bg-slate-900 px-4 py-3',
        'transition hover:border-slate-700 hover:bg-slate-800/70',
        'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
        live && 'border-red-500/20 bg-red-500/5 hover:border-red-500/30',
        compact ? 'py-2' : 'py-3',
        className,
      )}
      aria-label={`${teams.home.name} vs ${teams.away.name}, ${showScore ? `${goals.home ?? '?'} - ${goals.away ?? '?'}` : kickoff}`}
    >
      {/* Home team */}
      <TeamSide team={teams.home} align="left" compact={compact} />

      {/* Center: score / time / status */}
      <div className="flex min-w-[80px] flex-col items-center gap-1">
        {showScore ? (
          <div className="flex items-center gap-2 text-lg font-bold tabular-nums">
            <span className={cn(teams.home.winner === true && 'text-white', teams.home.winner === false && 'text-slate-500')}>
              {goals.home ?? '?'}
            </span>
            <span className="text-slate-600">–</span>
            <span className={cn(teams.away.winner === true && 'text-white', teams.away.winner === false && 'text-slate-500')}>
              {goals.away ?? '?'}
            </span>
          </div>
        ) : (
          <span className="text-sm font-semibold tabular-nums text-slate-300">{kickoff}</span>
        )}
        <StatusBadge status={status} elapsed={info.status.elapsed} compact />
      </div>

      {/* Away team */}
      <TeamSide team={teams.away} align="right" compact={compact} />
    </Link>
  );
}

// ── Sub-component ──────────────────────────────────────────────────────────────

interface TeamSideProps {
  team: FixtureItem['teams']['home'];
  align: 'left' | 'right';
  compact: boolean;
}

function TeamSide({ team, align, compact }: TeamSideProps) {
  return (
    <div
      className={cn(
        'flex flex-1 items-center gap-2 overflow-hidden',
        align === 'right' && 'flex-row-reverse',
      )}
    >
      {/* Logo */}
      <div className={cn('shrink-0', compact ? 'h-6 w-6' : 'h-8 w-8')}>
        {team.logo ? (
          <Image
            src={team.logo}
            alt={team.name}
            width={compact ? 24 : 32}
            height={compact ? 24 : 32}
            className="h-full w-full object-contain"
            onError={() => {}} // Fallback géré par le browser
          />
        ) : (
          <span className="flex h-full w-full items-center justify-center rounded-full bg-slate-700 text-[10px] font-bold text-slate-300">
            {getTeamInitials(team.name)}
          </span>
        )}
      </div>

      {/* Name */}
      <span
        className={cn(
          'truncate text-sm font-medium text-slate-200 group-hover:text-white',
          team.winner === false && 'text-slate-500',
          team.winner === true && 'text-white',
          align === 'right' && 'text-right',
        )}
      >
        {team.name}
      </span>
    </div>
  );
}

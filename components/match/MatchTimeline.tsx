import Image from 'next/image';
import { Goal, Square, ArrowLeftRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { FixtureEvent, FixtureItem } from '@/lib/types';

interface MatchTimelineProps {
  events: FixtureEvent[];
  fixture: FixtureItem;
}

export function MatchTimeline({ events, fixture }: MatchTimelineProps) {
  if (!events.length) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        Événements non disponibles
      </div>
    );
  }

  const homeId = fixture.teams.home.id;

  return (
    <div className="space-y-1">
      {events.map((event, idx) => {
        const isHome = event.team.id === homeId;
        return (
          <EventRow key={idx} event={event} isHome={isHome} />
        );
      })}
    </div>
  );
}

interface EventRowProps {
  event: FixtureEvent;
  isHome: boolean;
}

function EventRow({ event, isHome }: EventRowProps) {
  const { icon, color } = getEventStyle(event);
  const minute = `${event.time.elapsed}${event.time.extra ? '+' + event.time.extra : ''}'`;

  return (
    <div
      className={cn(
        'flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition hover:bg-slate-800/50',
        isHome ? 'flex-row' : 'flex-row-reverse',
      )}
    >
      {/* Player info */}
      <div className={cn('flex-1', isHome ? 'text-left' : 'text-right')}>
        <span className="font-medium text-slate-200">
          {event.player.name ?? '—'}
        </span>
        {event.assist?.name && (
          <span className="ml-1 text-xs text-slate-500">({event.assist.name})</span>
        )}
        {event.type === 'subst' && event.assist?.name && (
          <div className={cn('text-xs text-slate-500', isHome ? '' : 'text-right')}>
            <span className="text-red-400">↓ {event.player.name}</span>
            {' / '}
            <span className="text-emerald-400">↑ {event.assist.name}</span>
          </div>
        )}
        <div className="text-xs text-slate-500">{event.detail}</div>
      </div>

      {/* Icon + minute */}
      <div className="flex flex-col items-center gap-0.5">
        <div className={cn('flex h-7 w-7 items-center justify-center rounded-full', color)}>
          {icon}
        </div>
        <span className="text-[10px] tabular-nums text-slate-500">{minute}</span>
      </div>

      {/* Spacer for other side */}
      <div className="flex-1" />
    </div>
  );
}

function getEventStyle(event: FixtureEvent): { icon: React.ReactNode; color: string } {
  switch (event.type) {
    case 'Goal':
      if (event.detail === 'Own Goal') {
        return { icon: <Goal className="h-3.5 w-3.5" />, color: 'bg-orange-500/20 text-orange-400' };
      }
      if (event.detail === 'Penalty') {
        return { icon: <Goal className="h-3.5 w-3.5" />, color: 'bg-emerald-500/30 text-emerald-300' };
      }
      return { icon: <Goal className="h-3.5 w-3.5" />, color: 'bg-emerald-500/20 text-emerald-400' };

    case 'Card':
      if (event.detail === 'Red Card' || event.detail === 'Second Yellow card') {
        return { icon: <Square className="h-3 w-3 fill-current" />, color: 'bg-red-500/20 text-red-400' };
      }
      return { icon: <Square className="h-3 w-3 fill-current" />, color: 'bg-amber-500/20 text-amber-400' };

    case 'subst':
      return { icon: <ArrowLeftRight className="h-3.5 w-3.5" />, color: 'bg-blue-500/20 text-blue-400' };

    default:
      return { icon: <span className="text-[10px]">!</span>, color: 'bg-slate-700 text-slate-400' };
  }
}

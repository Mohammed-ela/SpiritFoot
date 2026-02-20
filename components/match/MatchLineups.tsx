import Image from 'next/image';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import type { TeamLineup } from '@/lib/types';

interface MatchLineupsProps {
  lineups: TeamLineup[];
}

const POS_LABELS: Record<string, string> = {
  G: 'GB',
  D: 'DEF',
  M: 'MIL',
  F: 'ATT',
};

export function MatchLineups({ lineups }: MatchLineupsProps) {
  if (!lineups.length) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        Compositions non disponibles
      </div>
    );
  }

  return (
    <div className="grid gap-6 md:grid-cols-2">
      {lineups.map((lineup) => (
        <LineupCard key={lineup.team.id} lineup={lineup} />
      ))}
    </div>
  );
}

function LineupCard({ lineup }: { lineup: TeamLineup }) {
  const { team, formation, startXI, substitutes, coach } = lineup;

  const grouped = groupByRow(startXI.map((p) => p.player));

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
        {team.logo && (
          <Image src={team.logo} alt={team.name} width={24} height={24} className="h-6 w-6 object-contain" />
        )}
        <div>
          <p className="font-semibold text-slate-200">{team.name}</p>
          <p className="text-xs text-slate-500">{formation}</p>
        </div>
      </div>

      {/* Formation grid (visual) */}
      <div className="bg-emerald-900/10 px-4 py-6">
        <div className="flex flex-col gap-4">
          {grouped.map((row, ri) => (
            <div key={ri} className="flex justify-around">
              {row.map((player) => (
                <div key={player.id} className="flex flex-col items-center gap-1">
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-700 text-xs font-bold text-white">
                    {player.number}
                  </div>
                  <span className="max-w-[56px] truncate text-center text-[10px] text-slate-300">
                    {getShortName(player.name)}
                  </span>
                  <span className="text-[9px] font-semibold text-slate-600">
                    {POS_LABELS[player.pos] || player.pos}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Substitutes */}
      {substitutes.length > 0 && (
        <div className="border-t border-slate-800 px-4 py-3">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">Remplaçants</p>
          <div className="space-y-1">
            {substitutes.map((s) => (
              <div key={s.player.id} className="flex items-center gap-2 text-xs text-slate-400">
                <span className="w-5 text-right font-mono text-slate-600">{s.player.number}</span>
                <span className="text-slate-500">{POS_LABELS[s.player.pos] || s.player.pos}</span>
                <span>{s.player.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Coach */}
      {coach.name && (
        <div className="border-t border-slate-800 px-4 py-2.5 text-xs text-slate-500">
          <span className="font-semibold">Entraîneur:</span> {coach.name}
        </div>
      )}
    </div>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

type Player = TeamLineup['startXI'][0]['player'];

function groupByRow(players: Player[]): Player[][] {
  // Utilise le champ grid ("row:col") pour grouper
  const rowMap = new Map<number, Player[]>();
  for (const p of players) {
    const row = p.grid ? parseInt(p.grid.split(':')[0]) : 0;
    if (!rowMap.has(row)) rowMap.set(row, []);
    rowMap.get(row)!.push(p);
  }
  // Trie les rangées (1=GK, puis défenseurs, milieux, attaquants)
  return Array.from(rowMap.entries())
    .sort(([a], [b]) => a - b)
    .map(([, players]) => players.sort((a, b) => {
      const colA = a.grid ? parseInt(a.grid.split(':')[1]) : 0;
      const colB = b.grid ? parseInt(b.grid.split(':')[1]) : 0;
      return colA - colB;
    }));
}

function getShortName(name: string): string {
  const parts = name.split(' ');
  if (parts.length === 1) return name;
  // "Bruno Fernandes" → "B. Fernandes"
  return `${parts[0][0]}. ${parts[parts.length - 1]}`;
}

import { cn, parsePct, formatStatValue } from '@/lib/utils';
import type { TeamStatistics } from '@/lib/types';

interface MatchStatsProps {
  statistics: TeamStatistics[];
}

const STAT_LABELS: Record<string, string> = {
  'Shots on Goal': 'Tirs cadrés',
  'Shots off Goal': 'Tirs non cadrés',
  'Total Shots': 'Total tirs',
  'Blocked Shots': 'Tirs bloqués',
  'Shots insidebox': 'Tirs dans la surface',
  'Shots outsidebox': 'Tirs hors surface',
  'Fouls': 'Fautes',
  'Corner Kicks': 'Corners',
  'Offsides': 'Hors-jeux',
  'Ball Possession': 'Possession',
  'Yellow Cards': 'Cartons jaunes',
  'Red Cards': 'Cartons rouges',
  'Goalkeeper Saves': 'Arrêts',
  'Total passes': 'Passes totales',
  'Passes accurate': 'Passes réussies',
  'Passes %': 'Précision passes',
};

const PRIORITY_STATS = [
  'Ball Possession',
  'Total Shots',
  'Shots on Goal',
  'Fouls',
  'Corner Kicks',
  'Offsides',
  'Yellow Cards',
  'Red Cards',
];

export function MatchStats({ statistics }: MatchStatsProps) {
  if (!statistics.length || statistics.length < 2) {
    return (
      <div className="py-8 text-center text-sm text-slate-500">
        Statistiques non disponibles
      </div>
    );
  }

  const [home, away] = statistics;

  // Crée un map des stats par type
  const homeMap = new Map(home.statistics.map((s) => [s.type, s.value]));
  const awayMap = new Map(away.statistics.map((s) => [s.type, s.value]));

  // Filtre et trie selon priorité
  const statKeys = PRIORITY_STATS.filter((k) => homeMap.has(k) || awayMap.has(k));

  return (
    <div className="space-y-4">
      {/* Team headers */}
      <div className="flex items-center justify-between text-sm font-semibold text-slate-300">
        <span className="truncate">{home.team.name}</span>
        <span className="truncate text-right">{away.team.name}</span>
      </div>

      {/* Stats */}
      <div className="space-y-3">
        {statKeys.map((key) => {
          const homeVal = homeMap.get(key) ?? 0;
          const awayVal = awayMap.get(key) ?? 0;
          const isPct = key === 'Ball Possession' || key === 'Passes %';

          const homeNum = isPct ? parsePct(homeVal) : Number(formatStatValue(homeVal));
          const awayNum = isPct ? parsePct(awayVal) : Number(formatStatValue(awayVal));
          const total = homeNum + awayNum || 1;
          const homeRatio = homeNum / total;

          return (
            <StatRow
              key={key}
              label={STAT_LABELS[key] ?? key}
              homeVal={formatStatValue(homeVal)}
              awayVal={formatStatValue(awayVal)}
              homeRatio={homeRatio}
            />
          );
        })}
      </div>
    </div>
  );
}

interface StatRowProps {
  label: string;
  homeVal: string;
  awayVal: string;
  homeRatio: number; // 0–1
}

function StatRow({ label, homeVal, awayVal, homeRatio }: StatRowProps) {
  const awayRatio = 1 - homeRatio;

  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold tabular-nums text-slate-200">{homeVal}</span>
        <span className="text-slate-500">{label}</span>
        <span className="font-semibold tabular-nums text-slate-200">{awayVal}</span>
      </div>
      <div className="flex h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-l-full bg-brand-500 transition-all"
          style={{ width: `${homeRatio * 100}%` }}
        />
        <div
          className="h-full rounded-r-full bg-slate-500 transition-all"
          style={{ width: `${awayRatio * 100}%` }}
        />
      </div>
    </div>
  );
}

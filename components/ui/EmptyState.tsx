import { Calendar, Radio, Trophy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface EmptyStateProps {
  type?: 'live' | 'fixtures' | 'results' | 'standings' | 'generic';
  message?: string;
  className?: string;
}

const CONFIGS = {
  live: {
    icon: Radio,
    title: 'Aucun match en direct',
    subtitle: 'Consultez les matchs à venir dans l\'onglet Aujourd\'hui.',
  },
  fixtures: {
    icon: Calendar,
    title: 'Aucun match prévu',
    subtitle: 'Il n\'y a pas de match programmé pour cette date.',
  },
  results: {
    icon: Trophy,
    title: 'Aucun résultat',
    subtitle: 'Aucun match terminé pour cette date.',
  },
  standings: {
    icon: Trophy,
    title: 'Classement indisponible',
    subtitle: 'Le classement n\'est pas encore disponible.',
  },
  generic: {
    icon: Calendar,
    title: 'Aucune donnée',
    subtitle: 'Aucun contenu pour le moment.',
  },
};

export function EmptyState({ type = 'generic', message, className }: EmptyStateProps) {
  const config = CONFIGS[type];
  const Icon = config.icon;

  return (
    <div
      className={cn(
        'flex flex-col items-center gap-3 rounded-xl border border-slate-800/60 bg-slate-900/50 px-6 py-12 text-center',
        className,
      )}
      aria-live="polite"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-800">
        <Icon className="h-6 w-6 text-slate-500" aria-hidden="true" />
      </div>
      <div>
        <p className="font-semibold text-slate-300">{config.title}</p>
        <p className="mt-1 text-sm text-slate-500">{message || config.subtitle}</p>
      </div>
    </div>
  );
}

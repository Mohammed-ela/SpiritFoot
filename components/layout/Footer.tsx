import Link from 'next/link';
import { LEAGUES } from '@/config/leagues';

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-16 border-t border-slate-800/60 bg-slate-950">
      <div className="mx-auto max-w-7xl px-4 py-10">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2 font-bold text-white">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-lg">⚽</span>
              <span>Spirit<span className="text-brand-400">Foot</span></span>
            </Link>
            <p className="mt-3 text-sm text-slate-500">
              Scores en direct, résultats et classements des championnats européens.
            </p>
          </div>

          {/* Navigation */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Navigation</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {[
                { href: '/live', label: 'En direct' },
                { href: '/today', label: "Aujourd'hui" },
                { href: '/results', label: 'Résultats' },
              ].map(({ href, label }) => (
                <li key={href}>
                  <Link href={href} className="transition hover:text-slate-200 focus:outline-none focus-visible:underline">
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Ligues */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Championnats</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {LEAGUES.filter((l) => l.tier === 1).map((league) => (
                <li key={league.id}>
                  <Link
                    href={`/league/${league.slug}`}
                    className="transition hover:text-slate-200 focus:outline-none focus-visible:underline"
                  >
                    {league.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Coupes */}
          <div>
            <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">Coupes</h3>
            <ul className="space-y-2 text-sm text-slate-400">
              {LEAGUES.filter((l) => l.tier === 2).map((league) => (
                <li key={league.id}>
                  <Link
                    href={`/league/${league.slug}`}
                    className="transition hover:text-slate-200 focus:outline-none focus-visible:underline"
                  >
                    {league.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-slate-800/60 pt-6 sm:flex-row">
          <p className="text-xs text-slate-600">
            © {year} SpiritFoot. Données fournies par{' '}
            <span className="text-slate-500">API-Football</span>.
          </p>
          <p className="text-xs text-slate-600">
            Fait avec ⚽ pour les passionnés de football.
          </p>
        </div>
      </div>
    </footer>
  );
}

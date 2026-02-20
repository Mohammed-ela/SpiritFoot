'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Radio, Calendar, Trophy, Home, Menu, X, ChevronDown, Moon, Sun } from 'lucide-react';
import { cn } from '@/lib/utils';
import { SearchBar } from '@/components/search/SearchBar';
import { LEAGUES } from '@/config/leagues';
import { useTheme } from './Providers';

const NAV_LINKS = [
  { href: '/', label: 'Accueil', icon: Home },
  { href: '/live', label: 'Live', icon: Radio },
  { href: '/today', label: "Aujourd'hui", icon: Calendar },
  { href: '/results', label: 'Résultats', icon: Trophy },
];

export function Header() {
  const pathname = usePathname();
  const { theme, toggleTheme } = useTheme();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [leagueOpen, setLeagueOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-slate-950/95 backdrop-blur-sm">
      <div className="mx-auto max-w-7xl px-4">
        {/* Main row */}
        <div className="flex h-14 items-center gap-4">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 font-bold text-white shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded"
            aria-label="SpiritFoot — Accueil"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white text-lg">
              ⚽
            </span>
            <span className="hidden sm:block text-lg tracking-tight">
              Spirit<span className="text-brand-400">Foot</span>
            </span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Navigation principale">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition',
                    'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                    isActive
                      ? 'bg-brand-500/10 text-brand-400'
                      : 'text-slate-400 hover:bg-slate-800/60 hover:text-slate-200',
                  )}
                  aria-current={isActive ? 'page' : undefined}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                  {label}
                </Link>
              );
            })}

            {/* League dropdown */}
            <div className="relative">
              <button
                onClick={() => setLeagueOpen((v) => !v)}
                onBlur={() => setTimeout(() => setLeagueOpen(false), 200)}
                className={cn(
                  'flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium text-slate-400 transition',
                  'hover:bg-slate-800/60 hover:text-slate-200',
                  'focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500',
                  leagueOpen && 'bg-slate-800/60 text-slate-200',
                )}
                aria-haspopup="listbox"
                aria-expanded={leagueOpen}
              >
                Ligues
                <ChevronDown className={cn('h-3 w-3 transition-transform', leagueOpen && 'rotate-180')} />
              </button>

              {leagueOpen && (
                <div
                  role="listbox"
                  className="absolute left-0 top-full mt-1 w-52 overflow-hidden rounded-xl border border-slate-700 bg-slate-800 shadow-2xl animate-slide-in"
                >
                  {LEAGUES.map((league) => (
                    <Link
                      key={league.id}
                      href={`/league/${league.slug}`}
                      onClick={() => setLeagueOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-slate-300 transition hover:bg-slate-700 hover:text-white focus:outline-none focus-visible:bg-slate-700"
                    >
                      <Image
                        src={league.logo}
                        alt={league.name}
                        width={16}
                        height={16}
                        className="h-4 w-4 object-contain"
                      />
                      {league.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </nav>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Search */}
          <div className="hidden sm:block w-56 lg:w-72">
            <SearchBar />
          </div>

          {/* Theme toggle */}
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Activer le mode clair' : 'Activer le mode sombre'}
            className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-400 transition hover:border-slate-600 hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="flex md:hidden h-8 w-8 items-center justify-center rounded-lg border border-slate-700 text-slate-400 transition hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
            aria-label={mobileOpen ? 'Fermer le menu' : 'Ouvrir le menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-slate-800 py-3 md:hidden animate-slide-in">
            {/* Mobile search */}
            <div className="mb-3">
              <SearchBar />
            </div>

            <nav className="flex flex-col gap-1" aria-label="Navigation mobile">
              {NAV_LINKS.map(({ href, label, icon: Icon }) => {
                const isActive = href === '/' ? pathname === '/' : pathname.startsWith(href);
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium transition',
                      isActive
                        ? 'bg-brand-500/10 text-brand-400'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200',
                    )}
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </Link>
                );
              })}

              <div className="mt-2 border-t border-slate-800 pt-2">
                <p className="px-3 pb-1 text-xs font-semibold uppercase tracking-wider text-slate-600">
                  Ligues
                </p>
                {LEAGUES.slice(0, 5).map((league) => (
                  <Link
                    key={league.id}
                    href={`/league/${league.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-slate-400 hover:bg-slate-800 hover:text-slate-200"
                  >
                    <Image
                      src={league.logo}
                      alt={league.name}
                      width={16}
                      height={16}
                      className="h-4 w-4 object-contain"
                    />
                    {league.name}
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}

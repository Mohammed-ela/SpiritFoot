import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { format, parseISO, isToday, isTomorrow, isYesterday } from 'date-fns';
import { fr } from 'date-fns/locale';
import type { FixtureItem, FixtureStatus, FixtureStatusLabel } from './types';

// ─── CSS class utility ────────────────────────────────────────────────────────

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// ─── Statut du match ──────────────────────────────────────────────────────────

/** Statuts considérés "en direct" */
export const LIVE_STATUSES: FixtureStatus[] = ['1H', '2H', 'ET', 'BT', 'P', 'INT', 'HT'];

/** Statuts "terminé" */
export const FINISHED_STATUSES: FixtureStatus[] = ['FT', 'AET', 'PEN'];

/** Statuts "à venir" */
export const UPCOMING_STATUSES: FixtureStatus[] = ['TBD', 'NS'];

export function isLive(status: FixtureStatus): boolean {
  return LIVE_STATUSES.includes(status);
}

export function isFinished(status: FixtureStatus): boolean {
  return FINISHED_STATUSES.includes(status);
}

export function isUpcoming(status: FixtureStatus): boolean {
  return UPCOMING_STATUSES.includes(status);
}

/** Traduit le statut court en étiquette FR */
export function getStatusLabel(status: FixtureStatus, elapsed?: number | null): FixtureStatusLabel {
  if (status === 'HT') return 'HT';
  if (LIVE_STATUSES.includes(status)) return 'LIVE';
  if (FINISHED_STATUSES.includes(status)) return 'FT';
  if (['PST', 'SUSP'].includes(status)) return 'REPORTÉ';
  if (['CANC', 'ABD'].includes(status)) return 'ANNULÉ';
  if (status === 'TBD') return 'TBD';
  return 'À VENIR';
}

/** Couleur Tailwind selon statut */
export function getStatusColor(status: FixtureStatus): string {
  if (status === 'HT') return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
  if (LIVE_STATUSES.includes(status)) return 'bg-red-500/20 text-red-400 border-red-500/30';
  if (FINISHED_STATUSES.includes(status)) return 'bg-slate-500/20 text-slate-400 border-slate-500/30';
  if (['PST', 'SUSP', 'CANC', 'ABD'].includes(status)) return 'bg-orange-500/20 text-orange-400 border-orange-500/30';
  return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
}

// ─── Formatage des dates ──────────────────────────────────────────────────────

/** Format: HH:mm (Paris) */
export function formatKickoff(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    return format(date, 'HH:mm');
  } catch {
    return '--:--';
  }
}

/** Format: 24 avr. 2025 */
export function formatDate(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    return format(date, 'd MMM yyyy', { locale: fr });
  } catch {
    return dateStr;
  }
}

/** Retourne "Aujourd'hui", "Hier", "Demain" ou la date formatée */
export function formatRelativeDate(dateStr: string): string {
  try {
    const date = parseISO(dateStr);
    if (isToday(date)) return "Aujourd'hui";
    if (isYesterday(date)) return 'Hier';
    if (isTomorrow(date)) return 'Demain';
    return format(date, 'EEEE d MMMM', { locale: fr });
  } catch {
    return dateStr;
  }
}

/** Date au format YYYY-MM-DD pour les appels API */
export function toApiDate(date: Date): string {
  return format(date, 'yyyy-MM-dd');
}

/** Aujourd'hui en format API */
export function todayApiDate(): string {
  return toApiDate(new Date());
}

// ─── Groupement de fixtures ───────────────────────────────────────────────────

export function groupFixturesByLeague(fixtures: FixtureItem[]) {
  const map = new Map<
    number,
    { leagueId: number; leagueName: string; leagueLogo: string; leagueCountry: string; fixtures: FixtureItem[] }
  >();

  for (const f of fixtures) {
    const id = f.league.id;
    if (!map.has(id)) {
      map.set(id, {
        leagueId: id,
        leagueName: f.league.name,
        leagueLogo: f.league.logo,
        leagueCountry: f.league.country,
        fixtures: [],
      });
    }
    map.get(id)!.fixtures.push(f);
  }

  return Array.from(map.values());
}

// ─── Utilitaires divers ───────────────────────────────────────────────────────

/** Couleur selon le résultat (W/D/L) */
export function getFormColor(char: string): string {
  switch (char.toUpperCase()) {
    case 'W': return 'bg-emerald-500';
    case 'D': return 'bg-amber-500';
    case 'L': return 'bg-red-500';
    default: return 'bg-slate-600';
  }
}

/** Initiales d'un nom d'équipe pour le fallback logo */
export function getTeamInitials(name: string): string {
  return name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .substring(0, 3)
    .toUpperCase();
}

/** Formatte les statistiques de possession (string | number | null → string) */
export function formatStatValue(value: string | number | null): string {
  if (value === null || value === undefined) return '0';
  return String(value);
}

/** Convertit "55%" → 55 */
export function parsePct(value: string | number | null): number {
  if (value === null) return 0;
  const s = String(value).replace('%', '');
  return parseInt(s, 10) || 0;
}

/** Tronque un texte */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.substring(0, maxLen - 1) + '…';
}

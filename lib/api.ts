/**
 * Client API côté navigateur
 * Appelle nos Route Handlers Next.js (proxy serverless) — jamais l'API externe directement.
 * La clé API reste strictement côté serveur.
 */

import type {
  FixtureItem,
  StandingsLeague,
  MatchDetail,
  TeamWithVenue,
  TeamSearchResult,
} from './types';
import type { LeagueConfig } from '@/config/leagues';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const BASE = '/api';

async function apiFetch<T>(path: string, params?: Record<string, string>): Promise<T> {
  const url = new URL(path, typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000');
  if (params) {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== undefined && v !== '') url.searchParams.set(k, v);
    });
  }

  const res = await fetch(url.toString(), {
    headers: { 'Content-Type': 'application/json' },
  });

  if (res.status === 429) {
    throw new ApiError('Trop de requêtes. Veuillez réessayer dans quelques secondes.', 429);
  }

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(body?.error || `Erreur serveur (${res.status})`, res.status);
  }

  return res.json() as Promise<T>;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isRateLimit() {
    return this.status === 429;
  }
}

// ─── Fixtures ─────────────────────────────────────────────────────────────────

/** Récupère les matchs en direct */
export async function fetchLiveFixtures(): Promise<FixtureItem[]> {
  return apiFetch<FixtureItem[]>(`${BASE}/fixtures`, { live: 'true' });
}

/** Récupère les matchs du jour (ou d'une date donnée) */
export async function fetchTodayFixtures(date?: string): Promise<FixtureItem[]> {
  const params: Record<string, string> = {};
  if (date) params.date = date;
  return apiFetch<FixtureItem[]>(`${BASE}/fixtures`, params);
}

/** Récupère les résultats (FT) d'une date */
export async function fetchResults(date: string): Promise<FixtureItem[]> {
  return apiFetch<FixtureItem[]>(`${BASE}/fixtures`, { date, status: 'FT' });
}

/** Récupère les fixtures d'une ligue */
export async function fetchLeagueFixtures(leagueId: number, season: number, date?: string): Promise<FixtureItem[]> {
  const params: Record<string, string> = {
    league: String(leagueId),
    season: String(season),
  };
  if (date) params.date = date;
  return apiFetch<FixtureItem[]>(`${BASE}/fixtures`, params);
}

// ─── Classements ─────────────────────────────────────────────────────────────

export async function fetchStandings(leagueId: number, season: number): Promise<StandingsLeague | null> {
  return apiFetch<StandingsLeague | null>(`${BASE}/standings`, {
    league: String(leagueId),
    season: String(season),
  });
}

// ─── Match détail ─────────────────────────────────────────────────────────────

export async function fetchMatch(fixtureId: number): Promise<MatchDetail | null> {
  return apiFetch<MatchDetail | null>(`${BASE}/match`, { id: String(fixtureId) });
}

// ─── Équipe ───────────────────────────────────────────────────────────────────

export async function fetchTeam(teamId: number): Promise<{
  info: TeamWithVenue | null;
  fixtures: FixtureItem[];
}> {
  return apiFetch(`${BASE}/team`, { id: String(teamId) });
}

// ─── Recherche ────────────────────────────────────────────────────────────────

export async function fetchTeamSearch(query: string): Promise<TeamSearchResult[]> {
  return apiFetch<TeamSearchResult[]>(`${BASE}/search`, { team: query });
}

// ─── Ligues ───────────────────────────────────────────────────────────────────

export async function fetchLeagues(): Promise<LeagueConfig[]> {
  return apiFetch<LeagueConfig[]>(`${BASE}/leagues`);
}

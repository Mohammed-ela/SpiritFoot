/**
 * Types TypeScript pour les réponses de API-Football v3
 * Documentation: https://www.api-football.com/documentation-v3
 */

// ─── Réponse générique API ────────────────────────────────────────────────────

export interface ApiResponse<T> {
  get: string;
  parameters: Record<string, string | number>;
  errors: string[] | Record<string, string>;
  results: number;
  paging: { current: number; total: number };
  response: T[];
}

// ─── Fixture (match) ──────────────────────────────────────────────────────────

export type FixtureStatus =
  | 'TBD' | 'NS'          // À venir
  | '1H' | '2H' | 'ET' | 'BT' | 'P' | 'INT' // En cours
  | 'HT'                  // Mi-temps
  | 'FT' | 'AET' | 'PEN' // Terminé
  | 'PST' | 'CANC' | 'ABD' | 'AWD' | 'WO' | 'SUSP'; // Reporté/Annulé

export interface FixtureStatusObj {
  long: string;
  short: FixtureStatus;
  elapsed: number | null;
}

export interface FixtureVenue {
  id: number | null;
  name: string | null;
  city: string | null;
}

export interface FixtureInfo {
  id: number;
  referee: string | null;
  timezone: string;
  date: string;  // ISO 8601
  timestamp: number;
  periods: { first: number | null; second: number | null };
  venue: FixtureVenue;
  status: FixtureStatusObj;
}

export interface FixtureLeague {
  id: number;
  name: string;
  country: string;
  logo: string;
  flag: string | null;
  season: number;
  round: string;
}

export interface FixtureTeam {
  id: number;
  name: string;
  logo: string;
  winner: boolean | null;
}

export interface FixtureTeams {
  home: FixtureTeam;
  away: FixtureTeam;
}

export interface FixtureScore {
  home: number | null;
  away: number | null;
}

export interface FixtureScores {
  halftime: FixtureScore;
  fulltime: FixtureScore;
  extratime: FixtureScore;
  penalty: FixtureScore;
}

export interface FixtureItem {
  fixture: FixtureInfo;
  league: FixtureLeague;
  teams: FixtureTeams;
  goals: FixtureScore;
  score: FixtureScores;
}

// ─── Événements (buts, cartons, remplacements) ────────────────────────────────

export type EventType = 'Goal' | 'Card' | 'subst' | 'Var';

export interface FixtureEvent {
  time: { elapsed: number; extra: number | null };
  team: { id: number; name: string; logo: string };
  player: { id: number | null; name: string | null };
  assist: { id: number | null; name: string | null };
  type: EventType;
  detail: string;
  comments: string | null;
}

// ─── Statistiques ─────────────────────────────────────────────────────────────

export interface StatisticValue {
  type: string;
  value: string | number | null;
}

export interface TeamStatistics {
  team: { id: number; name: string; logo: string };
  statistics: StatisticValue[];
}

// ─── Compositions (lineups) ───────────────────────────────────────────────────

export interface LineupPlayer {
  player: {
    id: number;
    name: string;
    number: number;
    pos: string; // G, D, M, F
    grid: string | null; // ex: "1:1"
  };
}

export interface TeamLineup {
  team: {
    id: number;
    name: string;
    logo: string;
    colors: {
      player: { primary: string; number: string; border: string } | null;
      goalkeeper: { primary: string; number: string; border: string } | null;
    } | null;
  };
  coach: { id: number | null; name: string | null; photo: string | null };
  formation: string;
  startXI: LineupPlayer[];
  substitutes: LineupPlayer[];
}

// ─── Classements ─────────────────────────────────────────────────────────────

export interface StandingStats {
  played: number;
  win: number;
  draw: number;
  lose: number;
  goals: { for: number; against: number };
}

export interface StandingItem {
  rank: number;
  team: { id: number; name: string; logo: string };
  points: number;
  goalsDiff: number;
  group: string;
  form: string | null;
  status: string;
  description: string | null;
  all: StandingStats;
  home: StandingStats;
  away: StandingStats;
  update: string;
}

export interface StandingsLeague {
  id: number;
  name: string;
  country: string;
  logo: string;
  flag: string | null;
  season: number;
  standings: StandingItem[][];
}

// ─── Équipe ───────────────────────────────────────────────────────────────────

export interface TeamInfo {
  id: number;
  name: string;
  code: string | null;
  country: string | null;
  founded: number | null;
  national: boolean;
  logo: string;
}

export interface VenueInfo {
  id: number | null;
  name: string | null;
  address: string | null;
  city: string | null;
  capacity: number | null;
  surface: string | null;
  image: string | null;
}

export interface TeamWithVenue {
  team: TeamInfo;
  venue: VenueInfo;
}

// ─── Recherche d'équipes ──────────────────────────────────────────────────────

export interface TeamSearchResult {
  team: TeamInfo;
  venue: VenueInfo;
}

// ─── Réponse complète d'un match ──────────────────────────────────────────────

export interface MatchDetail {
  fixture: FixtureItem;
  events: FixtureEvent[];
  lineups: TeamLineup[];
  statistics: TeamStatistics[];
}

// ─── État UI ──────────────────────────────────────────────────────────────────

export type FixtureStatusLabel = 'LIVE' | 'HT' | 'FT' | 'À VENIR' | 'REPORTÉ' | 'ANNULÉ' | 'TBD';

export interface GroupedFixtures {
  leagueId: number;
  leagueName: string;
  leagueLogo: string;
  leagueCountry: string;
  fixtures: FixtureItem[];
}

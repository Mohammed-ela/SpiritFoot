/**
 * Configuration des ligues européennes majeures
 * IDs provenant de API-Football (api-sports.io)
 * Voir : https://www.api-football.com/documentation-v3#tag/Leagues
 */

export interface LeagueConfig {
  id: number;
  slug: string;
  name: string;
  shortName: string;
  country: string;
  countryCode: string;
  logo: string;
  flag: string;
  tier: 1 | 2 | 3; // 1=top, 2=cup/continental, 3=other
  defaultSeason: number;
  type: 'league' | 'cup';
}

const DEFAULT_SEASON = parseInt(process.env.DEFAULT_SEASON || '2024', 10);

export const LEAGUES: LeagueConfig[] = [
  // ── Ligues nationales ──────────────────────────────────
  {
    id: 39,
    slug: 'premier-league',
    name: 'Premier League',
    shortName: 'PL',
    country: 'England',
    countryCode: 'GB',
    logo: 'https://media.api-sports.io/football/leagues/39.png',
    flag: 'https://media.api-sports.io/flags/gb.svg',
    tier: 1,
    defaultSeason: DEFAULT_SEASON,
    type: 'league',
  },
  {
    id: 140,
    slug: 'la-liga',
    name: 'La Liga',
    shortName: 'LL',
    country: 'Spain',
    countryCode: 'ES',
    logo: 'https://media.api-sports.io/football/leagues/140.png',
    flag: 'https://media.api-sports.io/flags/es.svg',
    tier: 1,
    defaultSeason: DEFAULT_SEASON,
    type: 'league',
  },
  {
    id: 135,
    slug: 'serie-a',
    name: 'Serie A',
    shortName: 'SA',
    country: 'Italy',
    countryCode: 'IT',
    logo: 'https://media.api-sports.io/football/leagues/135.png',
    flag: 'https://media.api-sports.io/flags/it.svg',
    tier: 1,
    defaultSeason: DEFAULT_SEASON,
    type: 'league',
  },
  {
    id: 78,
    slug: 'bundesliga',
    name: 'Bundesliga',
    shortName: 'BL',
    country: 'Germany',
    countryCode: 'DE',
    logo: 'https://media.api-sports.io/football/leagues/78.png',
    flag: 'https://media.api-sports.io/flags/de.svg',
    tier: 1,
    defaultSeason: DEFAULT_SEASON,
    type: 'league',
  },
  {
    id: 61,
    slug: 'ligue-1',
    name: 'Ligue 1',
    shortName: 'L1',
    country: 'France',
    countryCode: 'FR',
    logo: 'https://media.api-sports.io/football/leagues/61.png',
    flag: 'https://media.api-sports.io/flags/fr.svg',
    tier: 1,
    defaultSeason: DEFAULT_SEASON,
    type: 'league',
  },
  {
    id: 88,
    slug: 'eredivisie',
    name: 'Eredivisie',
    shortName: 'ED',
    country: 'Netherlands',
    countryCode: 'NL',
    logo: 'https://media.api-sports.io/football/leagues/88.png',
    flag: 'https://media.api-sports.io/flags/nl.svg',
    tier: 1,
    defaultSeason: DEFAULT_SEASON,
    type: 'league',
  },
  {
    id: 94,
    slug: 'primeira-liga',
    name: 'Primeira Liga',
    shortName: 'PrL',
    country: 'Portugal',
    countryCode: 'PT',
    logo: 'https://media.api-sports.io/football/leagues/94.png',
    flag: 'https://media.api-sports.io/flags/pt.svg',
    tier: 1,
    defaultSeason: DEFAULT_SEASON,
    type: 'league',
  },
  // ── Compétitions européennes ──────────────────────────
  {
    id: 2,
    slug: 'champions-league',
    name: 'Champions League',
    shortName: 'UCL',
    country: 'Europe',
    countryCode: 'EU',
    logo: 'https://media.api-sports.io/football/leagues/2.png',
    flag: 'https://media.api-sports.io/flags/eu.svg',
    tier: 2,
    defaultSeason: DEFAULT_SEASON,
    type: 'cup',
  },
  {
    id: 3,
    slug: 'europa-league',
    name: 'Europa League',
    shortName: 'UEL',
    country: 'Europe',
    countryCode: 'EU',
    logo: 'https://media.api-sports.io/football/leagues/3.png',
    flag: 'https://media.api-sports.io/flags/eu.svg',
    tier: 2,
    defaultSeason: DEFAULT_SEASON,
    type: 'cup',
  },
  {
    id: 848,
    slug: 'conference-league',
    name: 'UEFA Conference League',
    shortName: 'UECL',
    country: 'Europe',
    countryCode: 'EU',
    logo: 'https://media.api-sports.io/football/leagues/848.png',
    flag: 'https://media.api-sports.io/flags/eu.svg',
    tier: 2,
    defaultSeason: DEFAULT_SEASON,
    type: 'cup',
  },
];

/** Récupère une ligue par son slug */
export function getLeagueBySlug(slug: string): LeagueConfig | undefined {
  return LEAGUES.find((l) => l.slug === slug);
}

/** Récupère une ligue par son ID */
export function getLeagueById(id: number): LeagueConfig | undefined {
  return LEAGUES.find((l) => l.id === id);
}

/** IDs de toutes les ligues configurées */
export const ALL_LEAGUE_IDS = LEAGUES.map((l) => l.id);

/** Ligues de niveau 1 (championnats nationaux) */
export const TOP_LEAGUES = LEAGUES.filter((l) => l.tier === 1);

/** Compétitions continentales */
export const CONTINENTAL = LEAGUES.filter((l) => l.tier === 2);

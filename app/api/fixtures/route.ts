import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCached, setCached, TTL } from '@/lib/cache';
import type { FixtureItem, ApiResponse } from '@/lib/types';

// ─── Validation ───────────────────────────────────────────────────────────────

const QuerySchema = z.object({
  live: z.enum(['true', 'false', 'all']).optional(),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  league: z.string().regex(/^\d+$/).optional(),
  season: z.string().regex(/^\d{4}$/).optional(),
  status: z.string().optional(),
  team: z.string().regex(/^\d+$/).optional(),
});

// ─── Helper API Football ──────────────────────────────────────────────────────

const API_BASE = process.env.FOOTBALL_API_BASE_URL || 'https://v3.football.api-sports.io';

async function callApi(endpoint: string, params: Record<string, string>) {
  const apiKey = process.env.FOOTBALL_API_KEY;
  if (!apiKey) throw new Error('FOOTBALL_API_KEY non configurée');

  const url = new URL(`${API_BASE}/${endpoint}`);
  Object.entries(params).forEach(([k, v]) => v && url.searchParams.set(k, v));

  const response = await fetch(url.toString(), {
    headers: {
      'x-rapidapi-key': apiKey,
      'x-rapidapi-host': 'v3.football.api-sports.io',
    },
    cache: 'no-store',
  });

  if (response.status === 429) throw new Error('RATE_LIMITED');
  if (!response.ok) throw new Error(`Upstream error: ${response.status}`);

  return response.json() as Promise<ApiResponse<FixtureItem>>;
}

// ─── GET /api/fixtures ────────────────────────────────────────────────────────

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = Object.fromEntries(searchParams);

    const parseResult = QuerySchema.safeParse(raw);
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Paramètres invalides' }, { status: 400 });
    }

    const { live, date, league, season, status, team } = parseResult.data;
    const isLive = live === 'true' || live === 'all';

    // Clé de cache unique
    const cacheKey = `fixtures:${JSON.stringify(parseResult.data)}`;
    const cached = getCached<FixtureItem[]>(cacheKey);
    if (cached) {
      return NextResponse.json(cached, { headers: { 'X-Cache': 'HIT' } });
    }

    // Construction des paramètres API
    const apiParams: Record<string, string> = {};
    if (isLive) {
      apiParams.live = 'all';
    } else {
      const today = new Date().toISOString().slice(0, 10);
      if (date) apiParams.date = date;
      else if (!league && !team) apiParams.date = today;
      if (league) apiParams.league = league;
      if (season) apiParams.season = season;
      else apiParams.season = process.env.DEFAULT_SEASON || '2024';
      if (status) apiParams.status = status;
      if (team) apiParams.team = team;
    }

    const data = await callApi('fixtures', apiParams);
    const fixtures: FixtureItem[] = data.response || [];

    // TTL selon le contexte
    const ttl = isLive ? TTL.LIVE : TTL.TODAY;
    setCached(cacheKey, fixtures, ttl);

    return NextResponse.json(fixtures, {
      headers: {
        'Cache-Control': `public, s-maxage=${ttl}, stale-while-revalidate=10`,
        'X-Cache': 'MISS',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown error';

    if (message === 'RATE_LIMITED') {
      return NextResponse.json(
        { error: 'Limite de requêtes atteinte. Réessayez dans quelques secondes.' },
        { status: 429, headers: { 'Retry-After': '10' } },
      );
    }

    // Ne jamais logguer la clé API
    console.error('[/api/fixtures]', message.includes('FOOTBALL_API_KEY') ? 'Config error' : message);
    return NextResponse.json({ error: 'Erreur serveur. Réessayez.' }, { status: 502 });
  }
}

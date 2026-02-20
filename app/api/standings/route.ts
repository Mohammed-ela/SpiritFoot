import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCached, setCached, TTL } from '@/lib/cache';
import type { ApiResponse, StandingsLeague } from '@/lib/types';

const QuerySchema = z.object({
  league: z.string().regex(/^\d+$/),
  season: z.string().regex(/^\d{4}$/),
});

const API_BASE = process.env.FOOTBALL_API_BASE_URL || 'https://v3.football.api-sports.io';

async function callApi(params: Record<string, string>) {
  const apiKey = process.env.FOOTBALL_API_KEY;
  if (!apiKey) throw new Error('FOOTBALL_API_KEY non configurée');

  const url = new URL(`${API_BASE}/standings`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    headers: {
      'x-rapidapi-key': apiKey,
      'x-rapidapi-host': 'v3.football.api-sports.io',
    },
    cache: 'no-store',
  });

  if (res.status === 429) throw new Error('RATE_LIMITED');
  if (!res.ok) throw new Error(`Upstream error: ${res.status}`);

  return res.json() as Promise<ApiResponse<{ league: StandingsLeague }>>;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = Object.fromEntries(searchParams);

    const parseResult = QuerySchema.safeParse(raw);
    if (!parseResult.success) {
      return NextResponse.json({ error: 'league et season sont requis (ex: ?league=39&season=2024)' }, { status: 400 });
    }

    const { league, season } = parseResult.data;
    const cacheKey = `standings:${league}:${season}`;
    const cached = getCached<StandingsLeague>(cacheKey);
    if (cached) {
      return NextResponse.json(cached, { headers: { 'X-Cache': 'HIT' } });
    }

    const data = await callApi({ league, season });
    const leagueData: StandingsLeague | null = data.response?.[0]?.league ?? null;

    if (leagueData) {
      setCached(cacheKey, leagueData, TTL.STANDINGS);
    }

    return NextResponse.json(leagueData, {
      headers: {
        'Cache-Control': `public, s-maxage=${TTL.STANDINGS}, stale-while-revalidate=60`,
        'X-Cache': 'MISS',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown';

    if (message === 'RATE_LIMITED') {
      return NextResponse.json(
        { error: 'Limite de requêtes atteinte. Réessayez dans quelques secondes.' },
        { status: 429, headers: { 'Retry-After': '30' } },
      );
    }

    console.error('[/api/standings]', message.includes('FOOTBALL_API_KEY') ? 'Config error' : message);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 502 });
  }
}

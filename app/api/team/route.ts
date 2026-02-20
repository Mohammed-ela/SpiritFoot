import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCached, setCached, TTL } from '@/lib/cache';
import type { ApiResponse, TeamWithVenue, FixtureItem } from '@/lib/types';

const QuerySchema = z.object({
  id: z.string().regex(/^\d+$/),
});

const API_BASE = process.env.FOOTBALL_API_BASE_URL || 'https://v3.football.api-sports.io';
const DEFAULT_SEASON = process.env.DEFAULT_SEASON || '2024';

async function callApi<T>(endpoint: string, params: Record<string, string>): Promise<ApiResponse<T>> {
  const apiKey = process.env.FOOTBALL_API_KEY;
  if (!apiKey) throw new Error('FOOTBALL_API_KEY non configurée');

  const url = new URL(`${API_BASE}/${endpoint}`);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v));

  const res = await fetch(url.toString(), {
    headers: {
      'x-rapidapi-key': apiKey,
      'x-rapidapi-host': 'v3.football.api-sports.io',
    },
    cache: 'no-store',
  });

  if (res.status === 429) throw new Error('RATE_LIMITED');
  if (!res.ok) throw new Error(`Upstream: ${res.status}`);
  return res.json() as Promise<ApiResponse<T>>;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = Object.fromEntries(searchParams);

    const parseResult = QuerySchema.safeParse(raw);
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Paramètre id requis' }, { status: 400 });
    }

    const { id } = parseResult.data;
    const cacheKey = `team:${id}`;
    const cached = getCached<{ info: TeamWithVenue | null; fixtures: FixtureItem[] }>(cacheKey);
    if (cached) {
      return NextResponse.json(cached, { headers: { 'X-Cache': 'HIT' } });
    }

    const [teamRes, fixturesRes] = await Promise.all([
      callApi<TeamWithVenue>('teams', { id }),
      callApi<FixtureItem>('fixtures', {
        team: id,
        season: DEFAULT_SEASON,
        last: '15',
      }),
    ]);

    const teamInfo = teamRes.response?.[0] ?? null;
    const fixtures = fixturesRes.response || [];

    const result = { info: teamInfo, fixtures };
    setCached(cacheKey, result, TTL.TEAM);

    return NextResponse.json(result, {
      headers: {
        'Cache-Control': `public, s-maxage=${TTL.TEAM}`,
        'X-Cache': 'MISS',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown';

    if (message === 'RATE_LIMITED') {
      return NextResponse.json(
        { error: 'Limite de requêtes atteinte.' },
        { status: 429, headers: { 'Retry-After': '10' } },
      );
    }

    console.error('[/api/team]', message.includes('FOOTBALL_API_KEY') ? 'Config error' : message);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 502 });
  }
}

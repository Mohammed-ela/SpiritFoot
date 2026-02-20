import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCached, setCached, TTL } from '@/lib/cache';
import type { FixtureItem, FixtureEvent, TeamStatistics, TeamLineup, ApiResponse, MatchDetail } from '@/lib/types';
import { FINISHED_STATUSES } from '@/lib/utils';

const QuerySchema = z.object({
  id: z.string().regex(/^\d+$/),
});

const API_BASE = process.env.FOOTBALL_API_BASE_URL || 'https://v3.football.api-sports.io';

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
      return NextResponse.json({ error: 'Paramètre id requis (ex: ?id=12345)' }, { status: 400 });
    }

    const { id } = parseResult.data;
    const cacheKey = `match:${id}`;
    const cached = getCached<MatchDetail>(cacheKey);
    if (cached) {
      return NextResponse.json(cached, { headers: { 'X-Cache': 'HIT' } });
    }

    // Appels parallèles pour fixture + events + lineups + statistics
    const [fixtureRes, eventsRes, lineupsRes, statsRes] = await Promise.all([
      callApi<FixtureItem>('fixtures', { id }),
      callApi<FixtureEvent>('fixtures/events', { fixture: id }),
      callApi<TeamLineup>('fixtures/lineups', { fixture: id }),
      callApi<TeamStatistics>('fixtures/statistics', { fixture: id }),
    ]);

    const fixture = fixtureRes.response?.[0] ?? null;
    if (!fixture) {
      return NextResponse.json({ error: 'Match introuvable' }, { status: 404 });
    }

    const detail: MatchDetail = {
      fixture,
      events: eventsRes.response || [],
      lineups: lineupsRes.response || [],
      statistics: statsRes.response || [],
    };

    // TTL selon statut
    const status = fixture.fixture.status.short;
    const isFinished = FINISHED_STATUSES.includes(status);
    const ttl = isFinished ? TTL.MATCH_FINISHED : TTL.MATCH_LIVE;

    setCached(cacheKey, detail, ttl);

    return NextResponse.json(detail, {
      headers: {
        'Cache-Control': `public, s-maxage=${ttl}`,
        'X-Cache': 'MISS',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown';

    if (message === 'RATE_LIMITED') {
      return NextResponse.json(
        { error: 'Limite de requêtes atteinte. Réessayez.' },
        { status: 429, headers: { 'Retry-After': '10' } },
      );
    }

    console.error('[/api/match]', message.includes('FOOTBALL_API_KEY') ? 'Config error' : message);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 502 });
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getCached, setCached, TTL } from '@/lib/cache';
import type { ApiResponse, TeamSearchResult } from '@/lib/types';

const QuerySchema = z.object({
  team: z.string().min(2).max(50),
});

const API_BASE = process.env.FOOTBALL_API_BASE_URL || 'https://v3.football.api-sports.io';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const raw = Object.fromEntries(searchParams);

    const parseResult = QuerySchema.safeParse(raw);
    if (!parseResult.success) {
      return NextResponse.json({ error: 'Paramètre team requis (min 2 caractères)' }, { status: 400 });
    }

    const { team } = parseResult.data;
    const cacheKey = `search:${team.toLowerCase()}`;
    const cached = getCached<TeamSearchResult[]>(cacheKey);
    if (cached) {
      return NextResponse.json(cached, { headers: { 'X-Cache': 'HIT' } });
    }

    const apiKey = process.env.FOOTBALL_API_KEY;
    if (!apiKey) throw new Error('FOOTBALL_API_KEY non configurée');

    const url = new URL(`${API_BASE}/teams`);
    url.searchParams.set('search', team);

    const res = await fetch(url.toString(), {
      headers: {
        'x-rapidapi-key': apiKey,
        'x-rapidapi-host': 'v3.football.api-sports.io',
      },
      cache: 'no-store',
    });

    if (res.status === 429) throw new Error('RATE_LIMITED');
    if (!res.ok) throw new Error(`Upstream: ${res.status}`);

    const data = (await res.json()) as ApiResponse<TeamSearchResult>;
    const results = (data.response || []).slice(0, 10); // Limite à 10 résultats

    setCached(cacheKey, results, TTL.SEARCH);

    return NextResponse.json(results, {
      headers: {
        'Cache-Control': `public, s-maxage=${TTL.SEARCH}`,
        'X-Cache': 'MISS',
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unknown';

    if (message === 'RATE_LIMITED') {
      return NextResponse.json({ error: 'Limite atteinte. Réessayez.' }, { status: 429 });
    }

    console.error('[/api/search]', message.includes('FOOTBALL_API_KEY') ? 'Config error' : message);
    return NextResponse.json({ error: 'Erreur serveur.' }, { status: 502 });
  }
}

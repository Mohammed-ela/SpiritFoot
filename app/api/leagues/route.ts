import { NextResponse } from 'next/server';
import { LEAGUES } from '@/config/leagues';

/** Retourne la configuration des ligues (pas d'appel API externe) */
export async function GET() {
  return NextResponse.json(LEAGUES, {
    headers: {
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=300',
    },
  });
}

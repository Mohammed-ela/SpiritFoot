'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchStandings } from '@/lib/api';
import { STALE_TIME } from '@/lib/queryClient';

export function useStandings(leagueId: number, season: number) {
  return useQuery({
    queryKey: ['standings', leagueId, season],
    queryFn: () => fetchStandings(leagueId, season),
    staleTime: STALE_TIME.STANDINGS,
    enabled: !!leagueId && !!season,
  });
}

'use client';

import { useQuery } from '@tanstack/react-query';
import {
  fetchLiveFixtures,
  fetchTodayFixtures,
  fetchResults,
  fetchLeagueFixtures,
} from '@/lib/api';
import { STALE_TIME } from '@/lib/queryClient';

/** Matchs en direct — polling toutes les 15 secondes */
export function useLiveFixtures() {
  return useQuery({
    queryKey: ['fixtures', 'live'],
    queryFn: fetchLiveFixtures,
    staleTime: STALE_TIME.LIVE,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
  });
}

/** Fixtures du jour (ou d'une date donnée) */
export function useTodayFixtures(date?: string) {
  return useQuery({
    queryKey: ['fixtures', 'today', date],
    queryFn: () => fetchTodayFixtures(date),
    staleTime: STALE_TIME.TODAY,
    refetchInterval: 60_000,
  });
}

/** Résultats terminés pour une date */
export function useResults(date: string) {
  return useQuery({
    queryKey: ['fixtures', 'results', date],
    queryFn: () => fetchResults(date),
    staleTime: STALE_TIME.RESULTS,
  });
}

/** Fixtures d'une ligue */
export function useLeagueFixtures(leagueId: number, season: number, date?: string) {
  return useQuery({
    queryKey: ['fixtures', 'league', leagueId, season, date],
    queryFn: () => fetchLeagueFixtures(leagueId, season, date),
    staleTime: STALE_TIME.TODAY,
    enabled: !!leagueId && !!season,
  });
}

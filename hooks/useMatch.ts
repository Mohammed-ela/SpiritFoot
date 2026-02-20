'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchMatch } from '@/lib/api';
import { STALE_TIME } from '@/lib/queryClient';
import { isLive, isFinished } from '@/lib/utils';

export function useMatch(fixtureId: number) {
  return useQuery({
    queryKey: ['match', fixtureId],
    queryFn: () => fetchMatch(fixtureId),
    enabled: !!fixtureId,
    staleTime: STALE_TIME.MATCH_LIVE,
    select: (data) => data,
  });
}

/** Version avec polling actif si le match est en direct */
export function useMatchLive(fixtureId: number) {
  const query = useMatch(fixtureId);
  const status = query.data?.fixture?.fixture?.status?.short;
  const live = status ? isLive(status) : false;
  const finished = status ? isFinished(status) : false;

  return useQuery({
    queryKey: ['match', fixtureId],
    queryFn: () => fetchMatch(fixtureId),
    enabled: !!fixtureId,
    staleTime: finished ? STALE_TIME.MATCH_FINISHED : STALE_TIME.MATCH_LIVE,
    refetchInterval: live ? 15_000 : false,
    refetchIntervalInBackground: false,
  });
}

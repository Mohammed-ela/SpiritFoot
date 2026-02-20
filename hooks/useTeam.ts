'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchTeam } from '@/lib/api';
import { STALE_TIME } from '@/lib/queryClient';

export function useTeam(teamId: number) {
  return useQuery({
    queryKey: ['team', teamId],
    queryFn: () => fetchTeam(teamId),
    staleTime: STALE_TIME.TEAM,
    enabled: !!teamId,
  });
}

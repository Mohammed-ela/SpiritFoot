'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchTeamSearch } from '@/lib/api';
import { STALE_TIME } from '@/lib/queryClient';

export function useTeamSearch(query: string) {
  return useQuery({
    queryKey: ['search', 'team', query],
    queryFn: () => fetchTeamSearch(query),
    staleTime: STALE_TIME.SEARCH,
    enabled: query.length >= 2,
    placeholderData: (prev) => prev,
  });
}

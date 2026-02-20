import { QueryClient } from '@tanstack/react-query';
import { ApiError } from './api';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Ne pas réessayer les erreurs 404 ou 429
        if (error instanceof ApiError && (error.status === 404 || error.status === 429)) {
          return false;
        }
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      staleTime: 60_000, // 1 minute par défaut
    },
  },
});

// ─── staleTime par type de données ────────────────────────────────────────────

export const STALE_TIME = {
  LIVE: 10_000,       // 10s — données très fraîches
  TODAY: 60_000,      // 1min
  RESULTS: 300_000,   // 5min — résultats finis, peu changeants
  STANDINGS: 1_800_000, // 30min
  MATCH_LIVE: 15_000, // 15s
  MATCH_FINISHED: 3_600_000, // 1h
  TEAM: 300_000,      // 5min
  SEARCH: 600_000,    // 10min
} as const;

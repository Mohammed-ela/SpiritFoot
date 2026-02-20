/**
 * Cache in-memory côté serveur (Route Handlers / Serverless Functions)
 * Réduit les appels API lors de requêtes simultanées sur une même instance chaude.
 */

interface CacheEntry<T> {
  data: T;
  expiresAt: number;
}

// Map globale — persiste pendant la durée de vie du container serverless
const store = new Map<string, CacheEntry<unknown>>();

// Nettoyage des entrées expirées toutes les minutes
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now();
    store.forEach((entry, key) => {
      if (now > entry.expiresAt) store.delete(key);
    });
  }, 60_000);
}

export function getCached<T>(key: string): T | null {
  const entry = store.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.data as T;
}

export function setCached<T>(key: string, data: T, ttlSeconds: number): void {
  store.set(key, {
    data,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });
}

export function invalidateCache(prefix: string): void {
  store.forEach((_value, key) => {
    if (key.startsWith(prefix)) store.delete(key);
  });
}

// TTL par défaut (en secondes)
export const TTL = {
  LIVE: parseInt(process.env.CACHE_TTL_LIVE || '20', 10),
  TODAY: parseInt(process.env.CACHE_TTL_TODAY || '120', 10),
  STANDINGS: parseInt(process.env.CACHE_TTL_STANDINGS || '1800', 10),
  MATCH_LIVE: 20,
  MATCH_FINISHED: 3600,
  TEAM: 300,
  SEARCH: 600,
} as const;

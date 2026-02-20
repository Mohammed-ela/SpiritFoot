import type { MetadataRoute } from 'next';
import { LEAGUES } from '@/config/leagues';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || 'https://spiritfoot.netlify.app';

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    { url: SITE_URL, lastModified: new Date(), changeFrequency: 'always' as const, priority: 1 },
    { url: `${SITE_URL}/live`, lastModified: new Date(), changeFrequency: 'always' as const, priority: 0.9 },
    { url: `${SITE_URL}/today`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.8 },
    { url: `${SITE_URL}/results`, lastModified: new Date(), changeFrequency: 'daily' as const, priority: 0.7 },
  ];

  const leagueRoutes = LEAGUES.map((league) => ({
    url: `${SITE_URL}/league/${league.slug}`,
    lastModified: new Date(),
    changeFrequency: 'daily' as const,
    priority: 0.8,
  }));

  return [...staticRoutes, ...leagueRoutes];
}

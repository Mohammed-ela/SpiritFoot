import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getLeagueBySlug, LEAGUES } from '@/config/leagues';
import { LeaguePageClient } from './LeaguePageClient';

interface Props {
  params: { slug: string };
}

export async function generateStaticParams() {
  return LEAGUES.map((league) => ({ slug: league.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const league = getLeagueBySlug(params.slug);
  if (!league) return {};

  return {
    title: `${league.name} — Classement & Résultats`,
    description: `Classement, scores en direct et résultats de la ${league.name} (${league.country}). Saison ${league.defaultSeason}.`,
    openGraph: {
      title: `${league.name} | SpiritFoot`,
      description: `Classement et résultats ${league.name}`,
      images: [{ url: league.logo, width: 200, height: 200, alt: league.name }],
    },
  };
}

export default function LeaguePage({ params }: Props) {
  const league = getLeagueBySlug(params.slug);
  if (!league) notFound();

  return <LeaguePageClient league={league} />;
}

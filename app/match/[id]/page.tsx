import type { Metadata } from 'next';
import { MatchPageClient } from './MatchPageClient';

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `Match #${params.id}`,
    description: `Détails du match, composition et statistiques — Match #${params.id}`,
  };
}

export default function MatchPage({ params }: Props) {
  const id = parseInt(params.id, 10);

  if (isNaN(id)) {
    return (
      <div className="page-container py-20 text-center text-slate-500">
        Identifiant de match invalide.
      </div>
    );
  }

  return <MatchPageClient fixtureId={id} />;
}

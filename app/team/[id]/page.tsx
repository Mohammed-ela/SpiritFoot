import type { Metadata } from 'next';
import { TeamPageClient } from './TeamPageClient';

interface Props {
  params: { id: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return {
    title: `Équipe #${params.id}`,
    description: `Informations, résultats récents et prochains matchs — Équipe #${params.id}`,
  };
}

export default function TeamPage({ params }: Props) {
  const id = parseInt(params.id, 10);

  if (isNaN(id)) {
    return (
      <div className="page-container py-20 text-center text-slate-500">
        Identifiant d&apos;équipe invalide.
      </div>
    );
  }

  return <TeamPageClient teamId={id} />;
}

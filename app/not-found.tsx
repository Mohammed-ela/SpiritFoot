import Link from 'next/link';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="page-container flex flex-col items-center justify-center py-24 text-center">
      <div className="mb-6 text-7xl">⚽</div>
      <h1 className="text-3xl font-bold text-white">404 — Page introuvable</h1>
      <p className="mt-3 max-w-sm text-slate-400">
        Oups ! Cette page n&apos;existe pas ou a été déplacée.
      </p>
      <Link
        href="/"
        className="mt-8 flex items-center gap-2 rounded-xl bg-brand-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-brand-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <Home className="h-4 w-4" />
        Retour à l&apos;accueil
      </Link>
    </div>
  );
}

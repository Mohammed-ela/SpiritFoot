import { LeagueSectionSkeleton } from '@/components/ui/Skeleton';

export default function Loading() {
  return (
    <div className="page-container space-y-6">
      <div className="h-32 animate-pulse rounded-2xl bg-slate-800/60" />
      <div className="h-6 w-48 animate-pulse rounded-lg bg-slate-800/60" />
      <div className="space-y-4">
        {[1, 2, 3].map((i) => <LeagueSectionSkeleton key={i} />)}
      </div>
    </div>
  );
}

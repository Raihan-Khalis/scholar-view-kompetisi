import { Award, Medal, Star, Trophy } from 'lucide-react';

interface CapaianBadgeProps {
  capaian: string;
}

export function CapaianBadge({ capaian }: CapaianBadgeProps) {
  const normalized = String(capaian || '').trim().toLowerCase();

  if (normalized.includes('juara 1')) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 whitespace-nowrap shrink-0">
        <Trophy className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
        <span>{capaian}</span>
      </span>
    );
  }

  if (normalized.includes('juara 2')) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-800 whitespace-nowrap shrink-0">
        <Medal className="h-3.5 w-3.5 text-blue-600" aria-hidden="true" />
        <span>{capaian}</span>
      </span>
    );
  }

  if (normalized.includes('juara 3')) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-800 whitespace-nowrap shrink-0">
        <Medal className="h-3.5 w-3.5 text-amber-600" aria-hidden="true" />
        <span>{capaian}</span>
      </span>
    );
  }

  if (normalized.includes('harapan')) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-md border border-purple-200 bg-purple-50 px-2.5 py-1 text-xs font-semibold text-purple-800 whitespace-nowrap shrink-0">
        <Award className="h-3.5 w-3.5 text-purple-600" aria-hidden="true" />
        <span>{capaian}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 whitespace-nowrap shrink-0">
      <Star className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
      <span>{capaian || 'Finalis'}</span>
    </span>
  );
}

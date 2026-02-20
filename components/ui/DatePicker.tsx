'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { format, addDays, subDays, isToday } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';

interface DatePickerProps {
  date: Date;
  onChange: (date: Date) => void;
  className?: string;
}

export function DatePicker({ date, onChange, className }: DatePickerProps) {
  const handlePrev = () => onChange(subDays(date, 1));
  const handleNext = () => onChange(addDays(date, 1));
  const handleToday = () => onChange(new Date());

  const isTodayDate = isToday(date);
  const label = isTodayDate ? "Aujourd'hui" : format(date, 'EEEE d MMMM', { locale: fr });

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <button
        onClick={handlePrev}
        aria-label="Jour précédent"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-400 transition hover:border-slate-600 hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <ChevronLeft className="h-4 w-4" />
      </button>

      <div className="flex items-center gap-2">
        <span className="min-w-[160px] text-center text-sm font-medium capitalize text-slate-200">
          {label}
        </span>
        {!isTodayDate && (
          <button
            onClick={handleToday}
            className="rounded-md px-2 py-0.5 text-xs font-medium text-brand-400 transition hover:text-brand-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          >
            Aujourd&apos;hui
          </button>
        )}
      </div>

      <button
        onClick={handleNext}
        aria-label="Jour suivant"
        className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-700 bg-slate-800 text-slate-400 transition hover:border-slate-600 hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
      >
        <ChevronRight className="h-4 w-4" />
      </button>
    </div>
  );
}

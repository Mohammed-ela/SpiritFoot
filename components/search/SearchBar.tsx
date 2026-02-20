'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Search, X, Loader2 } from 'lucide-react';
import { useTeamSearch } from '@/hooks/useSearch';
import { cn } from '@/lib/utils';
import { useDebounce } from '@/hooks/useDebounce';

export function SearchBar() {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const debouncedQuery = useDebounce(query, 300);

  const { data: results, isFetching } = useTeamSearch(debouncedQuery);

  // Ferme la dropdown si on clique ailleurs
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSelect = useCallback(
    (teamId: number) => {
      setQuery('');
      setIsOpen(false);
      router.push(`/team/${teamId}`);
    },
    [router],
  );

  const handleClear = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const showDropdown = isOpen && debouncedQuery.length >= 2;
  const hasResults = (results?.length ?? 0) > 0;

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      {/* Input */}
      <div className="relative">
        <Search
          className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
          aria-hidden="true"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          placeholder="Chercher une équipe…"
          aria-label="Rechercher une équipe"
          aria-autocomplete="list"
          aria-controls={showDropdown ? 'search-results' : undefined}
          role="combobox"
          aria-expanded={showDropdown}
          className={cn(
            'w-full rounded-lg border border-slate-700 bg-slate-800 py-2 pl-9 pr-9 text-sm text-slate-200',
            'placeholder:text-slate-500',
            'transition focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500',
          )}
        />
        {(query || isFetching) && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isFetching ? (
              <Loader2 className="h-4 w-4 animate-spin text-slate-500" />
            ) : (
              <button
                onClick={handleClear}
                aria-label="Effacer la recherche"
                className="text-slate-500 hover:text-slate-300 focus:outline-none"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* Dropdown */}
      {showDropdown && (
        <div
          id="search-results"
          role="listbox"
          aria-label="Résultats de recherche"
          className="absolute left-0 right-0 top-full z-50 mt-1 overflow-hidden rounded-xl border border-slate-700 bg-slate-800 shadow-2xl animate-slide-in"
        >
          {hasResults ? (
            <ul className="max-h-64 overflow-y-auto py-1">
              {results!.map((result) => (
                <li key={result.team.id} role="option" aria-selected={false}>
                  <button
                    onClick={() => handleSelect(result.team.id)}
                    className="flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-slate-700 focus:bg-slate-700 focus:outline-none"
                  >
                    {result.team.logo ? (
                      <Image
                        src={result.team.logo}
                        alt={result.team.name}
                        width={20}
                        height={20}
                        className="h-5 w-5 object-contain"
                      />
                    ) : (
                      <div className="h-5 w-5 rounded-full bg-slate-600" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-slate-200">{result.team.name}</p>
                      <p className="text-xs text-slate-500">{result.team.country}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="px-4 py-6 text-center text-sm text-slate-500">
              {isFetching ? 'Recherche…' : 'Aucune équipe trouvée'}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

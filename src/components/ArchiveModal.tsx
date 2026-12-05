import React, { useEffect } from 'react';
import { Check, Play, X } from 'lucide-react';
import { PUZZLES } from '../data/puzzles';
import { PlayerStats, PuzzleDefinition } from '../types/game';

interface ArchiveModalProps {
  isOpen: boolean;
  dailyPuzzleId: string;
  activePuzzleKey: string;
  stats: PlayerStats;
  onSelectDaily: () => void;
  onSelectArchivePuzzle: (puzzle: PuzzleDefinition) => void;
  onClose: () => void;
}

export const ArchiveModal: React.FC<ArchiveModalProps> = ({
  isOpen,
  dailyPuzzleId,
  activePuzzleKey,
  stats,
  onSelectDaily,
  onSelectArchivePuzzle,
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archive-modal-title"
      onClick={onClose}
    >
      <div
        className="flex w-full max-w-2xl max-h-[88dvh] flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-2xl animate-card-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 id="archive-modal-title" className="font-display text-xl font-bold tracking-tight">
              Puzzle Archive
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {stats.archiveSolvedIds.length} of {PUZZLES.length} archive chains solved
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSelectDaily();
                onClose();
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white transition-colors hover:bg-blue-500 whitespace-nowrap"
            >
              <Play className="h-3 w-3" />
              <span>Today’s Daily</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close archive"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 overflow-y-auto p-6">
          {PUZZLES.map((p) => {
            const solved = stats.archiveSolvedIds.includes(p.id);
            const isDailyToday = p.id === dailyPuzzleId;
            const isActive = activePuzzleKey === `archive:${p.id}`;

            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  onSelectArchivePuzzle(p);
                  onClose();
                }}
                className={`flex items-center justify-between rounded-xl border p-3.5 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                  isActive
                    ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/40'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="flex items-center gap-1.5 text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
                    <span>#{String(p.number).padStart(3, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>{p.words[0]} → {p.words[5]}</span>
                  </div>
                  <div className="font-medium text-sm text-slate-900 dark:text-slate-100 truncate mt-0.5">
                    {p.theme}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    {p.difficulty}
                    {isDailyToday ? ' · Featured Today' : ''}
                  </div>
                </div>

                <div className="shrink-0">
                  {solved ? (
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-600 text-white">
                      <Check className="h-4 w-4" aria-label="Solved" />
                    </span>
                  ) : (
                    <span className="inline-flex h-8 items-center rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 text-xs font-medium text-slate-700 dark:text-slate-200">
                      Play
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};

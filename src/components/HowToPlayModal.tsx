import React, { useEffect } from 'react';
import { ArrowLeftRight, Check, X } from 'lucide-react';

interface HowToPlayModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({ isOpen, onClose }) => {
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
      aria-labelledby="rules-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-slate-900 dark:text-slate-100 shadow-2xl animate-card-settle"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 id="rules-modal-title" className="font-display text-2xl font-bold tracking-tight">
            How to Play
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rules"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-4 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <p>
            Connect the top <strong>Start</strong> word to the bottom <strong>Target</strong> word across four hidden bridge cards in <strong>10 moves or fewer</strong>.
          </p>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              1. The Word-Chain Rule
            </div>
            <p className="text-xs">
              Every card is a valid 4-letter English word, and adjacent cards must differ by <strong>exactly one letter tile</strong> (e.g., <span className="font-mono-tabular font-semibold">SHIP → SHOP → SHOT → SOOT → BOOT → BOAT</span>).
            </p>
            <p className="text-xs">
              You can solve cards in any order—top-down, bottom-up, or middle-out—using the quick copy button beside active cards.
            </p>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-2.5">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              2. Tile-Logic Signals
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-emerald-600 text-white font-bold shrink-0">
                <Check className="h-4 w-4" />
              </span>
              <span>
                <strong>Exact Match:</strong> Letter is in this card’s word at this exact slot.
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-amber-500 text-white font-bold shrink-0">
                <ArrowLeftRight className="h-4 w-4" />
              </span>
              <span>
                <strong>Shifted Letter:</strong> Letter belongs in this card’s word at a different slot.
              </span>
            </div>
            <div className="flex items-center gap-3 text-xs">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-slate-600 text-white font-bold shrink-0">
                <X className="h-4 w-4" />
              </span>
              <span>
                <strong>Excluded:</strong> Letter does not appear in this card’s word.
              </span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-3.5 space-y-1.5">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              3. Three-Tier Hint System
            </div>
            <p className="text-xs">
              Spend up to 6 hint credits per puzzle on the active card: <strong>Tier 1</strong> reveals its clue, <strong>Tier 2</strong> marks which tile slot mutates from the card above, and <strong>Tier 3</strong> locks an unguessed letter directly into place.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 inline-flex h-11 w-full items-center justify-center rounded-xl bg-blue-600 text-sm font-semibold text-white transition-colors hover:bg-blue-500"
        >
          Back to Puzzle
        </button>
      </div>
    </div>
  );
};

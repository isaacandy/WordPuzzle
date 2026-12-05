import React from 'react';
import { Lightbulb, Sparkles, Crosshair, KeyRound } from 'lucide-react';
import { BridgeHintState } from '../types/game';

interface HintConsoleProps {
  activeBridge: number;
  isSolved: boolean;
  isGameOver: boolean;
  hintsUsed: number;
  maxHints: number;
  hintState: BridgeHintState;
  onUseHint: (tier: 1 | 2 | 3) => void;
}

export const HintConsole: React.FC<HintConsoleProps> = ({
  activeBridge,
  isSolved,
  isGameOver,
  hintsUsed,
  maxHints,
  hintState,
  onUseHint,
}) => {
  const noHintsLeft = hintsUsed >= maxHints;
  const disabledAll = isSolved || isGameOver || noHintsLeft;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 px-3 py-2 shadow-sm">
      <div className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
        <Lightbulb className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
        <span className="font-medium whitespace-nowrap">
          Hints for Card 0{activeBridge + 1}
        </span>
        <span className="text-slate-400 dark:text-slate-500 font-mono-tabular whitespace-nowrap">
          ({maxHints - hintsUsed} left)
        </span>
      </div>

      <div className="flex items-center gap-1.5">
        {/* Tier 1: Semantic Clue */}
        <button
          type="button"
          disabled={disabledAll || hintState.tier >= 1}
          onClick={() => onUseHint(1)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0 ${
            hintState.tier >= 1
              ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
              : disabledAll
                ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 text-slate-400 cursor-not-allowed'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40'
          }`}
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>{hintState.tier >= 1 ? 'T1 Clue ✓' : 'T1 Clue'}</span>
        </button>

        {/* Tier 2: Mutation Slot */}
        <button
          type="button"
          disabled={disabledAll || hintState.tier >= 2}
          onClick={() => onUseHint(2)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0 ${
            hintState.tier >= 2
              ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
              : disabledAll
                ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 text-slate-400 cursor-not-allowed'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40'
          }`}
        >
          <Crosshair className="h-3 w-3" aria-hidden="true" />
          <span>{hintState.tier >= 2 ? 'T2 Slot ✓' : 'T2 Slot'}</span>
        </button>

        {/* Tier 3: Reveal Letter Tile */}
        <button
          type="button"
          disabled={disabledAll || hintState.tier >= 3}
          onClick={() => onUseHint(3)}
          className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 whitespace-nowrap shrink-0 ${
            hintState.tier >= 3
              ? 'border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
              : disabledAll
                ? 'border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-800/40 text-slate-400 cursor-not-allowed'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:border-indigo-400 hover:bg-indigo-50/60 dark:hover:bg-indigo-950/40'
          }`}
        >
          <KeyRound className="h-3 w-3" aria-hidden="true" />
          <span>{hintState.tier >= 3 ? 'T3 Tile ✓' : 'T3 Tile'}</span>
        </button>
      </div>
    </div>
  );
};

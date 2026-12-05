import React from 'react';
import { CornerDownLeft, Delete } from 'lucide-react';

interface TileKeyboardProps {
  letterStates: Record<string, 'exact' | 'present' | 'absent'>;
  canSubmit: boolean;
  disabled: boolean;
  onKey: (letter: string) => void;
  onBackspace: () => void;
  onSubmit: () => void;
}

const KEY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['ENTER', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', 'BACK'],
];

export const TileKeyboard: React.FC<TileKeyboardProps> = ({
  letterStates,
  canSubmit,
  disabled,
  onKey,
  onBackspace,
  onSubmit,
}) => {
  return (
    <div className="mx-auto w-full max-w-xl select-none" role="group" aria-label="Letter tile keyboard">
      <div className="flex flex-col gap-1.5">
        {KEY_ROWS.map((row, rowIdx) => (
          <div key={rowIdx} className="flex justify-center gap-1 sm:gap-1.5">
            {row.map((key) => {
              if (key === 'ENTER') {
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={disabled || !canSubmit}
                    onClick={onSubmit}
                    className={`flex h-11 sm:h-12 min-w-[54px] sm:min-w-[74px] items-center justify-center gap-1 rounded-lg px-2.5 text-xs font-semibold transition-all duration-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                      canSubmit && !disabled
                        ? 'bg-blue-600 text-white shadow-sm hover:bg-blue-500 active:scale-[0.97]'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    <CornerDownLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Test</span>
                  </button>
                );
              }

              if (key === 'BACK') {
                return (
                  <button
                    key={key}
                    type="button"
                    disabled={disabled}
                    onClick={onBackspace}
                    aria-label="Backspace"
                    className="flex h-11 sm:h-12 min-w-[46px] sm:min-w-[60px] items-center justify-center rounded-lg bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-300 dark:hover:bg-slate-700 active:scale-[0.97] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  >
                    <Delete className="h-4 w-4" aria-hidden="true" />
                  </button>
                );
              }

              const state = letterStates[key];
              let keyStyle =
                'bg-white dark:bg-slate-800 border-slate-300/90 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700';
              if (state === 'exact') {
                keyStyle = 'bg-emerald-600 border-emerald-700 text-white';
              } else if (state === 'present') {
                keyStyle = 'bg-amber-500 border-amber-600 text-white';
              } else if (state === 'absent') {
                keyStyle =
                  'bg-slate-300/80 dark:bg-slate-800/50 border-slate-300 dark:border-slate-800 text-slate-500 dark:text-slate-500';
              }

              return (
                <button
                  key={key}
                  type="button"
                  disabled={disabled}
                  onClick={() => onKey(key)}
                  aria-label={`Letter ${key}${state ? `, ${state}` : ''}`}
                  className={`relative flex h-11 sm:h-12 flex-1 max-w-[46px] items-center justify-center rounded-lg border font-display text-sm sm:text-base font-bold shadow-xs transition-all duration-100 active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${keyStyle}`}
                >
                  <span>{key}</span>
                  {state === 'exact' && (
                    <span className="absolute right-1 top-0.5 text-[8px] leading-none" aria-hidden="true">
                      ✓
                    </span>
                  )}
                  {state === 'present' && (
                    <span className="absolute right-1 top-0.5 text-[8px] leading-none" aria-hidden="true">
                      ↔
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
};

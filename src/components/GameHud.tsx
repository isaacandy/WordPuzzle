import React from 'react';
import {
  ArrowLeft,
  BarChart3,
  HelpCircle,
  Layers,
  Moon,
  Sun,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PuzzleDefinition, PuzzleProgress } from '../types/game';

interface GameHudProps {
  puzzle: PuzzleDefinition;
  progress: PuzzleProgress;
  theme: 'light' | 'dark';
  muted: boolean;
  onBackToTitle: () => void;
  onToggleTheme: () => void;
  onToggleMute: () => void;
  onOpenStats: () => void;
  onOpenArchive: () => void;
  onOpenHowToPlay: () => void;
}

export const GameHud: React.FC<GameHudProps> = ({
  puzzle,
  progress,
  theme,
  muted,
  onBackToTitle,
  onToggleTheme,
  onToggleMute,
  onOpenStats,
  onOpenArchive,
  onOpenHowToPlay,
}) => {
  const modeLabel =
    progress.mode === 'daily'
      ? `Daily #${String(progress.puzzleNumber).padStart(3, '0')}`
      : `Archive #${String(puzzle.number).padStart(3, '0')}`;

  return (
    <header className="w-full border-b border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/90 px-4 sm:px-6 py-2.5">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-4">
        {/* Left: Back & Puzzle Metadata */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackToTitle}
            aria-label="Return to Title Screen"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 shrink-0"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-50 whitespace-nowrap">
                Chainwork
              </span>
              <span className="hidden sm:inline text-slate-300 dark:text-slate-600" aria-hidden="true">
                ·
              </span>
              <span className="hidden sm:inline text-xs font-medium text-slate-600 dark:text-slate-300 truncate">
                {puzzle.theme}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-mono-tabular whitespace-nowrap">
              <span>{modeLabel}</span>
              <span aria-hidden="true">·</span>
              <span>{puzzle.difficulty}</span>
            </div>
          </div>
        </div>

        {/* Center/Right: Tabular Status + Action Icons */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="hidden md:flex items-center gap-3 pr-2 text-xs font-mono-tabular text-slate-600 dark:text-slate-300 whitespace-nowrap">
            <span>
              Moves{' '}
              <strong className="text-slate-900 dark:text-slate-50">
                {progress.guessesUsed}/{progress.maxGuesses}
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300 dark:text-slate-700">
              ·
            </span>
            <span>
              Hints{' '}
              <strong className="text-slate-900 dark:text-slate-50">
                {progress.hintsUsed}/{progress.maxHints}
              </strong>
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenArchive}
            aria-label="Open Puzzle Archive"
            title="Puzzle Archive"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <Layers className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenStats}
            aria-label="Open Streak Statistics"
            title="Statistics"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <BarChart3 className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenHowToPlay}
            aria-label="How to Play"
            title="How to Play"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <HelpCircle className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute audio' : 'Mute audio'}
            title={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light table' : 'Switch to dark table'}
            title={theme === 'dark' ? 'Light table' : 'Dark table'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
};

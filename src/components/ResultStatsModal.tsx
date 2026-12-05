import React, { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, Share2, X } from 'lucide-react';
import { PlayerStats, PuzzleDefinition, PuzzleProgress } from '../types/game';
import { getNextDailyCountdown } from '../utils/gameLogic';
import {
  buildSpoilerFreeShareText,
  copyTextToClipboard,
  generateShareCardBlob,
  ShareGridFormat,
} from '../utils/share';

interface ResultStatsModalProps {
  isOpen: boolean;
  puzzle: PuzzleDefinition;
  progress: PuzzleProgress;
  stats: PlayerStats;
  onClose: () => void;
  onOpenArchive: () => void;
}

export const ResultStatsModal: React.FC<ResultStatsModalProps> = ({
  isOpen,
  puzzle,
  progress,
  stats,
  onClose,
  onOpenArchive,
}) => {
  const [format, setFormat] = useState<ShareGridFormat>('chain');
  const [copied, setCopied] = useState(false);
  const [countdown, setCountdown] = useState(() => getNextDailyCountdown());
  const [exportingImage, setExportingImage] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const timer = window.setInterval(() => {
      setCountdown(getNextDailyCountdown());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const shareText = useMemo(
    () => buildSpoilerFreeShareText(progress, puzzle, stats, format),
    [progress, puzzle, stats, format]
  );

  if (!isOpen) return null;

  const isCompleted = progress.status === 'won' || progress.status === 'lost';
  const winRate = stats.played > 0 ? Math.round((stats.wins / stats.played) * 100) : 0;
  const maxDistVal = Math.max(1, ...Object.values(stats.guessDistribution));

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(shareText);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Chainwork #${progress.puzzleNumber}`,
          text: shareText,
        });
        return;
      } catch {
        // User canceled or unsupported; fall back to copy
      }
    }
    await handleCopy();
  };

  const handleDownloadCard = async () => {
    setExportingImage(true);
    try {
      const blob = await generateShareCardBlob(progress, puzzle, stats);
      if (!blob) return;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `chainwork-${progress.mode}-${progress.puzzleNumber}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } finally {
      setExportingImage(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="stats-modal-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 text-slate-900 dark:text-slate-100 shadow-2xl animate-card-settle"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 mb-5">
          <div>
            <div className="text-xs font-mono-tabular text-slate-500 dark:text-slate-400">
              {progress.mode === 'daily'
                ? `Daily Puzzle #${String(progress.puzzleNumber).padStart(3, '0')}`
                : `Archive #${String(puzzle.number).padStart(3, '0')}`}
              {' · '}
              {puzzle.theme}
            </div>
            <h2 id="stats-modal-title" className="font-display text-2xl font-bold tracking-tight mt-0.5">
              {progress.status === 'won'
                ? 'Chain Completed'
                : progress.status === 'lost'
                  ? 'Out of Moves'
                  : 'Streak Statistics'}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close statistics modal"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* If lost, reveal full chain cleanly */}
        {progress.status === 'lost' && (
          <div className="mb-5 rounded-xl border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/30 p-3.5">
            <div className="text-xs font-medium text-amber-800 dark:text-amber-300 mb-1.5">
              Complete Solution Chain
            </div>
            <div className="flex flex-wrap items-center gap-1.5 font-mono-tabular text-xs font-bold text-slate-800 dark:text-slate-100">
              {puzzle.words.map((w, idx) => (
                <React.Fragment key={w}>
                  <span>{w}</span>
                  {idx < puzzle.words.length - 1 && (
                    <span className="text-slate-400" aria-hidden="true">
                      →
                    </span>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}

        {/* 4-column KPI Strip */}
        <div className="grid grid-cols-4 gap-2 mb-6 text-center border-y border-slate-100 dark:border-slate-800 py-4">
          <div>
            <div className="font-mono-tabular text-2xl font-bold">{stats.played}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Played</div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold">{winRate}%</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Win Rate</div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold text-emerald-600 dark:text-emerald-400">
              {stats.currentStreak}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Streak</div>
          </div>
          <div>
            <div className="font-mono-tabular text-2xl font-bold">{stats.maxStreak}</div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400">Best</div>
          </div>
        </div>

        {/* Move Distribution */}
        <div className="mb-6">
          <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-300 mb-2.5">
            <span>Move Distribution (Daily Wins)</span>
            <span className="font-mono-tabular text-slate-500 dark:text-slate-400">
              Pure Solves: {stats.pureSolves}
            </span>
          </div>
          <div className="space-y-1.5">
            {[4, 5, 6, 7, 8, 9, 10].map((bucket) => {
              const count = stats.guessDistribution[bucket] ?? 0;
              const widthPct = count > 0 ? Math.max(8, Math.round((count / maxDistVal) * 100)) : 0;
              const isCurrentRun =
                progress.mode === 'daily' &&
                progress.status === 'won' &&
                progress.guessesUsed === bucket;

              return (
                <div key={bucket} className="flex items-center gap-2.5 text-xs font-mono-tabular">
                  <span className="w-5 text-right text-slate-500 dark:text-slate-400">
                    {bucket}
                  </span>
                  <div className="flex-1 h-5 rounded bg-slate-100 dark:bg-slate-800/80 overflow-hidden">
                    {count > 0 && (
                      <div
                        style={{ width: `${widthPct}%` }}
                        className={`flex h-full items-center justify-end px-2 text-[11px] font-bold text-white transition-all duration-300 ${
                          isCurrentRun
                            ? 'bg-emerald-600'
                            : 'bg-slate-600 dark:bg-slate-500'
                        }`}
                      >
                        {count}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Spoiler-Free Social Share Section */}
        {isCompleted && (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/60 p-4 mb-5">
            <div className="flex items-center justify-between gap-2 mb-3">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Spoiler-Free Result Grid
              </span>
              <div className="flex items-center gap-1 rounded-lg bg-slate-200/80 dark:bg-slate-800 p-0.5">
                <button
                  type="button"
                  onClick={() => setFormat('chain')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    format === 'chain'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Chain Grid
                </button>
                <button
                  type="button"
                  onClick={() => setFormat('moves')}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors whitespace-nowrap ${
                    format === 'moves'
                      ? 'bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-50 shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Move Log
                </button>
              </div>
            </div>

            <pre className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3 text-xs leading-relaxed font-mono-tabular text-slate-800 dark:text-slate-200 overflow-x-auto whitespace-pre">
              {shareText}
            </pre>

            <div className="mt-3 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white transition-colors hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copied ? 'Copied Grid' : 'Copy Result Grid'}</span>
              </button>

              <button
                type="button"
                onClick={handleNativeShare}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Share2 className="h-3.5 w-3.5" />
                <span>Share</span>
              </button>

              <button
                type="button"
                disabled={exportingImage}
                onClick={handleDownloadCard}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" />
                <span>{exportingImage ? 'Saving...' : 'Save PNG'}</span>
              </button>
            </div>
          </div>
        )}

        {/* Footer Countdown & Archive Jump */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="text-xs text-slate-500 dark:text-slate-400 font-mono-tabular">
            Next daily puzzle in <strong className="text-slate-800 dark:text-slate-200">{countdown}</strong>
          </div>

          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenArchive();
            }}
            className="inline-flex h-10 items-center justify-center rounded-lg border border-slate-200 dark:border-slate-700 px-4 text-xs font-semibold text-slate-700 dark:text-slate-200 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            Play Archive Puzzle
          </button>
        </div>
      </div>
    </div>
  );
};

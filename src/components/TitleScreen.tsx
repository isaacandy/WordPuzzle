import React, { useEffect, useState } from 'react';
import { ArrowRight, BookOpen, Layers, Volume2, VolumeX } from 'lucide-react';
import { PlayerStats, PuzzleDefinition, PuzzleProgress } from '../types/game';

interface TitleScreenProps {
  dailyPuzzle: PuzzleDefinition;
  dailyNumber: number;
  dailyProgress: PuzzleProgress | null;
  stats: PlayerStats;
  muted: boolean;
  onToggleMute: () => void;
  onStartDaily: () => void;
  onOpenArchive: () => void;
  onOpenHowToPlay: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  dailyPuzzle,
  dailyNumber,
  dailyProgress,
  stats,
  muted,
  onToggleMute,
  onStartDaily,
  onOpenArchive,
  onOpenHowToPlay,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'BUTTON' || tag === 'A') return;
        e.preventDefault();
        onStartDaily();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStartDaily]);

  const ctaLabel =
    dailyProgress?.status === 'won' || dailyProgress?.status === 'lost'
      ? 'View Daily Result'
      : dailyProgress && dailyProgress.guessesUsed > 0
        ? 'Resume Daily Puzzle'
        : 'Start Daily Puzzle';

  const solvedCount = dailyProgress ? dailyProgress.solvedBridges.filter(Boolean).length : 0;

  return (
    <div className="relative h-dvh w-screen overflow-hidden bg-slate-950 text-slate-50 select-none">
      {/* Tabletop key-art backdrop with gentle camera drift and zero-broken-image fallback */}
      <div className="absolute inset-0 overflow-hidden bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900">
        {!imgFailed && (
          <img
            src="/src/assets/images/chainwork_tabletop_backdrop_1796483382557.jpg"
            alt="Minimalist ivory letterpress cards and ceramic letter tiles on a slate linen tabletop"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover opacity-80 animate-subtle-pan"
          />
        )}
        {/* Measured contrast scrim preserving 35-45% calm negative space on the left */}
        <div
          className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-slate-950/35"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-transparent to-slate-950/50"
          aria-hidden="true"
        />
      </div>

      {/* Minimal perimeter utility cluster */}
      <div className="relative z-10 flex items-center justify-between px-6 py-5 sm:px-10">
        <div className="flex items-center gap-3 text-xs sm:text-sm text-slate-300 font-mono-tabular">
          <span>Puzzle #{String(dailyNumber).padStart(3, '0')}</span>
          <span aria-hidden="true" className="text-slate-500">·</span>
          <span>{dailyPuzzle.theme}</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onOpenHowToPlay}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/70 px-3.5 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap shrink-0"
          >
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Rules</span>
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={muted ? 'Unmute sound effects' : 'Mute sound effects'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/70 text-slate-200 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
          >
            {muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Main focal lockup over calm negative space */}
      <main className="relative z-10 mx-auto flex h-[calc(100dvh-84px)] max-w-6xl flex-col justify-between px-6 pb-8 pt-4 sm:px-10 sm:pb-10">
        <div className="my-auto grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7 max-w-xl">
            {/* Bespoke inline SVG title lockup */}
            <div className="mb-5">
              <svg
                viewBox="0 0 420 76"
                className="h-14 w-auto sm:h-16"
                role="img"
                aria-label="Chainwork"
              >
                <rect
                  x="2"
                  y="10"
                  width="54"
                  height="54"
                  rx="10"
                  fill="#059669"
                  stroke="#34D399"
                  strokeWidth="1.5"
                />
                <text
                  x="29"
                  y="47"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontFamily="Bricolage Grotesque, system-ui, sans-serif"
                  fontSize="30"
                  fontWeight="700"
                >
                  C
                </text>
                <line x1="58" y1="37" x2="72" y2="37" stroke="#64748B" strokeWidth="2.5" strokeDasharray="3 3" />
                <rect
                  x="74"
                  y="10"
                  width="54"
                  height="54"
                  rx="10"
                  fill="#1E293B"
                  stroke="#475569"
                  strokeWidth="1.5"
                />
                <text
                  x="101"
                  y="47"
                  textAnchor="middle"
                  fill="#F8FAFC"
                  fontFamily="Bricolage Grotesque, system-ui, sans-serif"
                  fontSize="30"
                  fontWeight="700"
                >
                  W
                </text>
                <text
                  x="146"
                  y="50"
                  fill="#F8FAFC"
                  fontFamily="Bricolage Grotesque, system-ui, sans-serif"
                  fontSize="44"
                  fontWeight="700"
                  letterSpacing="-0.03em"
                >
                  Chainwork
                </text>
              </svg>
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100 text-balance mb-3">
              Bridge anchor words one tile at a time.
            </h1>

            <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-lg mb-7">
              Link the top and bottom anchor cards across four hidden steps. Every adjacent card shifts by a single letter tile—deduce each rung through positional feedback and three-tier hints.
            </p>

            {/* Unboxed metadata line */}
            <div className="mb-7 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300 font-mono-tabular">
              <span>{dailyPuzzle.words[0]} → {dailyPuzzle.words[5]}</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>4 Bridge Cards</span>
              <span aria-hidden="true" className="text-slate-500">·</span>
              <span>
                {dailyProgress && dailyProgress.guessesUsed > 0
                  ? `${solvedCount}/4 Linked · ${dailyProgress.guessesUsed}/${dailyProgress.maxGuesses} Moves`
                  : '10 Moves'}
              </span>
              {stats.currentStreak > 0 && (
                <>
                  <span aria-hidden="true" className="text-slate-500">·</span>
                  <span className="text-emerald-300">{stats.currentStreak}d Streak</span>
                </>
              )}
            </div>

            {/* Primary CTA & secondary archive action */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartDaily}
                className="inline-flex h-12 items-center gap-2.5 rounded-xl bg-blue-600 px-6 text-sm sm:text-base font-semibold text-white shadow-lg shadow-blue-950/50 transition-all duration-150 hover:bg-blue-500 active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300 whitespace-nowrap shrink-0"
              >
                <span>{ctaLabel}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onOpenArchive}
                className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/75 px-5 text-sm font-medium text-slate-100 transition-colors hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 whitespace-nowrap shrink-0"
              >
                <Layers className="h-4 w-4 text-slate-300" aria-hidden="true" />
                <span>Puzzle Archive ({stats.archiveSolvedIds.length}/30)</span>
              </button>
            </div>
          </div>

          {/* Live miniature anchor preview card on desktop */}
          <div className="hidden lg:flex lg:col-span-5 justify-end">
            <div className="w-72 rounded-2xl border border-slate-700/70 bg-slate-900/80 p-5 shadow-2xl">
              <div className="flex items-center justify-between text-xs text-slate-400 mb-3 font-mono-tabular">
                <span>Today’s Anchors</span>
                <span>{dailyPuzzle.difficulty}</span>
              </div>
              <div className="space-y-2.5">
                <div className="flex justify-center gap-2">
                  {dailyPuzzle.words[0].split('').map((ch, idx) => (
                    <div
                      key={idx}
                      className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-800 border border-slate-600 font-display text-xl font-bold text-slate-100"
                    >
                      {ch}
                    </div>
                  ))}
                </div>
                {[0, 1, 2, 3].map((r) => (
                  <div key={r} className="flex justify-center gap-2">
                    {[0, 1, 2, 3].map((c) => {
                      const solved = dailyProgress?.solvedBridges[r];
                      const ch = solved ? dailyPuzzle.words[r + 1][c] : '';
                      return (
                        <div
                          key={c}
                          className={`flex h-10 w-12 items-center justify-center rounded-lg border font-display text-base font-bold ${
                            solved
                              ? 'border-emerald-500/60 bg-emerald-600 text-white'
                              : 'border-slate-700/80 bg-slate-950/60 text-slate-500'
                          }`}
                        >
                          {ch || '·'}
                        </div>
                      );
                    })}
                  </div>
                ))}
                <div className="flex justify-center gap-2">
                  {dailyPuzzle.words[5].split('').map((ch, idx) => (
                    <div
                      key={idx}
                      className="flex h-12 w-12 items-center justify-center rounded-lg bg-slate-800 border border-slate-600 font-display text-xl font-bold text-slate-100"
                    >
                      {ch}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Single flat control-hint line */}
        <p className="text-xs text-slate-400 font-mono-tabular">
          Enter Start · Type A–Z · ↑↓ Switch Card · Tab Next Unsolved · 1–3 Hints
        </p>
      </main>
    </div>
  );
};

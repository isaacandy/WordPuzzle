import React from 'react';
import { Check, Copy, Link2, Lock, X, ArrowLeftRight } from 'lucide-react';
import { hammingDistance } from '../data/puzzles';
import { GuessRecord, PuzzleDefinition, PuzzleProgress } from '../types/game';

interface ChainBoardProps {
  puzzle: PuzzleDefinition;
  progress: PuzzleProgress;
  activeBridge: number;
  activeSlot: number;
  drafts: [string[], string[], string[], string[]];
  shakingBridge: number | null;
  flippingBridge: number | null;
  onSelectBridge: (bridgeIndex: number, slotIndex?: number) => void;
  onMirrorNeighbor: (bridgeIndex: number, sourceWord: string) => void;
}

function StatusMark({ status }: { status: 'exact' | 'present' | 'absent' }) {
  if (status === 'exact') {
    return <Check className="h-2.5 w-2.5 stroke-[3]" aria-hidden="true" />;
  }
  if (status === 'present') {
    return <ArrowLeftRight className="h-2.5 w-2.5 stroke-[2.5]" aria-hidden="true" />;
  }
  return <X className="h-2.5 w-2.5 stroke-[2.5]" aria-hidden="true" />;
}

export const ChainBoard: React.FC<ChainBoardProps> = ({
  puzzle,
  progress,
  activeBridge,
  activeSlot,
  drafts,
  shakingBridge,
  flippingBridge,
  onSelectBridge,
  onMirrorNeighbor,
}) => {
  // Resolve known word for any chain index 0..5 (anchors always known, bridges when solved)
  const getSolvedWord = (chainIndex: number): string | null => {
    if (chainIndex === 0) return puzzle.words[0];
    if (chainIndex === 5) return puzzle.words[5];
    const bIdx = chainIndex - 1;
    return progress.solvedBridges[bIdx] ? puzzle.words[chainIndex] : null;
  };

  // Current effective word on any chain index (solved word, or active draft if 4 letters filled)
  const getDraftOrSolvedWord = (chainIndex: number): string | null => {
    const solved = getSolvedWord(chainIndex);
    if (solved) return solved;
    const bIdx = chainIndex - 1;
    const arr = drafts[bIdx];
    if (arr.every((c) => c.length === 1)) {
      return arr.join('');
    }
    return null;
  };

  const renderConnector = (upperChainIdx: number) => {
    const upperSolved = getSolvedWord(upperChainIdx);
    const lowerSolved = getSolvedWord(upperChainIdx + 1);
    const upperAny = getDraftOrSolvedWord(upperChainIdx);
    const lowerAny = getDraftOrSolvedWord(upperChainIdx + 1);

    if (upperSolved && lowerSolved) {
      return (
        <div className="flex items-center justify-center gap-1.5 py-0.5 text-[11px] font-mono-tabular text-emerald-700 dark:text-emerald-400">
          <span className="h-2.5 w-px bg-emerald-500/60" aria-hidden="true" />
          <Link2 className="h-3 w-3" aria-hidden="true" />
          <span>1Δ Linked</span>
          <span className="h-2.5 w-px bg-emerald-500/60" aria-hidden="true" />
        </div>
      );
    }

    if (upperAny && lowerAny && (upperSolved || lowerSolved)) {
      const dist = hammingDistance(upperAny, lowerAny);
      const valid = dist === 1;
      return (
        <div
          className={`flex items-center justify-center gap-1.5 py-0.5 text-[11px] font-mono-tabular ${
            valid
              ? 'text-blue-700 dark:text-blue-300'
              : 'text-amber-700 dark:text-amber-400'
          }`}
        >
          <span className="h-2 w-px bg-current opacity-40" aria-hidden="true" />
          <span>{valid ? '1Δ Valid step' : `${dist}Δ Needs 1 letter diff`}</span>
          <span className="h-2 w-px bg-current opacity-40" aria-hidden="true" />
        </div>
      );
    }

    return (
      <div className="flex items-center justify-center py-0.5" aria-hidden="true">
        <span className="h-2.5 w-px bg-slate-300 dark:bg-slate-700" />
      </div>
    );
  };

  const renderAnchorCard = (word: string, label: string) => (
    <div className="mx-auto flex w-full max-w-2xl items-center justify-between rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-800 dark:bg-slate-800/90 px-4 py-2.5 text-white shadow-sm">
      <div className="flex items-center gap-2 text-xs font-medium text-slate-300 w-24 shrink-0">
        <Lock className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
        <span>{label}</span>
      </div>

      <div className="flex items-center gap-2">
        {word.split('').map((ch, idx) => (
          <div
            key={idx}
            className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-lg border border-slate-600 bg-slate-900 font-display text-xl sm:text-2xl font-bold tracking-wide text-slate-50"
          >
            {ch}
          </div>
        ))}
      </div>

      <div className="hidden sm:flex w-36 justify-end text-[11px] font-mono-tabular text-slate-400">
        Anchor
      </div>
    </div>
  );

  const renderHistoryChips = (guesses: GuessRecord[]) => {
    if (guesses.length === 0) {
      return (
        <span className="text-[11px] text-slate-400 dark:text-slate-500">
          No tests yet
        </span>
      );
    }

    // Show up to last 3 guesses concisely
    const visible = guesses.slice(-3);
    return (
      <div className="flex flex-col items-end gap-1">
        {visible.map((g) => (
          <div key={g.id} className="flex items-center gap-1" title={`Move ${g.moveNumber}: ${g.word}`}>
            {g.tiles.map((t, idx) => (
              <span
                key={idx}
                className={`inline-flex h-5 w-5 items-center justify-center rounded text-[11px] font-mono-tabular font-bold ${
                  t.status === 'exact'
                    ? 'bg-emerald-600 text-white'
                    : t.status === 'present'
                      ? 'bg-amber-500 text-white'
                      : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                }`}
              >
                {t.letter}
              </span>
            ))}
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col justify-center">
      {/* Start Anchor */}
      {renderAnchorCard(puzzle.words[0], 'Start')}
      {renderConnector(0)}

      {/* 4 Interactive Bridge Cards */}
      {[0, 1, 2, 3].map((bridgeIndex) => {
        const isSolved = progress.solvedBridges[bridgeIndex];
        const isActive =
          progress.status === 'in_progress' && activeBridge === bridgeIndex && !isSolved;
        const guesses = progress.bridgeGuesses[bridgeIndex];
        const latestGuess = guesses[guesses.length - 1];
        const hintState = progress.bridgeHints[bridgeIndex];
        const draft = drafts[bridgeIndex];
        const isShaking = shakingBridge === bridgeIndex;
        const isFlipping = flippingBridge === bridgeIndex;

        const upperSolved = getSolvedWord(bridgeIndex);
        const lowerSolved = getSolvedWord(bridgeIndex + 2);
        const copyCandidate = upperSolved ?? lowerSolved;

        // If solved, display exact word; if lost, display solution word softly if unsolved; otherwise draft
        const displayWord = isSolved
          ? puzzle.words[bridgeIndex + 1]
          : progress.status === 'lost'
            ? puzzle.words[bridgeIndex + 1]
            : null;

        return (
          <React.Fragment key={bridgeIndex}>
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                if (!isSolved && progress.status === 'in_progress') {
                  onSelectBridge(bridgeIndex);
                }
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  if (!isSolved && progress.status === 'in_progress') {
                    e.preventDefault();
                    onSelectBridge(bridgeIndex);
                  }
                }
              }}
              aria-label={`Bridge Card ${bridgeIndex + 1}${isSolved ? ', solved' : isActive ? ', active' : ''}`}
              className={`group relative mx-auto w-full rounded-xl border px-3.5 py-2.5 sm:px-4 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 ${
                isShaking ? 'animate-card-shake' : ''
              } ${
                isSolved
                  ? 'border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/70 dark:bg-emerald-950/30 shadow-sm'
                  : progress.status === 'lost'
                    ? 'border-amber-300 dark:border-amber-800/80 bg-amber-50/50 dark:bg-amber-950/20'
                    : isActive
                      ? 'border-blue-500 dark:border-blue-400 bg-white dark:bg-slate-900 shadow-md ring-1 ring-blue-500/20 cursor-pointer'
                      : 'border-slate-200 dark:border-slate-800 bg-white/85 dark:bg-slate-900/75 hover:border-slate-300 dark:hover:border-slate-700 cursor-pointer'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                {/* Left label + quick neighbor copy */}
                <div className="flex flex-col items-start gap-1 w-20 sm:w-24 shrink-0">
                  <div className="flex items-center gap-1.5 text-xs font-mono-tabular">
                    <span
                      className={`font-semibold ${
                        isSolved
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : isActive
                            ? 'text-blue-700 dark:text-blue-400'
                            : 'text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      0{bridgeIndex + 1}
                    </span>
                    {hintState.tier > 0 && (
                      <span className="text-[11px] text-indigo-600 dark:text-indigo-400">
                        · T{hintState.tier}
                      </span>
                    )}
                  </div>

                  {isActive && copyCandidate && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onMirrorNeighbor(bridgeIndex, copyCandidate);
                      }}
                      title={`Pre-fill letters from ${copyCandidate}`}
                      className="inline-flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-1.5 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 whitespace-nowrap"
                    >
                      <Copy className="h-2.5 w-2.5" aria-hidden="true" />
                      <span>{copyCandidate}</span>
                    </button>
                  )}
                </div>

                {/* Center 4 Letter Tiles */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const revealedChar = hintState.revealedSlots[slotIdx];
                    const isMutationTarget = hintState.mutationSlot === slotIdx;
                    const draftChar = draft[slotIdx] ?? '';
                    const isSlotFocused = isActive && activeSlot === slotIdx;

                    // Determine tile visual state
                    let letter = '';
                    let tileStatus: 'exact' | 'present' | 'absent' | 'locked' | 'draft' | 'empty' =
                      'empty';

                    if (displayWord) {
                      letter = displayWord[slotIdx];
                      tileStatus = isSolved ? 'exact' : 'present';
                    } else if (revealedChar && (!draftChar || draftChar === revealedChar)) {
                      letter = revealedChar;
                      tileStatus = 'locked';
                    } else if (draftChar) {
                      letter = draftChar;
                      tileStatus = 'draft';
                    } else if (latestGuess && latestGuess.tiles[slotIdx].status === 'exact') {
                      // Show subtle ghost of last exact tile if slot is currently empty
                      letter = latestGuess.tiles[slotIdx].letter;
                      tileStatus = 'empty';
                    }

                    // If this bridge was just flipped on latest guess & not solved, show latest evaluation colors on empty/unchanged or flip animation
                    const prevEval =
                      !isSolved &&
                      latestGuess &&
                      draftChar === latestGuess.tiles[slotIdx].letter &&
                      latestGuess.word === draft.join('')
                        ? latestGuess.tiles[slotIdx].status
                        : null;

                    const visualState = prevEval ?? tileStatus;

                    let boxClass =
                      'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 text-slate-400 dark:text-slate-500';

                    if (visualState === 'exact') {
                      boxClass =
                        'border-emerald-600 bg-emerald-600 text-white shadow-sm';
                    } else if (visualState === 'present') {
                      boxClass =
                        'border-amber-500 bg-amber-500 text-white shadow-sm';
                    } else if (visualState === 'absent') {
                      boxClass =
                        'border-slate-500 bg-slate-600 dark:bg-slate-700 text-white';
                    } else if (visualState === 'locked') {
                      boxClass =
                        'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/60 text-indigo-800 dark:text-indigo-200';
                    } else if (visualState === 'draft') {
                      boxClass =
                        'border-slate-400 dark:border-slate-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-50 animate-tile-pop';
                    }

                    return (
                      <button
                        key={slotIdx}
                        type="button"
                        disabled={isSolved || progress.status !== 'in_progress'}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectBridge(bridgeIndex, slotIdx);
                        }}
                        style={
                          isFlipping
                            ? { animationDelay: `${slotIdx * 55}ms` }
                            : undefined
                        }
                        aria-label={`Bridge ${bridgeIndex + 1} letter ${slotIdx + 1}${letter ? `: ${letter}` : ''}`}
                        className={`relative flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-lg border-2 font-display text-xl sm:text-2xl font-bold transition-transform duration-100 focus-visible:outline-none ${boxClass} ${
                          isFlipping ? 'animate-tile-flip' : ''
                        } ${
                          isSlotFocused
                            ? 'ring-2 ring-blue-500 ring-offset-1 dark:ring-offset-slate-900 scale-[1.03]'
                            : ''
                        } ${
                          isMutationTarget && !isSolved
                            ? 'outline-2 outline-dashed outline-indigo-500 outline-offset-2'
                            : ''
                        }`}
                      >
                        <span>{letter}</span>

                        {/* Non-hue semantic indicator corner */}
                        {(visualState === 'exact' ||
                          visualState === 'present' ||
                          visualState === 'absent') && (
                          <span className="absolute right-0.5 top-0.5 opacity-85">
                            <StatusMark status={visualState} />
                          </span>
                        )}

                        {visualState === 'locked' && (
                          <Lock
                            className="absolute right-1 top-1 h-2.5 w-2.5 text-indigo-500 dark:text-indigo-300"
                            aria-hidden="true"
                          />
                        )}

                        {isMutationTarget && !isSolved && (
                          <span className="absolute -bottom-2 rounded bg-indigo-600 px-1 text-[9px] font-mono-tabular font-semibold text-white leading-tight">
                            Δ
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right: Inline Tile-Logic History */}
                <div className="hidden sm:flex w-36 justify-end shrink-0">
                  {isSolved ? (
                    <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>
                        {guesses.length} {guesses.length === 1 ? 'try' : 'tries'}
                      </span>
                    </span>
                  ) : (
                    renderHistoryChips(guesses)
                  )}
                </div>
              </div>

              {/* Tier 1 Clue line & Mobile Compact History */}
              {(hintState.tier >= 1 || (!isSolved && guesses.length > 0)) && (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800/80 pt-1.5 text-xs">
                  {hintState.tier >= 1 ? (
                    <span className="text-indigo-700 dark:text-indigo-300 font-medium">
                      Clue: {puzzle.clues[bridgeIndex]}
                    </span>
                  ) : (
                    <span className="text-slate-400 dark:text-slate-500 sm:hidden">
                      Last test:
                    </span>
                  )}

                  {!isSolved && guesses.length > 0 && (
                    <div className="flex sm:hidden items-center gap-1">
                      {guesses[guesses.length - 1].tiles.map((t, idx) => (
                        <span
                          key={idx}
                          className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-mono-tabular font-bold ${
                            t.status === 'exact'
                              ? 'bg-emerald-600 text-white'
                              : t.status === 'present'
                                ? 'bg-amber-500 text-white'
                                : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          {t.letter}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>

            {renderConnector(bridgeIndex + 1)}
          </React.Fragment>
        );
      })}

      {/* End Anchor */}
      {renderAnchorCard(puzzle.words[5], 'Target')}
    </div>
  );
};

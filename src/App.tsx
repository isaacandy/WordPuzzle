import { useCallback, useEffect, useMemo, useState } from 'react';
import { ArchiveModal } from './components/ArchiveModal';
import { ChainBoard } from './components/ChainBoard';
import { GameHud } from './components/GameHud';
import { HintConsole } from './components/HintConsole';
import { HowToPlayModal } from './components/HowToPlayModal';
import { ResultStatsModal } from './components/ResultStatsModal';
import { TileKeyboard } from './components/TileKeyboard';
import { TitleScreen } from './components/TitleScreen';
import { isValidFourLetterWord } from './data/dictionary';
import {
  getDailyPuzzleForDate,
  getTodayDateString,
  hammingDistance,
} from './data/puzzles';
import {
  GameScreen,
  GuessRecord,
  PlayerStats,
  PuzzleDefinition,
  PuzzleProgress,
} from './types/game';
import { soundEngine } from './utils/audio';
import {
  computeMutationSlot,
  createInitialProgress,
  evaluateWordGuess,
  getBridgeLetterStates,
  loadMuted,
  loadProgress,
  loadStats,
  loadTheme,
  recordCompletion,
  saveMuted,
  saveProgress,
  saveTheme,
} from './utils/gameLogic';

function buildInitialDrafts(progress: PuzzleProgress): [string[], string[], string[], string[]] {
  return [0, 1, 2, 3].map((bIdx) => {
    const revealed = progress.bridgeHints[bIdx].revealedSlots;
    return [0, 1, 2, 3].map((sIdx) => revealed[sIdx] ?? '');
  }) as [string[], string[], string[], string[]];
}

export default function App() {
  const todayStr = useMemo(() => getTodayDateString(), []);
  const { puzzle: dailyPuzzle, dailyNumber } = useMemo(
    () => getDailyPuzzleForDate(todayStr),
    [todayStr]
  );

  const dailyKey = `daily:${todayStr}`;

  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [muted, setMuted] = useState<boolean>(() => {
    const m = loadMuted();
    soundEngine.setMuted(m);
    return m;
  });

  const [activePuzzle, setActivePuzzle] = useState<PuzzleDefinition>(dailyPuzzle);
  const [progress, setProgress] = useState<PuzzleProgress>(() => {
    return loadProgress(dailyKey) ?? createInitialProgress(dailyKey, 'daily', dailyNumber);
  });
  const [stats, setStats] = useState<PlayerStats>(() => loadStats());

  const [drafts, setDrafts] = useState<[string[], string[], string[], string[]]>(() =>
    buildInitialDrafts(
      loadProgress(dailyKey) ?? createInitialProgress(dailyKey, 'daily', dailyNumber)
    )
  );

  const [activeBridge, setActiveBridge] = useState<number>(() => {
    const firstUnsolved = progress.solvedBridges.findIndex((s) => !s);
    return firstUnsolved === -1 ? 0 : firstUnsolved;
  });
  const [activeSlot, setActiveSlot] = useState<number>(0);
  const [shakingBridge, setShakingBridge] = useState<number | null>(null);
  const [flippingBridge, setFlippingBridge] = useState<number | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [showStatsModal, setShowStatsModal] = useState(false);
  const [showHowToPlay, setShowHowToPlay] = useState(false);
  const [showArchive, setShowArchive] = useState(false);

  // Apply Tailwind dark class cleanly on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveTheme(theme);
  }, [theme]);

  // Persist progress whenever it updates
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const showToast = useCallback((msg: string) => {
    setFeedbackMessage(msg);
    window.setTimeout(() => {
      setFeedbackMessage((prev) => (prev === msg ? null : prev));
    }, 2400);
  }, []);

  const triggerShake = useCallback((bridgeIdx: number, msg: string) => {
    soundEngine.playError();
    setShakingBridge(bridgeIdx);
    showToast(msg);
    window.setTimeout(() => setShakingBridge(null), 240);
  }, [showToast]);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const toggleMute = () => {
    setMuted((prev) => {
      const next = !prev;
      soundEngine.setMuted(next);
      saveMuted(next);
      return next;
    });
  };

  const loadPuzzleSession = useCallback(
    (puzzle: PuzzleDefinition, mode: 'daily' | 'archive') => {
      const key = mode === 'daily' ? dailyKey : `archive:${puzzle.id}`;
      const num = mode === 'daily' ? dailyNumber : puzzle.number;
      const existing = loadProgress(key) ?? createInitialProgress(key, mode, num);
      setActivePuzzle(puzzle);
      setProgress(existing);
      setDrafts(buildInitialDrafts(existing));
      const firstUnsolved = existing.solvedBridges.findIndex((s) => !s);
      setActiveBridge(firstUnsolved === -1 ? 0 : firstUnsolved);
      setActiveSlot(0);
      setFeedbackMessage(null);
      setScreen('PLAYING');
    },
    [dailyKey, dailyNumber]
  );

  const handleStartDaily = useCallback(() => {
    soundEngine.playCardSelect();
    loadPuzzleSession(dailyPuzzle, 'daily');
    const existing = loadProgress(dailyKey);
    if (existing && (existing.status === 'won' || existing.status === 'lost')) {
      window.setTimeout(() => setShowStatsModal(true), 180);
    }
  }, [dailyKey, dailyPuzzle, loadPuzzleSession]);

  const handleSelectBridge = useCallback(
    (bridgeIndex: number, slotIndex?: number) => {
      if (progress.solvedBridges[bridgeIndex] || progress.status !== 'in_progress') return;
      soundEngine.playCardSelect();
      setActiveBridge(bridgeIndex);
      if (slotIndex !== undefined) {
        setActiveSlot(slotIndex);
      } else {
        const revealed = progress.bridgeHints[bridgeIndex].revealedSlots;
        const draft = drafts[bridgeIndex];
        const firstEditable = [0, 1, 2, 3].find((i) => !revealed[i] && !draft[i]);
        const firstUnlocked = [0, 1, 2, 3].find((i) => !revealed[i]);
        setActiveSlot(firstEditable ?? firstUnlocked ?? 0);
      }
    },
    [drafts, progress.bridgeHints, progress.solvedBridges, progress.status]
  );

  const handleMirrorNeighbor = useCallback(
    (bridgeIndex: number, sourceWord: string) => {
      if (progress.status !== 'in_progress' || progress.solvedBridges[bridgeIndex]) return;
      soundEngine.playCardSelect();
      const revealed = progress.bridgeHints[bridgeIndex].revealedSlots;
      setDrafts((prev) => {
        const next = prev.map((arr) => [...arr]) as [string[], string[], string[], string[]];
        for (let i = 0; i < 4; i++) {
          next[bridgeIndex][i] = revealed[i] ?? sourceWord[i];
        }
        return next;
      });
      const mutSlot = progress.bridgeHints[bridgeIndex].mutationSlot;
      if (mutSlot !== null && !revealed[mutSlot]) {
        setActiveSlot(mutSlot);
      }
      showToast(`Copied ${sourceWord} — swap 1 letter tile`);
    },
    [progress.bridgeHints, progress.solvedBridges, progress.status, showToast]
  );

  const handleTypeLetter = useCallback(
    (letter: string) => {
      if (progress.status !== 'in_progress') return;
      if (progress.solvedBridges[activeBridge]) return;

      const ch = letter.toUpperCase();
      const revealed = progress.bridgeHints[activeBridge].revealedSlots;

      // Find target slot (current slot if unlocked, else next unlocked slot)
      let targetSlot = activeSlot;
      if (revealed[targetSlot]) {
        const nextUnlocked = [0, 1, 2, 3].find((i) => i >= targetSlot && !revealed[i]);
        if (nextUnlocked === undefined) return;
        targetSlot = nextUnlocked;
      }

      soundEngine.playTileTap();

      setDrafts((prev) => {
        const next = prev.map((arr) => [...arr]) as [string[], string[], string[], string[]];
        next[activeBridge][targetSlot] = ch;
        return next;
      });

      // Advance cursor to next unlocked empty slot, or next unlocked slot
      const afterUnlocked = [0, 1, 2, 3].find(
        (i) => i > targetSlot && !revealed[i]
      );
      if (afterUnlocked !== undefined) {
        setActiveSlot(afterUnlocked);
      }
    },
    [activeBridge, activeSlot, progress.bridgeHints, progress.solvedBridges, progress.status]
  );

  const handleBackspace = useCallback(() => {
    if (progress.status !== 'in_progress') return;
    if (progress.solvedBridges[activeBridge]) return;

    const revealed = progress.bridgeHints[activeBridge].revealedSlots;
    const currentDraft = drafts[activeBridge];

    soundEngine.playBackspace();

    // Clear current slot if non-empty & unlocked, else move backward to previous non-empty unlocked slot
    if (currentDraft[activeSlot] && !revealed[activeSlot]) {
      setDrafts((prev) => {
        const next = prev.map((arr) => [...arr]) as [string[], string[], string[], string[]];
        next[activeBridge][activeSlot] = '';
        return next;
      });
      return;
    }

    for (let i = activeSlot - 1; i >= 0; i--) {
      if (!revealed[i]) {
        setActiveSlot(i);
        if (currentDraft[i]) {
          setDrafts((prev) => {
            const next = prev.map((arr) => [...arr]) as [string[], string[], string[], string[]];
            next[activeBridge][i] = '';
            return next;
          });
        }
        return;
      }
    }

    // Fallback: clear rightmost non-empty unlocked slot
    for (let i = 3; i >= 0; i--) {
      if (!revealed[i] && currentDraft[i]) {
        setActiveSlot(i);
        setDrafts((prev) => {
          const next = prev.map((arr) => [...arr]) as [string[], string[], string[], string[]];
          next[activeBridge][i] = '';
          return next;
        });
        return;
      }
    }
  }, [activeBridge, activeSlot, drafts, progress.bridgeHints, progress.solvedBridges, progress.status]);

  const handleSubmitGuess = useCallback(() => {
    if (progress.status !== 'in_progress') return;
    if (progress.solvedBridges[activeBridge]) return;

    const revealed = progress.bridgeHints[activeBridge].revealedSlots;
    const mergedLetters = [0, 1, 2, 3].map(
      (i) => drafts[activeBridge][i] || revealed[i] || ''
    );
    if (mergedLetters.some((ch) => ch.length !== 1)) {
      triggerShake(activeBridge, 'Fill all 4 letter tiles first');
      return;
    }

    const candidate = mergedLetters.join('').toUpperCase();

    if (!isValidFourLetterWord(candidate)) {
      triggerShake(activeBridge, `"${candidate}" is not in the word list`);
      return;
    }

    // Validate 1-letter chain distance against any already-solved neighbor (including anchors!)
    const upperChainWord =
      activeBridge === 0
        ? activePuzzle.words[0]
        : progress.solvedBridges[activeBridge - 1]
          ? activePuzzle.words[activeBridge]
          : null;

    if (upperChainWord && hammingDistance(candidate, upperChainWord) !== 1) {
      triggerShake(activeBridge, `Must differ by 1 letter from ${upperChainWord}`);
      return;
    }

    const lowerChainWord =
      activeBridge === 3
        ? activePuzzle.words[5]
        : progress.solvedBridges[activeBridge + 1]
          ? activePuzzle.words[activeBridge + 2]
          : null;

    if (lowerChainWord && hammingDistance(candidate, lowerChainWord) !== 1) {
      triggerShake(activeBridge, `Must differ by 1 letter from ${lowerChainWord}`);
      return;
    }

    // Prevent duplicate identical guess on same bridge
    if (progress.bridgeGuesses[activeBridge].some((g) => g.word === candidate)) {
      triggerShake(activeBridge, `Already tested "${candidate}" on Card 0${activeBridge + 1}`);
      return;
    }

    const targetWord = activePuzzle.words[activeBridge + 1];
    const tiles = evaluateWordGuess(candidate, targetWord);
    const isBridgeSolved = candidate === targetWord;
    const nextMoveNumber = progress.guessesUsed + 1;

    const record: GuessRecord = {
      id: `${Date.now()}-${nextMoveNumber}`,
      bridgeIndex: activeBridge,
      word: candidate,
      tiles,
      moveNumber: nextMoveNumber,
      solved: isBridgeSolved,
    };

    // Flip animation + staggered audio
    setFlippingBridge(activeBridge);
    window.setTimeout(() => setFlippingBridge(null), 500);
    tiles.forEach((t, idx) => soundEngine.playTileFlip(idx, t.status));

    const nextSolvedBridges = [...progress.solvedBridges] as [
      boolean,
      boolean,
      boolean,
      boolean,
    ];
    if (isBridgeSolved) {
      nextSolvedBridges[activeBridge] = true;
    }

    const nextBridgeGuesses = progress.bridgeGuesses.map((arr, idx) =>
      idx === activeBridge ? [...arr, record] : arr
    ) as [GuessRecord[], GuessRecord[], GuessRecord[], GuessRecord[]];

    const allSolved = nextSolvedBridges.every(Boolean);
    const outOfMoves = !allSolved && nextMoveNumber >= progress.maxGuesses;
    const nextStatus: PuzzleProgress['status'] = allSolved
      ? 'won'
      : outOfMoves
        ? 'lost'
        : 'in_progress';

    const updatedProgress: PuzzleProgress = {
      ...progress,
      guessesUsed: nextMoveNumber,
      solvedBridges: nextSolvedBridges,
      bridgeGuesses: nextBridgeGuesses,
      moveLog: [...progress.moveLog, record],
      status: nextStatus,
      completedAt: nextStatus !== 'in_progress' ? new Date().toISOString() : undefined,
    };

    setProgress(updatedProgress);

    if (nextStatus === 'won') {
      soundEngine.playVictory();
      const updatedStats = recordCompletion(updatedProgress, activePuzzle.id, todayStr);
      setStats(updatedStats);
      window.setTimeout(() => setShowStatsModal(true), 650);
    } else if (nextStatus === 'lost') {
      soundEngine.playDefeat();
      const updatedStats = recordCompletion(updatedProgress, activePuzzle.id, todayStr);
      setStats(updatedStats);
      window.setTimeout(() => setShowStatsModal(true), 650);
    } else if (isBridgeSolved) {
      soundEngine.playBridgeSolved();
      const nextIdx = nextSolvedBridges.findIndex((s) => !s);
      if (nextIdx !== -1) {
        setActiveBridge(nextIdx);
        const nextRevealed = updatedProgress.bridgeHints[nextIdx].revealedSlots;
        const firstUnlocked = [0, 1, 2, 3].find((i) => !nextRevealed[i]);
        setActiveSlot(firstUnlocked ?? 0);
      }
      showToast(`Card 0${activeBridge + 1} linked: ${targetWord}`);
    } else {
      // Clear unrevealed draft letters or keep exact ones? Keep user's draft so they can edit 1 letter effortlessly!
      showToast(`Tested ${candidate} — check tile feedback`);
    }
  }, [activeBridge, activePuzzle.id, activePuzzle.words, drafts, progress, showToast, todayStr, triggerShake]);

  const handleUseHint = useCallback(
    (requestedTier: 1 | 2 | 3) => {
      if (progress.status !== 'in_progress') return;
      if (progress.solvedBridges[activeBridge]) return;

      const currentHint = progress.bridgeHints[activeBridge];
      if (currentHint.tier >= requestedTier) return;

      const cost = requestedTier - currentHint.tier;
      if (progress.hintsUsed + cost > progress.maxHints) {
        showToast(
          progress.hintsUsed >= progress.maxHints
            ? 'All 6 hint credits used'
            : `Need ${cost} hint credits (${progress.maxHints - progress.hintsUsed} left)`
        );
        return;
      }

      const targetWord = activePuzzle.words[activeBridge + 1];
      const nextHint = {
        ...currentHint,
        revealedSlots: { ...currentHint.revealedSlots },
        tier: requestedTier,
      };

      if (requestedTier >= 2 && nextHint.mutationSlot === null) {
        nextHint.mutationSlot = computeMutationSlot(activePuzzle, activeBridge);
      }

      if (requestedTier === 3) {
        // Choose mutation slot first if not yet revealed/guessed exact, else first unguessed slot
        const guesses = progress.bridgeGuesses[activeBridge];
        const exactKnown = new Set<number>();
        for (const g of guesses) {
          g.tiles.forEach((t, idx) => {
            if (t.status === 'exact') exactKnown.add(idx);
          });
        }
        const mut = nextHint.mutationSlot ?? computeMutationSlot(activePuzzle, activeBridge);
        const candidateSlots = [mut, 0, 1, 2, 3].filter(
          (slot, idx, arr) => arr.indexOf(slot) === idx && !nextHint.revealedSlots[slot]
        );
        const slotToReveal =
          candidateSlots.find((s) => !exactKnown.has(s)) ?? candidateSlots[0] ?? 0;

        nextHint.revealedSlots[slotToReveal] = targetWord[slotToReveal];

        // Also place it into draft
        setDrafts((prev) => {
          const next = prev.map((arr) => [...arr]) as [string[], string[], string[], string[]];
          next[activeBridge][slotToReveal] = targetWord[slotToReveal];
          return next;
        });
      }

      soundEngine.playHint(requestedTier);

      const nextBridgeHints = progress.bridgeHints.map((h, idx) =>
        idx === activeBridge ? nextHint : h
      ) as PuzzleProgress['bridgeHints'];

      setProgress((prev) => ({
        ...prev,
        hintsUsed: prev.hintsUsed + cost,
        bridgeHints: nextBridgeHints,
      }));

      if (requestedTier === 1) {
        showToast('Tier 1 Hint: Clue revealed on card');
      } else if (requestedTier === 2) {
        showToast(`Tier 2 Hint: Slot ${(nextHint.mutationSlot ?? 0) + 1} mutates`);
      } else {
        showToast('Tier 3 Hint: Letter tile locked onto card');
      }
    },
    [activeBridge, activePuzzle, progress.bridgeGuesses, progress.bridgeHints, progress.hintsUsed, progress.maxHints, progress.solvedBridges, progress.status, showToast]
  );

  // Physical keyboard controls during PLAYING
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (showStatsModal || showHowToPlay || showArchive) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowUp') {
        e.preventDefault();
        for (let step = 1; step <= 4; step++) {
          const idx = (activeBridge - step + 4) % 4;
          if (!progress.solvedBridges[idx]) {
            handleSelectBridge(idx);
            break;
          }
        }
        return;
      }

      if (e.key === 'ArrowDown' || e.key === 'Tab') {
        e.preventDefault();
        for (let step = 1; step <= 4; step++) {
          const idx = (activeBridge + step) % 4;
          if (!progress.solvedBridges[idx]) {
            handleSelectBridge(idx);
            break;
          }
        }
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveSlot((s) => Math.max(0, s - 1));
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveSlot((s) => Math.min(3, s + 1));
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmitGuess();
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }

      if (e.key === '1' || e.key === '2' || e.key === '3') {
        e.preventDefault();
        handleUseHint(Number(e.key) as 1 | 2 | 3);
        return;
      }

      if (/^[a-zA-Z]$/.test(e.key)) {
        e.preventDefault();
        handleTypeLetter(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    activeBridge,
    handleBackspace,
    handleSelectBridge,
    handleSubmitGuess,
    handleTypeLetter,
    handleUseHint,
    progress.solvedBridges,
    screen,
    showArchive,
    showHowToPlay,
    showStatsModal,
  ]);

  const activeLetterStates = useMemo(
    () => getBridgeLetterStates(progress.bridgeGuesses[activeBridge]),
    [activeBridge, progress.bridgeGuesses]
  );

  const canSubmitActive = useMemo(() => {
    const revealed = progress.bridgeHints[activeBridge].revealedSlots;
    return [0, 1, 2, 3].every(
      (i) => (drafts[activeBridge][i] || revealed[i] || '').length === 1
    );
  }, [activeBridge, drafts, progress.bridgeHints]);

  const dailySavedProgress = useMemo(() => {
    if (progress.mode === 'daily') return progress;
    return loadProgress(dailyKey);
  }, [dailyKey, progress]);

  return (
    <div className="min-h-dvh bg-[#EEF2F6] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-150">
      {screen === 'TITLE_MENU' ? (
        <TitleScreen
          dailyPuzzle={dailyPuzzle}
          dailyNumber={dailyNumber}
          dailyProgress={dailySavedProgress}
          stats={stats}
          muted={muted}
          onToggleMute={toggleMute}
          onStartDaily={handleStartDaily}
          onOpenArchive={() => setShowArchive(true)}
          onOpenHowToPlay={() => setShowHowToPlay(true)}
        />
      ) : (
        <div className="flex min-h-dvh flex-col justify-between">
          <GameHud
            puzzle={activePuzzle}
            progress={progress}
            theme={theme}
            muted={muted}
            onBackToTitle={() => setScreen('TITLE_MENU')}
            onToggleTheme={toggleTheme}
            onToggleMute={toggleMute}
            onOpenStats={() => setShowStatsModal(true)}
            onOpenArchive={() => setShowArchive(true)}
            onOpenHowToPlay={() => setShowHowToPlay(true)}
          />

          <main className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-between px-3 py-3 sm:px-6 sm:py-4 gap-3">
            {/* Compact Status & Feedback Line (Zero-pill, never occludes board) */}
            <div className="flex h-6 items-center justify-center text-center">
              {feedbackMessage ? (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs sm:text-sm font-medium text-blue-700 dark:text-blue-300 animate-tile-pop"
                >
                  {feedbackMessage}
                </p>
              ) : progress.status !== 'in_progress' ? (
                <div className="flex items-center gap-3 text-xs sm:text-sm">
                  <span className="font-medium text-slate-600 dark:text-slate-300">
                    {progress.status === 'won'
                      ? `Solved in ${progress.guessesUsed} moves`
                      : 'Puzzle ended'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowStatsModal(true)}
                    className="font-semibold text-blue-600 dark:text-blue-400 underline underline-offset-4 hover:text-blue-500"
                  >
                    Share Spoiler-Free Grid
                  </button>
                </div>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400 md:hidden font-mono-tabular">
                  Moves {progress.guessesUsed}/{progress.maxGuesses} · Hints {progress.hintsUsed}/{progress.maxHints}
                </p>
              )}
            </div>

            {/* Active 6-Card Word Chain Board */}
            <div className="my-auto">
              <ChainBoard
                puzzle={activePuzzle}
                progress={progress}
                activeBridge={activeBridge}
                activeSlot={activeSlot}
                drafts={drafts}
                shakingBridge={shakingBridge}
                flippingBridge={flippingBridge}
                onSelectBridge={handleSelectBridge}
                onMirrorNeighbor={handleMirrorNeighbor}
              />
            </div>

            {/* Bottom Controls: 3-Tier Hint Console + Tile Keyboard */}
            <div className="space-y-2.5 pb-1">
              <HintConsole
                activeBridge={activeBridge}
                isSolved={progress.solvedBridges[activeBridge]}
                isGameOver={progress.status !== 'in_progress'}
                hintsUsed={progress.hintsUsed}
                maxHints={progress.maxHints}
                hintState={progress.bridgeHints[activeBridge]}
                onUseHint={handleUseHint}
              />

              <TileKeyboard
                letterStates={activeLetterStates}
                canSubmit={canSubmitActive}
                disabled={progress.status !== 'in_progress'}
                onKey={handleTypeLetter}
                onBackspace={handleBackspace}
                onSubmit={handleSubmitGuess}
              />
            </div>
          </main>
        </div>
      )}

      {/* Modals */}
      <ResultStatsModal
        isOpen={showStatsModal}
        puzzle={activePuzzle}
        progress={progress}
        stats={stats}
        onClose={() => setShowStatsModal(false)}
        onOpenArchive={() => setShowArchive(true)}
      />

      <HowToPlayModal
        isOpen={showHowToPlay}
        onClose={() => setShowHowToPlay(false)}
      />

      <ArchiveModal
        isOpen={showArchive}
        dailyPuzzleId={dailyPuzzle.id}
        activePuzzleKey={progress.puzzleKey}
        stats={stats}
        onSelectDaily={() => loadPuzzleSession(dailyPuzzle, 'daily')}
        onSelectArchivePuzzle={(p) => loadPuzzleSession(p, 'archive')}
        onClose={() => setShowArchive(false)}
      />
    </div>
  );
}

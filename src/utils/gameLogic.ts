import {
  BridgeHintState,
  PlayerStats,
  PuzzleDefinition,
  PuzzleProgress,
  TileEvaluation,
} from '../types/game';

export const MAX_MOVES = 10;
export const MAX_HINTS = 6;

const STATS_KEY = 'chainwork_v1_stats';
const PROGRESS_PREFIX = 'chainwork_v1_progress_';
const THEME_KEY = 'chainwork_v1_theme';
const MUTE_KEY = 'chainwork_v1_muted';

export function evaluateWordGuess(guess: string, target: string): TileEvaluation[] {
  const g = guess.toUpperCase().split('');
  const t = target.toUpperCase().split('');
  const result: TileEvaluation[] = g.map((letter) => ({ letter, status: 'absent' }));
  const remainingCounts: Record<string, number> = {};

  // Pass 1: exact matches
  for (let i = 0; i < 4; i++) {
    if (g[i] === t[i]) {
      result[i].status = 'exact';
    } else {
      remainingCounts[t[i]] = (remainingCounts[t[i]] ?? 0) + 1;
    }
  }

  // Pass 2: present in wrong position
  for (let i = 0; i < 4; i++) {
    if (result[i].status === 'exact') continue;
    const ch = g[i];
    if ((remainingCounts[ch] ?? 0) > 0) {
      result[i].status = 'present';
      remainingCounts[ch] -= 1;
    }
  }

  return result;
}

export function computeMutationSlot(puzzle: PuzzleDefinition, bridgeIndex: number): number {
  const upper = puzzle.words[bridgeIndex];
  const target = puzzle.words[bridgeIndex + 1];
  for (let i = 0; i < 4; i++) {
    if (upper[i] !== target[i]) return i;
  }
  return 0;
}

function emptyHint(): BridgeHintState {
  return {
    tier: 0,
    mutationSlot: null,
    revealedSlots: {},
  };
}

export function createInitialProgress(
  puzzleKey: string,
  mode: 'daily' | 'archive',
  puzzleNumber: number
): PuzzleProgress {
  return {
    puzzleKey,
    mode,
    puzzleNumber,
    guessesUsed: 0,
    maxGuesses: MAX_MOVES,
    hintsUsed: 0,
    maxHints: MAX_HINTS,
    solvedBridges: [false, false, false, false],
    bridgeGuesses: [[], [], [], []],
    moveLog: [],
    bridgeHints: [emptyHint(), emptyHint(), emptyHint(), emptyHint()],
    status: 'in_progress',
  };
}

export function loadProgress(puzzleKey: string): PuzzleProgress | null {
  try {
    const raw = localStorage.getItem(PROGRESS_PREFIX + puzzleKey);
    if (!raw) return null;
    return JSON.parse(raw) as PuzzleProgress;
  } catch {
    return null;
  }
}

export function saveProgress(progress: PuzzleProgress): void {
  try {
    localStorage.setItem(PROGRESS_PREFIX + progress.puzzleKey, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function defaultStats(): PlayerStats {
  return {
    played: 0,
    wins: 0,
    pureSolves: 0,
    currentStreak: 0,
    maxStreak: 0,
    lastSolvedDate: null,
    guessDistribution: { 4: 0, 5: 0, 6: 0, 7: 0, 8: 0, 9: 0, 10: 0 },
    archiveSolvedIds: [],
  };
}

export function loadStats(): PlayerStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return defaultStats();
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      ...defaultStats(),
      ...parsed,
      guessDistribution: {
        ...defaultStats().guessDistribution,
        ...(parsed.guessDistribution ?? {}),
      },
      archiveSolvedIds: parsed.archiveSolvedIds ?? [],
    };
  } catch {
    return defaultStats();
  }
}

function isPreviousDay(prevDate: string, currentDate: string): boolean {
  const [py, pm, pd] = prevDate.split('-').map(Number);
  const [cy, cm, cd] = currentDate.split('-').map(Number);
  const pUtc = Date.UTC(py, pm - 1, pd);
  const cUtc = Date.UTC(cy, cm - 1, cd);
  return cUtc - pUtc === 86_400_000;
}

export function recordCompletion(
  progress: PuzzleProgress,
  puzzleId: string,
  todayDateStr: string
): PlayerStats {
  const stats = loadStats();

  if (progress.mode === 'daily') {
    const alreadyRecordedToday = stats.lastSolvedDate === todayDateStr && progress.status === 'won';
    if (!alreadyRecordedToday) {
      stats.played += 1;
      if (progress.status === 'won') {
        stats.wins += 1;
        if (progress.hintsUsed === 0) {
          stats.pureSolves += 1;
        }
        if (stats.lastSolvedDate && isPreviousDay(stats.lastSolvedDate, todayDateStr)) {
          stats.currentStreak += 1;
        } else {
          stats.currentStreak = 1;
        }
        stats.maxStreak = Math.max(stats.maxStreak, stats.currentStreak);
        stats.lastSolvedDate = todayDateStr;
        const bucket = Math.min(MAX_MOVES, Math.max(4, progress.guessesUsed));
        stats.guessDistribution[bucket] = (stats.guessDistribution[bucket] ?? 0) + 1;
      } else {
        stats.currentStreak = 0;
      }
    }
  } else {
    if (progress.status === 'won' && !stats.archiveSolvedIds.includes(puzzleId)) {
      stats.archiveSolvedIds = [...stats.archiveSolvedIds, puzzleId];
    }
  }

  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // Ignore
  }

  return stats;
}

export function loadTheme(): 'light' | 'dark' {
  try {
    const val = localStorage.getItem(THEME_KEY);
    return val === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Ignore
  }
}

export function loadMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, String(muted));
  } catch {
    // Ignore
  }
}

export function getNextDailyCountdown(): string {
  const now = new Date();
  const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  const diffMs = Math.max(0, tomorrow.getTime() - now.getTime());
  const totalSec = Math.floor(diffMs / 1000);
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function getBridgeLetterStates(
  guesses: { tiles: TileEvaluation[] }[]
): Record<string, 'exact' | 'present' | 'absent'> {
  const rank: Record<'exact' | 'present' | 'absent', number> = {
    absent: 1,
    present: 2,
    exact: 3,
  };
  const map: Record<string, 'exact' | 'present' | 'absent'> = {};
  for (const g of guesses) {
    for (const tile of g.tiles) {
      const existing = map[tile.letter];
      if (!existing || rank[tile.status] > rank[existing]) {
        map[tile.letter] = tile.status;
      }
    }
  }
  return map;
}

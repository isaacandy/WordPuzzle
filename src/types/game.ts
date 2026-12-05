export type GameScreen = 'TITLE_MENU' | 'PLAYING';

export type TileStatus = 'empty' | 'draft' | 'locked' | 'exact' | 'present' | 'absent';

export type HintTier = 0 | 1 | 2 | 3;

export interface PuzzleDefinition {
  id: string;
  number: number;
  theme: string;
  difficulty: 'Standard' | 'Challenging';
  words: [string, string, string, string, string, string];
  clues: [string, string, string, string]; // Clues for bridge indices 1, 2, 3, 4
}

export interface TileEvaluation {
  letter: string;
  status: 'exact' | 'present' | 'absent';
}

export interface GuessRecord {
  id: string;
  bridgeIndex: number; // 0..3 corresponding to words[1..4]
  word: string;
  tiles: TileEvaluation[];
  moveNumber: number;
  solved: boolean;
}

export interface BridgeHintState {
  tier: HintTier;
  mutationSlot: number | null; // 0..3 slot index that differs from upper anchor (Tier 2)
  revealedSlots: Record<number, string>; // slot index -> revealed letter (Tier 3)
}

export interface PuzzleProgress {
  puzzleKey: string; // e.g., "daily:2026-12-05" or "archive:harbor-crossing"
  mode: 'daily' | 'archive';
  puzzleNumber: number;
  guessesUsed: number;
  maxGuesses: number;
  hintsUsed: number;
  maxHints: number;
  solvedBridges: [boolean, boolean, boolean, boolean];
  bridgeGuesses: [GuessRecord[], GuessRecord[], GuessRecord[], GuessRecord[]];
  moveLog: GuessRecord[];
  bridgeHints: [BridgeHintState, BridgeHintState, BridgeHintState, BridgeHintState];
  status: 'in_progress' | 'won' | 'lost';
  completedAt?: string;
}

export interface PlayerStats {
  played: number;
  wins: number;
  pureSolves: number; // wins with 0 hints used
  currentStreak: number;
  maxStreak: number;
  lastSolvedDate: string | null; // YYYY-MM-DD
  guessDistribution: Record<number, number>; // keys 4..10
  archiveSolvedIds: string[];
}

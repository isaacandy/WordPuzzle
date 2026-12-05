import { PlayerStats, PuzzleDefinition, PuzzleProgress, TileEvaluation } from '../types/game';

export type ShareGridFormat = 'chain' | 'moves';

function tileToEmoji(status: TileEvaluation['status']): string {
  if (status === 'exact') return '🟩';
  if (status === 'present') return '🟨';
  return '⬛';
}

function tierTag(tier: number): string {
  if (tier === 0) return 'Pure';
  return `T${tier}`;
}

export function buildSpoilerFreeShareText(
  progress: PuzzleProgress,
  puzzle: PuzzleDefinition,
  stats: PlayerStats,
  format: ShareGridFormat
): string {
  const label =
    progress.mode === 'daily'
      ? `Chainwork #${String(progress.puzzleNumber).padStart(3, '0')}`
      : `Chainwork Archive · ${puzzle.theme}`;
  const score =
    progress.status === 'won'
      ? `${progress.guessesUsed}/${progress.maxGuesses}`
      : `X/${progress.maxGuesses}`;
  const solvedCount = progress.solvedBridges.filter(Boolean).length;

  const lines: string[] = [
    `${label} · ${score}`,
    `Theme: ${puzzle.theme} · Links: ${solvedCount}/4`,
  ];

  if (format === 'chain') {
    for (let i = 0; i < 4; i++) {
      const guesses = progress.bridgeGuesses[i];
      const hintTier = progress.bridgeHints[i].tier;
      const lastGuess = guesses[guesses.length - 1];
      const grid = lastGuess
        ? lastGuess.tiles.map((t) => tileToEmoji(t.status)).join('')
        : '⬜⬜⬜⬜';
      const tries = guesses.length > 0 ? `${guesses.length}×` : '—';
      lines.push(`R${i + 1} ${grid} · ${tries} · ${tierTag(hintTier)}`);
    }
  } else {
    for (const move of progress.moveLog) {
      const grid = move.tiles.map((t) => tileToEmoji(t.status)).join('');
      lines.push(`R${move.bridgeIndex + 1} ${grid}`);
    }
  }

  const footerParts: string[] = [];
  if (progress.hintsUsed === 0 && progress.status === 'won') {
    footerParts.push('No Hints');
  } else {
    footerParts.push(`Hints: ${progress.hintsUsed}/${progress.maxHints}`);
  }
  if (progress.mode === 'daily' && stats.currentStreak > 0) {
    footerParts.push(`Streak: ${stats.currentStreak}`);
  }
  lines.push(footerParts.join(' · '));

  return lines.join('\n');
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fallback below
  }
  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export async function generateShareCardBlob(
  progress: PuzzleProgress,
  puzzle: PuzzleDefinition,
  stats: PlayerStats
): Promise<Blob | null> {
  const canvas = document.createElement('canvas');
  canvas.width = 960;
  canvas.height = 1040;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Background
  ctx.fillStyle = '#0F172A';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Inner card surface
  ctx.fillStyle = '#1E293B';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(56, 56, 848, 928, 28);
  ctx.fill();
  ctx.stroke();

  // Header metadata
  ctx.fillStyle = '#94A3B8';
  ctx.font = '600 22px "Plus Jakarta Sans", system-ui, sans-serif';
  const modeText =
    progress.mode === 'daily'
      ? `DAILY PUZZLE #${String(progress.puzzleNumber).padStart(3, '0')}`
      : `ARCHIVE PUZZLE #${String(puzzle.number).padStart(3, '0')}`;
  ctx.fillText(modeText, 108, 128);

  // Title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 54px "Bricolage Grotesque", system-ui, sans-serif';
  ctx.fillText('Chainwork', 108, 192);

  // Theme & Score
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '500 26px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText(`Theme: ${puzzle.theme}`, 108, 236);

  const scoreText =
    progress.status === 'won'
      ? `${progress.guessesUsed} / ${progress.maxGuesses} Moves`
      : `Incomplete · ${progress.solvedBridges.filter(Boolean).length}/4 Links`;
  ctx.fillStyle = progress.status === 'won' ? '#34D399' : '#FBBF24';
  ctx.font = '700 28px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(scoreText, 852, 192);
  ctx.textAlign = 'left';

  // Divider
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(108, 272);
  ctx.lineTo(852, 272);
  ctx.stroke();

  // Spoiler-free Chain Matrix (Start anchor bar + 4 bridge rows + End anchor bar)
  const startY = 318;
  const rowGap = 112;

  // Anchor top indicator
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(108, startY, 304, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('START ANCHOR · LOCKED', 136, startY + 30);

  for (let i = 0; i < 4; i++) {
    const y = startY + 74 + i * rowGap;
    const guesses = progress.bridgeGuesses[i];
    const lastGuess = guesses[guesses.length - 1];
    const tier = progress.bridgeHints[i].tier;

    // Rung label
    ctx.fillStyle = '#94A3B8';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    ctx.fillText(`R${i + 1}`, 108, y + 48);

    // 4 spoiler-free tiles
    for (let c = 0; c < 4; c++) {
      const tx = 166 + c * 82;
      const status = lastGuess ? lastGuess.tiles[c].status : 'empty';
      ctx.fillStyle =
        status === 'exact'
          ? '#059669'
          : status === 'present'
            ? '#D97706'
            : status === 'absent'
              ? '#475569'
              : '#0F172A';
      ctx.beginPath();
      ctx.roundRect(tx, y + 6, 70, 70, 14);
      ctx.fill();

      // Non-hue glyph inside tile
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.font = '700 24px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      const glyph =
        status === 'exact'
          ? '✓'
          : status === 'present'
            ? '↔'
            : status === 'absent'
              ? '×'
              : '·';
      ctx.fillText(glyph, tx + 35, y + 50);
      ctx.textAlign = 'left';
    }

    // Attempts & Hint tier summary
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 22px "JetBrains Mono", monospace';
    const attemptsStr = guesses.length > 0 ? `${guesses.length} ${guesses.length === 1 ? 'try' : 'tries'}` : 'unsolved';
    ctx.fillText(attemptsStr, 520, y + 48);

    ctx.fillStyle = tier === 0 ? '#34D399' : '#A5B4FC';
    ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(
      tier === 0 ? 'Pure Logic' : `Hint Tier ${tier}`,
      852,
      y + 48
    );
    ctx.textAlign = 'left';
  }

  // Anchor bottom indicator
  const endY = startY + 74 + 4 * rowGap;
  ctx.fillStyle = '#334155';
  ctx.beginPath();
  ctx.roundRect(108, endY, 304, 48, 12);
  ctx.fill();
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '600 18px "JetBrains Mono", monospace';
  ctx.fillText('END ANCHOR · LOCKED', 136, endY + 30);

  // Footer strip
  ctx.strokeStyle = '#334155';
  ctx.beginPath();
  ctx.moveTo(108, 868);
  ctx.lineTo(852, 868);
  ctx.stroke();

  ctx.fillStyle = '#94A3B8';
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    `Hints Used: ${progress.hintsUsed}/${progress.maxHints}`,
    108,
    926
  );

  ctx.textAlign = 'right';
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 24px "JetBrains Mono", monospace';
  ctx.fillText(
    progress.mode === 'daily'
      ? `Streak: ${stats.currentStreak}d · Win Rate: ${stats.played ? Math.round((stats.wins / stats.played) * 100) : 0}%`
      : `Archive Mode · Spoiler-Free`,
    852,
    926
  );

  return new Promise((resolve) => {
    canvas.toBlob((blob) => resolve(blob), 'image/png');
  });
}

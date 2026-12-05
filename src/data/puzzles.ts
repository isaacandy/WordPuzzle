import { PuzzleDefinition } from '../types/game';
import { VALID_WORDS } from './dictionary';

export const PUZZLES: PuzzleDefinition[] = [
  {
    id: 'harbor-crossing',
    number: 1,
    theme: 'Harbor Crossing',
    difficulty: 'Standard',
    words: ['SHIP', 'SHOP', 'SHOT', 'SOOT', 'BOOT', 'BOAT'],
    clues: [
      'Retail store or workshop',
      'Fired round, or an attempt',
      'Black powdery chimney residue',
      'Sturdy ankle-high footwear',
    ],
  },
  {
    id: 'temperature-shift',
    number: 2,
    theme: 'Temperature Shift',
    difficulty: 'Standard',
    words: ['HOLD', 'COLD', 'CORD', 'WORD', 'WORM', 'WARM'],
    clues: [
      'Chilly, or lacking heat',
      'Twisted rope or electrical cable',
      'Single unit of spoken language',
      'Burrowing garden invertebrate',
    ],
  },
  {
    id: 'midnight-to-meadow',
    number: 3,
    theme: 'Midnight to Meadow',
    difficulty: 'Standard',
    words: ['DARK', 'DARE', 'WARE', 'WANE', 'WAND', 'LAND'],
    clues: [
      'Bold challenge or act of courage',
      'Manufactured pottery or goods',
      'Gradually shrink, like the moon',
      'Slender wooden rod in magic',
    ],
  },
  {
    id: 'stagecraft',
    number: 4,
    theme: 'Stagecraft',
    difficulty: 'Standard',
    words: ['STAR', 'STAY', 'SLAY', 'PLAY', 'PLAN', 'CLAN'],
    clues: [
      'Remain in place',
      'Captivate an audience, or vanquish',
      'Theatrical work performed live',
      'Structured blueprint or strategy',
    ],
  },
  {
    id: 'canopy-sky',
    number: 5,
    theme: 'Canopy to Sky',
    difficulty: 'Standard',
    words: ['TREE', 'FREE', 'FLEE', 'GLEE', 'GLUE', 'BLUE'],
    clues: [
      'Unconstrained, or at zero cost',
      'Run swiftly away from danger',
      'Bright delight or choral joy',
      'Sticky adhesive for paper or wood',
    ],
  },
  {
    id: 'alchemy',
    number: 6,
    theme: 'Alchemist’s Bench',
    difficulty: 'Standard',
    words: ['LEAD', 'HEAD', 'HELD', 'HOLD', 'BOLD', 'GOLD'],
    clues: [
      'Foremost part or group leader',
      'Gripped firmly in the past tense',
      'Grasp, or a ship’s cargo bay',
      'Daring and confident in print',
    ],
  },
  {
    id: 'shoreline',
    number: 7,
    theme: 'Returning Home',
    difficulty: 'Standard',
    words: ['TIDE', 'RIDE', 'RIPE', 'ROPE', 'HOPE', 'HOME'],
    clues: [
      'Journey on horseback or bicycle',
      'Fully matured and ready to pick',
      'Braided hemp line for tying',
      'Expectation of good to come',
    ],
  },
  {
    id: 'hearth-and-field',
    number: 8,
    theme: 'Hearth & Field',
    difficulty: 'Standard',
    words: ['FIRE', 'HIRE', 'HARE', 'HART', 'PART', 'PAST'],
    clues: [
      'Engage someone for paid work',
      'Swift long-eared wild mammal',
      'Adult male red deer',
      'Portion, or a theatrical role',
    ],
  },
  {
    id: 'printing-press',
    number: 9,
    theme: 'Library Dispatch',
    difficulty: 'Standard',
    words: ['BOOK', 'BOOT', 'BOAT', 'COAT', 'COST', 'POST'],
    clues: [
      'Footwear, or start a computer',
      'Small open vessel on water',
      'Outer garment or layer of paint',
      'Price paid for an item',
    ],
  },
  {
    id: 'kitchen-craft',
    number: 10,
    theme: 'Sunday Kitchen',
    difficulty: 'Standard',
    words: ['CAKE', 'MAKE', 'MALE', 'MALT', 'MELT', 'MEAT'],
    clues: [
      'Assemble or craft from parts',
      'Opposite of female',
      'Sprouted grain used in brewing',
      'Liquefy under gentle heat',
    ],
  },
  {
    id: 'twilight-study',
    number: 11,
    theme: 'Twilight Study',
    difficulty: 'Challenging',
    words: ['DUSK', 'DESK', 'DISK', 'RISK', 'RISE', 'WISE'],
    clues: [
      'Writing table with drawers',
      'Flat circular storage medium',
      'Exposure to possible loss',
      'Ascend, or climb upward',
    ],
  },
  {
    id: 'orchard-row',
    number: 12,
    theme: 'Orchard Row',
    difficulty: 'Standard',
    words: ['SEED', 'HEED', 'HEAD', 'HEAR', 'PEAR', 'PEAS'],
    clues: [
      'Pay careful attention to advice',
      'Top part, or foam on ale',
      'Perceive sound through the ear',
      'Bell-shaped sweet orchard fruit',
    ],
  },
  {
    id: 'highland-ridge',
    number: 13,
    theme: 'Highland Ridge',
    difficulty: 'Standard',
    words: ['HILL', 'HALL', 'TALL', 'TALE', 'VALE', 'VANE'],
    clues: [
      'Long entrance corridor or manor',
      'Having notable vertical height',
      'Spoken or written story',
      'Poetic word for a valley',
    ],
  },
  {
    id: 'joinery',
    number: 14,
    theme: 'Carpenter’s Bench',
    difficulty: 'Challenging',
    words: ['NAIL', 'TAIL', 'TALL', 'TOLL', 'TOOL', 'FOOL'],
    clues: [
      'Trailing appendage, or follow closely',
      'Lofty in stature',
      'Bridge fee, or ring a bell slowly',
      'Handheld instrument for craft',
    ],
  },
  {
    id: 'winter-thaw',
    number: 15,
    theme: 'Winter Thaw',
    difficulty: 'Standard',
    words: ['SNOW', 'SLOW', 'FLOW', 'FLAW', 'CLAW', 'CLAY'],
    clues: [
      'Unrushed pace',
      'Move steadily like a river',
      'Tiny imperfection in a gem',
      'Curved talon or crustacean pincer',
    ],
  },
  {
    id: 'horology',
    number: 16,
    theme: 'Clockmaker’s Arc',
    difficulty: 'Standard',
    words: ['TIME', 'DIME', 'DOME', 'DOVE', 'LOVE', 'LIVE'],
    clues: [
      'Ten-cent silver coin',
      'Hemispherical vaulted roof',
      'White bird symbolizing peace',
      'Deep affection or zero in tennis',
    ],
  },
  {
    id: 'monsoon',
    number: 17,
    theme: 'Passing Squall',
    difficulty: 'Standard',
    words: ['RAIN', 'PAIN', 'PAIR', 'HAIR', 'HAIL', 'SAIL'],
    clues: [
      'Sharp physical ache',
      'Matched set of two',
      'Fine strands growing on the head',
      'Frozen pellets falling from clouds',
    ],
  },
  {
    id: 'compass-rose',
    number: 18,
    theme: 'Compass Rose',
    difficulty: 'Standard',
    words: ['EAST', 'FAST', 'PAST', 'PEST', 'WEST', 'REST'],
    clues: [
      'Swift, or abstain from eating',
      'Time gone by, or beyond',
      'Nuisance insect in a garden',
      'Direction of the setting sun',
    ],
  },
  {
    id: 'quiet-atelier',
    number: 19,
    theme: 'Quiet Atelier',
    difficulty: 'Standard',
    words: ['MIND', 'WIND', 'WINE', 'LINE', 'LIME', 'TIME'],
    clues: [
      'Moving air, or coil a watch',
      'Fermented grape beverage',
      'Straight mark, or verse of poetry',
      'Tart green citrus fruit',
    ],
  },
  {
    id: 'autumn-fair',
    number: 20,
    theme: 'Autumn Fair',
    difficulty: 'Standard',
    words: ['CORN', 'HORN', 'BORN', 'BARN', 'BARK', 'PARK'],
    clues: [
      'Brass wind instrument or antler',
      'Brought into the world',
      'Red timber farm building',
      'Outer tree rind, or canine sound',
    ],
  },
  {
    id: 'engine-yard',
    number: 21,
    theme: 'Engine Yard',
    difficulty: 'Challenging',
    words: ['TRAM', 'TEAM', 'TEAR', 'GEAR', 'BEAR', 'BEAN'],
    clues: [
      'Group working toward one goal',
      'Single drop of sorrow, or rip',
      'Toothed wheel inside a clock',
      'Endure, or a forest mammal',
    ],
  },
  {
    id: 'citadel',
    number: 22,
    theme: 'Citadel Keep',
    difficulty: 'Standard',
    words: ['KING', 'RING', 'SING', 'SONG', 'LONG', 'LONE'],
    clues: [
      'Circular band or chime',
      'Perform music with the voice',
      'Short lyrical musical piece',
      'Extended in length or duration',
    ],
  },
  {
    id: 'foundry',
    number: 23,
    theme: 'Iron & Hearth',
    difficulty: 'Standard',
    words: ['CARD', 'WARD', 'WARM', 'WORM', 'WORK', 'FORK'],
    clues: [
      'Hospital wing, or fend off',
      'Pleasantly heated',
      'Spiral screw thread, or earth creature',
      'Labor, or a piece of art',
    ],
  },
  {
    id: 'dawn-chorus',
    number: 24,
    theme: 'Dawn Chorus',
    difficulty: 'Standard',
    words: ['BIRD', 'BARD', 'CARD', 'CART', 'PART', 'PORT'],
    clues: [
      'Medieval traveling poet',
      'Heavy cardstock rectangle',
      'Two-wheeled wooden wagon',
      'Separate, or a piece of a whole',
    ],
  },
  {
    id: 'twilight-ember',
    number: 25,
    theme: 'Lantern Glow',
    difficulty: 'Challenging',
    words: ['GLOW', 'BLOW', 'SLOW', 'SLOT', 'SOOT', 'SOFT'],
    clues: [
      'Gust of wind, or strike',
      'Deliberately unhurried',
      'Narrow coin opening or time window',
      'Dark carbon dust from smoke',
    ],
  },
  {
    id: 'loom-and-anvil',
    number: 26,
    theme: 'Loom & Anvil',
    difficulty: 'Challenging',
    words: ['SILK', 'MILK', 'MILD', 'WILD', 'WELD', 'HELD'],
    clues: [
      'Creamy dairy staple',
      'Gentle in flavor or weather',
      'Untamed or uncultivated',
      'Fuse two metal plates with heat',
    ],
  },
  {
    id: 'vespers',
    number: 27,
    theme: 'Belfry Chime',
    difficulty: 'Standard',
    words: ['BELL', 'BELT', 'MELT', 'MEET', 'FEET', 'FEEL'],
    clues: [
      'Leather waist strap or drive loop',
      'Soften into liquid',
      'Gather together in one place',
      'Twelve-inch units, or paired steps',
    ],
  },
  {
    id: 'crossroads',
    number: 28,
    theme: 'Country Lane',
    difficulty: 'Standard',
    words: ['ROAD', 'TOAD', 'TOLD', 'FOLD', 'FOND', 'POND'],
    clues: [
      'Warty amphibian near water',
      'Narrated or informed earlier',
      'Crease neatly in half',
      'Affectionate or warmly attached',
    ],
  },
  {
    id: 'mariner',
    number: 29,
    theme: 'Mariner’s Ledger',
    difficulty: 'Challenging',
    words: ['SAIL', 'TAIL', 'TOIL', 'COIL', 'COIN', 'JOIN'],
    clues: [
      'Back end of a comet or kite',
      'Steady strenuous labor',
      'Spiral loop of rope or wire',
      'Stamped metallic currency',
    ],
  },
  {
    id: 'night-watch',
    number: 30,
    theme: 'Night Watch',
    difficulty: 'Standard',
    words: ['LAMP', 'LUMP', 'BUMP', 'DUMP', 'DAMP', 'CAMP'],
    clues: [
      'Small irregular mass of clay or sugar',
      'Gentle collision or raised ridge',
      'Unload in a heap',
      'Slightly moist with evening dew',
    ],
  },
];

// Guarantee all puzzle words are recognized in VALID_WORDS
for (const puzzle of PUZZLES) {
  for (const w of puzzle.words) {
    VALID_WORDS.add(w);
  }
}

export function hammingDistance(a: string, b: string): number {
  let diff = 0;
  for (let i = 0; i < 4; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff;
}

export function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDailyPuzzleForDate(dateStr: string): {
  puzzle: PuzzleDefinition;
  dailyNumber: number;
} {
  // Deterministic epoch starting 2026-01-01
  const [y, m, d] = dateStr.split('-').map(Number);
  const targetUtc = Date.UTC(y, m - 1, d);
  const epochUtc = Date.UTC(2026, 0, 1);
  const daysSinceEpoch = Math.floor((targetUtc - epochUtc) / 86_400_000);
  const index = ((daysSinceEpoch % PUZZLES.length) + PUZZLES.length) % PUZZLES.length;
  const dailyNumber = Math.max(1, daysSinceEpoch + 1);
  return {
    puzzle: PUZZLES[index],
    dailyNumber,
  };
}

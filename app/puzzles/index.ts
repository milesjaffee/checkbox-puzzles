import type { PuzzleConfig } from './types';

/** Every puzzle, in order. Puzzle N is puzzles[N - 1] and lives at /game/puzzleN. */
export const puzzles: PuzzleConfig[] = [
  // 1. Tutorial
  { boxes: 5, rules: ['checkall'] },

  // 2. Tutorial (Long)
  { boxes: 9, rules: ['checkall'] },

  // 3. The Limit
  { boxes: 6, maxClicks: 10, resets: {}, rules: ['limit', 'limit-reset'] },

  // 4. Mini Golf
  { boxes: 5, maxClicks: 5, resets: {}, rules: ['limit', 'limit-reset'] },

  // 5. Dancing
  {
    boxes: 6, maxClicks: 9, resets: {},
    shuffle: { every: 4, target: 'positions' },
    rules: ['limit', 'shuffle', 'limit-reset'],
  },

  // 6. Just Say No
  {
    boxes: 7, maxClicks: 8, resets: {},
    initial: true, target: false, cascadeTo: true,
    rules: ['uncheck', 'limit', 'limit-reset'],
  },

  // 7. Kurtág Would Be Proud
  {
    boxes: 12, cascadeTo: true,
    target: [true, false, true, true, false, false, false, true, false, false, true, false],
    labels: ['A', 'A♯/B♭', 'B', 'C', 'C♯/D♭', 'D', 'D♯/E♭', 'E', 'F', 'F♯/G♭', 'G', 'G♯/A♭'],
    video: 'https://youtube.com/embed/7nnpTOKWk-w',
    rules: [
      { type: 'chord', image: '/chord_gabce.png' },
      { type: 'chord-notes', notes: ['G, A, B, C', 'E'] },
    ],
  },

  // 8. Tennessee Waltz
  {
    boxes: 8, maxClicks: 18, resets: {},
    shuffle: { every: 3, target: 'values' },
    rules: ['limit', 'shuffle-checked', 'limit-reset'],
  },

  // 9. Decrease
  {
    boxes: 7, maxClicks: 13, resets: { shrinkMaxBy: 1 },
    rules: ['limit', 'limit-reset', 'decrease'],
  },

  // 10. Amnesia!
  { boxes: 11, cascade: 'all-after', rules: ['checkall', 'all-previous'] },

  // 11. 777
  {
    boxes: 7, maxClicks: 7, resets: { limit: 7 },
    rules: ['limit', 'limit-reset', 'num-resets'],
  },

  // 12. Going In Blind
  { boxes: 6, maxClicks: 9, delay: 1, resets: {}, rules: ['limit', 'limit-reset', 'delay'] },

  // 13. Three Strikes
  {
    boxes: 6, maxClicks: 13, resets: { limit: 3 },
    rules: ['limit', 'limit-reset', 'num-resets'],
  },

  // 14. Oh No
  {
    boxes: 8, initial: true, target: false,
    cascade: 'all-after', cascadeTo: true,
    shuffle: { every: 5, target: 'positions' },
    rules: ['uncheck', 'all-previous', 'shuffle'],
  },

  // 15. Who What Where When
  {
    boxes: 7, maxClicks: 10, resets: {}, hidden: ['clicks'],
    rules: ['checkall', 'hidden', 'limit-reset'],
  },

  // 16. E = mc²
  {
    boxes: 12, maxClicks: 16, delay: 3, resets: {}, hidden: ['clicks'],
    shuffle: { every: 5, target: 'positions' },
    rules: ['limit', 'limit-reset', 'shuffle', 'hidden', 'delay'],
  },
];

export function getPuzzle(num: number): PuzzleConfig | undefined {
  return Number.isInteger(num) && num >= 1 ? puzzles[num - 1] : undefined;
}

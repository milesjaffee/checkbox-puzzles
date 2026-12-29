export type RuleKey =
  | 'checkall'
  | 'uncheck'
  | 'all-previous'
  | 'limit'
  | 'limit-reset'
  | 'shuffle'
  | 'shuffle-checked'
  | 'decrease'
  | 'num-resets'
  | 'delay'
  | 'hidden';

/** A rule line. Rules that need content the engine doesn't know about carry it themselves. */
export type RuleSpec =
  | RuleKey
  | { type: 'chord'; image: string }
  | { type: 'chord-notes'; notes: [string, string] };

export type HiddenInfo = 'clicks';

export type TransitionContext = {
  /** 1-based box numbers in the secret order. */
  clickOrder: number[];
  config: PuzzleConfig;
};

export type PuzzleConfig = {
  /** Number of checkboxes. */
  boxes: number;
  /** Starting state. Default: all unchecked. */
  initial?: boolean | boolean[];
  /** Solved state. Default: all checked. */
  target?: boolean | boolean[];
  /** Which boxes after the clicked one (in the secret order) get forced. Default 'next'. */
  cascade?: 'next' | 'all-after';
  /** Value forced onto cascaded boxes. Default false. */
  cascadeTo?: boolean;
  /** Clicks allowed before the boxes lock. Undefined = unlimited. */
  maxClicks?: number;
  /** Shuffle every N clicks: box positions on screen, or the checked values themselves. */
  shuffle?: { every: number; target: 'positions' | 'values'; keepLabels?: boolean };
  /** A click takes effect this many clicks later. */
  delay?: number;
  /** Present => a reset button is shown. */
  resets?: { limit?: number; shrinkMaxBy?: number };
  /** Info withheld from the player. */
  hidden?: HiddenInfo[];
  /** Custom box labels, by box index. */
  labels?: string[];
  /** Video shown on completion. */
  video?: string;
  rules: RuleSpec[];
  /** Escape hatch: replaces the default toggle + cascade logic. */
  transition?: (checked: boolean[], index: number, ctx: TransitionContext) => boolean[];
};

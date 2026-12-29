import { useCallback, useReducer } from 'react';
import type { PuzzleConfig } from './types';

export type PuzzleState = {
  checked: boolean[];
  /** Clicks since the last reset. */
  clicks: number;
  /** Display order: order[position] = box index. */
  order: number[];
  /** Clicks waiting to take effect (delay puzzles). */
  queue: number[];
  maxClicks: number;
  /** Resets remaining; undefined = unlimited. */
  resetsLeft: number | undefined;
  done: boolean;
  /** Secret order, 1-based box numbers. */
  clickOrder: number[];
};

type Action =
  | { type: 'click'; index: number; perm: number[] }
  | { type: 'reset' };

const fill = (v: boolean | boolean[] | undefined, n: number, fallback: boolean): boolean[] =>
  Array.isArray(v) ? [...v] : Array(n).fill(v ?? fallback);

const identity = (n: number) => [...Array(n).keys()];

/** Uniformly random permutation of 0..n-1. */
export function randomPermutation(n: number): number[] {
  const p = identity(n);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [p[i], p[j]] = [p[j], p[i]];
  }
  return p;
}

export function initState(config: PuzzleConfig): PuzzleState {
  return {
    checked: fill(config.initial, config.boxes, false),
    clicks: 0,
    order: identity(config.boxes),
    queue: [],
    maxClicks: config.maxClicks ?? Infinity,
    resetsLeft: config.resets?.limit,
    done: false,
    clickOrder: randomPermutation(config.boxes).map(i => i + 1),
  };
}

/** Toggle a box, then force the box(es) after it in the secret order. */
function applyToggle(checked: boolean[], index: number, config: PuzzleConfig, clickOrder: number[]): boolean[] {
  if (config.transition) return config.transition(checked, index, { clickOrder, config });

  const next = [...checked];
  next[index] = !next[index];

  const pos = clickOrder.indexOf(index + 1);
  const forced = config.cascadeTo ?? false;
  if (pos >= 0) {
    const end = config.cascade === 'all-after' ? clickOrder.length : Math.min(pos + 2, clickOrder.length);
    for (let k = pos + 1; k < end; k++) next[clickOrder[k] - 1] = forced;
  }
  return next;
}

function isSolved(checked: boolean[], config: PuzzleConfig): boolean {
  const target = fill(config.target, config.boxes, true);
  return checked.every((v, i) => v === target[i]);
}

export function makeReducer(config: PuzzleConfig) {
  return function reducer(state: PuzzleState, action: Action): PuzzleState {
    switch (action.type) {
      case 'click': {
        if (state.clicks >= state.maxClicks) return state;

        let { checked, order, queue } = state;

        // Shuffle on every Nth click, before the click itself applies.
        const sh = config.shuffle;
        if (sh && state.clicks > 0 && (state.clicks + 1) % sh.every === 0) {
          if (sh.target === 'positions') order = action.perm.map(k => order[k]);
          else checked = action.perm.map(k => checked[k]);
        }

        // Delay: the click joins the queue; the oldest one applies once the queue is long enough.
        let toApply: number | undefined = action.index;
        if (config.delay) {
          queue = [...queue, action.index];
          toApply = queue.length > config.delay ? queue[0] : undefined;
          if (toApply !== undefined) queue = queue.slice(1);
        }

        if (toApply !== undefined) checked = applyToggle(checked, toApply, config, state.clickOrder);

        return {
          ...state,
          checked,
          order,
          queue,
          clicks: state.clicks + 1,
          done: state.done || isSolved(checked, config),
        };
      }

      case 'reset': {
        if (state.resetsLeft !== undefined && state.resetsLeft < 1) return state;
        return {
          ...state,
          checked: fill(config.initial, config.boxes, false),
          clicks: 0,
          order: identity(config.boxes),
          queue: [],
          maxClicks: state.maxClicks - (config.resets?.shrinkMaxBy ?? 0),
          resetsLeft: state.resetsLeft === undefined ? undefined : state.resetsLeft - 1,
        };
      }
    }
  };
}

export function usePuzzle(config: PuzzleConfig) {
  const [state, dispatch] = useReducer(makeReducer(config), config, initState);

  // Randomness is generated here, in the event handler, so the reducer stays pure.
  const click = useCallback(
    (index: number) => dispatch({ type: 'click', index, perm: randomPermutation(config.boxes) }),
    [config.boxes],
  );
  const reset = useCallback(() => dispatch({ type: 'reset' }), []);

  return {
    state,
    click,
    reset: config.resets ? reset : undefined,
    locked: state.clicks >= state.maxClicks,
    canReset: state.resetsLeft === undefined || state.resetsLeft >= 1,
  };
}

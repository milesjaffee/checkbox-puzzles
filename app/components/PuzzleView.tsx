'use client';
import React from 'react';
import { useI18n } from '@/locales/client';
import CongratulationsMessage from '@/app/components/CongratulationsMessage';
import { puzzleKeys } from '@/app/components/puzzlekeys';
import { getPuzzle } from '@/app/puzzles';
import { usePuzzle } from '@/app/puzzles/usePuzzle';
import { renderRule } from '@/app/puzzles/rules';
import type { PuzzleConfig } from '@/app/puzzles/types';

export default function PuzzleView({ num }: { num: number }) {
  const config = getPuzzle(num);
  if (!config) return null;
  // key: a fresh engine per puzzle when navigating between puzzles client-side.
  return <Puzzle key={num} num={num} config={config} />;
}

function Puzzle({ num, config }: { num: number; config: PuzzleConfig }) {
  const t = useI18n();
  const { state, click, reset, locked, canReset } = usePuzzle(config);
  const showClicks = !config.hidden?.includes('clicks');

  const label = (boxIndex: number, position: number) =>
    config.labels?.[boxIndex] ??
    t('puzzles.box', { num: ((config.shuffle?.keepLabels ? position : boxIndex) + 1).toString() });

  return (
    <section>
      <h1 className="font-semibold text-2xl mb-8 tracking-tighter">
        {t('puzzles.number', { num: num.toString() })}: &apos;{t(puzzleKeys[num - 1])}&apos;
      </h1>

      <h2 className="font-semibold text-xl mb-8 tracking-tighter font-italic">{t('puzzles.rules.rules')}</h2>
      <ol>
        {config.rules.map((rule, i) => (
          <li key={i}>{renderRule(rule, { config, state, t })}</li>
        ))}
      </ol>

      <div className="flex gap-4 items-left flex-col sm:flex-col">
        <h2 className="font-semibold text-xl mt-8 tracking-tighter font-italic">{t('puzzles.puzzle')}</h2>

        {state.order.map((boxIndex, position) => (
          <label key={boxIndex}>
            <input
              type="checkbox"
              checked={state.checked[boxIndex]}
              onChange={() => click(boxIndex)}
              disabled={locked}
            />
            {label(boxIndex, position)}
          </label>
        ))}

        {reset && (
          <div>
            {showClicks && <p>{t('puzzles.clicks.clicks', { num: state.clicks })}</p>}
            <button
              disabled={!canReset}
              className="rounded-full border border-solid border-transparent transition-colors flex items-center justify-center bg-foreground text-background gap-2 hover:bg-[#38383877] font-medium text-sm sm:text-base h-10 sm:h-12 px-4 sm:px-5 sm:w-auto"
              onClick={reset}
            >
              {t('puzzles.clicks.reset')}
            </button>
          </div>
        )}
      </div>

      {state.done && <CongratulationsMessage puzzleNum={num} video={config.video} />}
    </section>
  );
}

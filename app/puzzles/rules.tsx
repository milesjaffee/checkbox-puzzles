import React, { ReactNode } from 'react';
import type { useI18n } from '@/locales/client';
import type { PuzzleConfig, RuleKey, RuleSpec } from './types';
import type { PuzzleState } from './usePuzzle';

type T = ReturnType<typeof useI18n>;
type Ctx = { config: PuzzleConfig; state: PuzzleState; t: T };

/** Highlighted inline value inside a rule sentence. */
export function Param({ children }: { children: ReactNode }) {
  return (
    <code className="bg-black/[.05] px-1 py-0.5 rounded font-[family-name:var(--font-geist-mono)] font-semibold">
      {children}
    </code>
  );
}

const renderers: Record<RuleKey, (ctx: Ctx) => ReactNode> = {
  'checkall': ({ t }) => t('puzzles.rules.checkall'),
  'uncheck': ({ t }) => t('puzzles.rules.uncheck'),
  'all-previous': ({ t }) => t('puzzles.rules.all-previous'),
  'limit-reset': ({ t }) => t('puzzles.rules.limit-reset'),
  'limit': ({ t, state }) => t('puzzles.rules.limit', { limit: <Param>{state.maxClicks}</Param> }),
  'shuffle': ({ t, config }) => t('puzzles.rules.shuffle', { num: <Param>{config.shuffle?.every}</Param> }),
  'shuffle-checked': ({ t, config }) =>
    t('puzzles.rules.shuffle-checked', { num: <Param>{config.shuffle?.every}</Param> }),
  'decrease': ({ t, config }) =>
    t('puzzles.rules.decrease', { amount: <Param>{config.resets?.shrinkMaxBy ?? 0}</Param> }),
  'num-resets': ({ t, state }) => t('puzzles.rules.num-resets', { num: <Param>{state.resetsLeft}</Param> }),
  'delay': ({ t, config }) => t('puzzles.rules.delay', { num: <Param>{config.delay}</Param> }),
  'hidden': ({ t, config }) => (
    <>
      {config.hidden?.map(info =>
        info === 'clicks' ? (
          <React.Fragment key={info}>
            {t('puzzles.rules.hidden.hidden', { info: <Param>{t('puzzles.rules.hidden.clicks')}</Param> })}
          </React.Fragment>
        ) : null,
      )}
    </>
  ),
};

export function renderRule(rule: RuleSpec, ctx: Ctx): ReactNode {
  if (typeof rule === 'string') return renderers[rule](ctx);

  const { t } = ctx;
  switch (rule.type) {
    case 'chord':
      return (
        <div>
          <p>{t('puzzles.rules.chord')}</p>
          <img src={rule.image} width={400} height={200} alt="" />
        </div>
      );
    case 'chord-notes':
      return t('puzzles.rules.chord-notes', {
        notes1: <Param>{rule.notes[0]}</Param>,
        notes2: <Param>{rule.notes[1]}</Param>,
      });
  }
}

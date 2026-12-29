import { notFound } from 'next/navigation';
import { localeKeys } from '@/locales';
import { puzzles, getPuzzle } from '@/app/puzzles';
import PuzzleView from '@/app/components/PuzzleView';

type Params = { locale: string; puzzle: string };

export function generateStaticParams(): Params[] {
  return localeKeys.flatMap(locale =>
    puzzles.map((_, i) => ({ locale, puzzle: `puzzle${i + 1}` })),
  );
}

export default async function Page({ params }: { params: Promise<Params> }) {
  const { puzzle } = await params;
  const match = /^puzzle(\d+)$/.exec(puzzle);
  const num = match ? Number(match[1]) : NaN;
  if (!getPuzzle(num)) notFound();

  return <PuzzleView num={num} />;
}

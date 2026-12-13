import type { ExerciseId } from '@/features/exercises/types';

export interface Benchmark {
  /** Typical healthy-adult score range, roughly; not a clinical norm. */
  typical: readonly [number, number];
  /** True when a lower score is better (e.g. time). */
  lowerIsBetter: boolean;
  unit: string;
}

export const BENCHMARKS: Record<ExerciseId, Benchmark> = {
  schulte: { typical: [20, 45], lowerIsBetter: true, unit: 's' },
  stroop: { typical: [85, 98], lowerIsBetter: false, unit: '%' },
  nback: { typical: [70, 90], lowerIsBetter: false, unit: '%' },
  reaction: { typical: [200, 300], lowerIsBetter: true, unit: 'ms' },
  dual: { typical: [75, 95], lowerIsBetter: false, unit: '%' },
};

export type BenchmarkLevel = 'better' | 'typical' | 'worse';

export function compareToBenchmark(exercise: ExerciseId, score: number): BenchmarkLevel {
  const { typical, lowerIsBetter } = BENCHMARKS[exercise];
  const [low, high] = typical;
  if (lowerIsBetter) {
    if (score < low) return 'better';
    if (score > high) return 'worse';
    return 'typical';
  }
  if (score > high) return 'better';
  if (score < low) return 'worse';
  return 'typical';
}

export const LEVEL_LABEL: Record<BenchmarkLevel, string> = {
  better: '高于参考',
  typical: '接近参考',
  worse: '低于参考',
};

import { BENCHMARKS, LEVEL_LABEL, compareToBenchmark } from '@/features/exercises/benchmark';
import type { ExerciseId } from '@/features/exercises/types';

interface BenchmarkNoteProps {
  exercise: ExerciseId;
  score: number;
}

export function BenchmarkNote({ exercise, score }: BenchmarkNoteProps) {
  const { typical, unit } = BENCHMARKS[exercise];
  const level = compareToBenchmark(exercise, score);
  return (
    <p className="mt-4 text-sm text-muted">
      参考范围约 {typical[0]}–{typical[1]} {unit}，你的结果：{LEVEL_LABEL[level]}
      <span className="block text-xs">（参考值仅为粗略估计，不作医学诊断。）</span>
    </p>
  );
}

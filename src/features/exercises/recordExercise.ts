import { saveExerciseResult } from '@/services/database/exerciseResults';
import type { ExerciseId } from '@/features/exercises/types';

/** Saves a finished exercise result; failures are logged, never block the UI. */
export function recordExercise(exercise: ExerciseId, score: number, detail: string): void {
  saveExerciseResult({
    id: crypto.randomUUID(),
    exercise,
    score,
    detail,
    completedAt: new Date().toISOString(),
  }).catch((err: unknown) => {
    console.error('保存练习结果失败', err);
  });
}

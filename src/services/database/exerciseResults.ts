import type { ExerciseId, ExerciseResult } from '@/features/exercises/types';
import { db } from './db';

export async function saveExerciseResult(result: ExerciseResult): Promise<void> {
  await db.exerciseResults.put(result);
}

/** Latest-first results for one exercise. */
export async function listExerciseResults(exercise: ExerciseId): Promise<ExerciseResult[]> {
  const rows = await db.exerciseResults.where('exercise').equals(exercise).sortBy('completedAt');
  return rows.reverse();
}

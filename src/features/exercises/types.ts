export type ExerciseId = 'schulte' | 'stroop' | 'nback' | 'reaction' | 'dual';

export interface ExerciseResult {
  id: string;
  exercise: ExerciseId;
  /** Primary score; higher is better unless the benchmark says otherwise. */
  score: number;
  /** Human-readable summary, e.g. "18/20 正确". */
  detail: string;
  completedAt: string;
}

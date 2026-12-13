import Dexie, { type Table } from 'dexie';
import type { TrainingRecord } from '@/features/schulte/types';
import type { ExerciseResult } from '@/features/exercises/types';

export class FocusLabDB extends Dexie {
  trainingRecords!: Table<TrainingRecord, string>;
  exerciseResults!: Table<ExerciseResult, string>;

  constructor() {
    super('focuslab-db');
    // Never edit a published version; add a new version(n) for schema changes.
    this.version(1).stores({
      trainingRecords: 'id, completedAt, gridSize, [gridSize+completedAt]',
    });
    this.version(2).stores({
      trainingRecords: 'id, completedAt, gridSize, [gridSize+completedAt]',
      exerciseResults: 'id, exercise, completedAt',
    });
  }
}

export const db = new FocusLabDB();

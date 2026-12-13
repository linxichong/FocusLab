export type GridSize = 3 | 4 | 5 | 6 | 7 | 8 | 9;

export const GRID_SIZES: readonly GridSize[] = [3, 4, 5, 6, 7, 8, 9];

export type TrainingStatus = 'ready' | 'running' | 'paused' | 'completed';

export interface EngineState {
  gridSize: GridSize;
  /** Flat row-major list of numbers 1..N². */
  cells: number[];
  /** Next number the user must click (1..N²). */
  target: number;
  errorCount: number;
  status: TrainingStatus;
}

export type EngineAction = { type: 'click'; value: number } | { type: 'reset'; random?: () => number };

export interface TrainingRecord {
  id: string;
  gridSize: GridSize;
  durationMs: number;
  errorCount: number;
  /** ISO 8601 */
  completedAt: string;
  clickIntervalsMs?: number[];
}

import type { GridSize, TrainingRecord } from '@/features/schulte/types';

export function filterByGridSize(records: readonly TrainingRecord[], gridSize: GridSize): TrainingRecord[] {
  return records.filter((r) => r.gridSize === gridSize);
}

/** Lowest durationMs for the given grid size, or null if none. */
export function getPersonalBest(records: readonly TrainingRecord[], gridSize: GridSize): number | null {
  let best: number | null = null;
  for (const r of filterByGridSize(records, gridSize)) {
    if (best === null || r.durationMs < best) best = r.durationMs;
  }
  return best;
}

/** Mean durationMs for the given grid size, or null if none. */
export function getAverageDuration(records: readonly TrainingRecord[], gridSize: GridSize): number | null {
  const sized = filterByGridSize(records, gridSize);
  if (sized.length === 0) return null;
  const sum = sized.reduce((acc, r) => acc + r.durationMs, 0);
  return sum / sized.length;
}

/** Accuracy = N² / (N² + errorCount), as a percentage. */
export function getAccuracy(gridSize: GridSize, errorCount: number): number {
  const correct = gridSize * gridSize;
  return (correct / (correct + errorCount)) * 100;
}

/** Local-timezone date key (YYYY-MM-DD) for an ISO timestamp. */
export function toLocalDateKey(iso: string): string {
  const d = new Date(iso);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export interface TrendPoint {
  date: string;
  averageDurationMs: number;
}

/** Per-local-day average duration for one grid size, sorted ascending by date. */
export function getDailyTrend(records: readonly TrainingRecord[], gridSize: GridSize): TrendPoint[] {
  const buckets = new Map<string, { sum: number; count: number }>();
  for (const r of filterByGridSize(records, gridSize)) {
    const key = toLocalDateKey(r.completedAt);
    const b = buckets.get(key) ?? { sum: 0, count: 0 };
    b.sum += r.durationMs;
    b.count += 1;
    buckets.set(key, b);
  }
  return [...buckets.entries()]
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
    .map(([date, b]) => ({ date, averageDurationMs: b.sum / b.count }));
}

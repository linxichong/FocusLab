import { describe, expect, it } from 'vitest';
import {
  getAccuracy,
  getAverageDuration,
  getDailyTrend,
  getPersonalBest,
  toLocalDateKey,
} from '@/lib/stats/stats';
import type { TrainingRecord } from '@/features/schulte/types';

const rec = (over: Partial<TrainingRecord>): TrainingRecord => ({
  id: crypto.randomUUID(),
  gridSize: 5,
  durationMs: 10000,
  errorCount: 0,
  completedAt: new Date(2026, 0, 10, 12).toISOString(),
  ...over,
});

describe('getPersonalBest', () => {
  it('returns null when empty', () => {
    expect(getPersonalBest([], 5)).toBeNull();
  });

  it('isolates by grid size', () => {
    const records = [
      rec({ gridSize: 3, durationMs: 2000 }),
      rec({ gridSize: 5, durationMs: 9000 }),
      rec({ gridSize: 5, durationMs: 7000 }),
    ];
    expect(getPersonalBest(records, 5)).toBe(7000);
    expect(getPersonalBest(records, 3)).toBe(2000);
    expect(getPersonalBest(records, 9)).toBeNull();
  });
});

describe('getAverageDuration', () => {
  it('returns null when empty', () => {
    expect(getAverageDuration([], 5)).toBeNull();
  });

  it('averages only the requested grid size', () => {
    const records = [
      rec({ gridSize: 5, durationMs: 8000 }),
      rec({ gridSize: 5, durationMs: 10000 }),
      rec({ gridSize: 4, durationMs: 1000 }),
    ];
    expect(getAverageDuration(records, 5)).toBe(9000);
  });
});

describe('getAccuracy', () => {
  it('computes N² / (N² + errors)', () => {
    expect(getAccuracy(5, 0)).toBe(100);
    expect(getAccuracy(5, 25)).toBe(50);
  });
});

describe('getDailyTrend', () => {
  it('returns empty for no records', () => {
    expect(getDailyTrend([], 5)).toEqual([]);
  });

  it('groups by local date and averages each day, sorted ascending', () => {
    const records = [
      rec({ completedAt: new Date(2026, 0, 12, 9).toISOString(), durationMs: 6000 }),
      rec({ completedAt: new Date(2026, 0, 10, 9).toISOString(), durationMs: 8000 }),
      rec({ completedAt: new Date(2026, 0, 10, 21).toISOString(), durationMs: 10000 }),
      rec({ gridSize: 3, completedAt: new Date(2026, 0, 10, 9).toISOString(), durationMs: 1 }),
    ];
    expect(getDailyTrend(records, 5)).toEqual([
      { date: '2026-01-10', averageDurationMs: 9000 },
      { date: '2026-01-12', averageDurationMs: 6000 },
    ]);
  });

  it('uses local date for a record near UTC midnight', () => {
    const local = new Date(2026, 0, 10, 0, 30);
    expect(toLocalDateKey(local.toISOString())).toBe('2026-01-10');
  });
});

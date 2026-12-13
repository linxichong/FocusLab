import { describe, expect, it } from 'vitest';
import { createSequence, isTarget, scoreResponses } from '@/features/nback/engine';

describe('n-back engine', () => {
  it('detects targets only after the first n items', () => {
    const seq = ['A', 'B', 'A', 'B'] as const;
    expect(isTarget([...seq], 0, 2)).toBe(false);
    expect(isTarget([...seq], 2, 2)).toBe(true);
    expect(isTarget([...seq], 3, 2)).toBe(true);
    expect(isTarget([...seq], 2, 1)).toBe(false);
  });

  it('creates sequences of the requested length', () => {
    expect(createSequence(12, 2, () => 0.5)).toHaveLength(12);
  });

  it('scores hits, misses, false alarms and correct rejections', () => {
    const seq = ['A', 'B', 'A', 'C'] as const;
    const score = scoreResponses([...seq], [false, false, true, false], 2);
    expect(score).toEqual({ hits: 1, misses: 0, falseAlarms: 0, correctRejections: 3 });
    const missed = scoreResponses([...seq], [false, false, false, true], 2);
    expect(missed).toEqual({ hits: 0, misses: 1, falseAlarms: 1, correctRejections: 2 });
  });
});

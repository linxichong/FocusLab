import { describe, expect, it } from 'vitest';
import { MAX_DELAY_MS, MIN_DELAY_MS, randomDelay, summarize } from '@/features/reaction/engine';

describe('randomDelay', () => {
  it('stays within the configured range', () => {
    expect(randomDelay(() => 0)).toBe(MIN_DELAY_MS);
    expect(randomDelay(() => 0.999999)).toBe(MAX_DELAY_MS);
  });
});

describe('summarize', () => {
  it('returns nulls for empty input', () => {
    expect(summarize([])).toEqual({ count: 0, best: null, average: null });
  });

  it('computes best and rounded average', () => {
    expect(summarize([300, 250, 400])).toEqual({ count: 3, best: 250, average: 317 });
  });
});

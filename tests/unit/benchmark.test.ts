import { describe, expect, it } from 'vitest';
import { compareToBenchmark } from '@/features/exercises/benchmark';

describe('compareToBenchmark', () => {
  it('treats a faster schulte time as better', () => {
    expect(compareToBenchmark('schulte', 15)).toBe('better');
    expect(compareToBenchmark('schulte', 30)).toBe('typical');
    expect(compareToBenchmark('schulte', 60)).toBe('worse');
  });

  it('treats a higher accuracy as better', () => {
    expect(compareToBenchmark('stroop', 99)).toBe('better');
    expect(compareToBenchmark('stroop', 90)).toBe('typical');
    expect(compareToBenchmark('stroop', 60)).toBe('worse');
  });

  it('treats a faster reaction as better', () => {
    expect(compareToBenchmark('reaction', 180)).toBe('better');
    expect(compareToBenchmark('reaction', 250)).toBe('typical');
    expect(compareToBenchmark('reaction', 400)).toBe('worse');
  });
});

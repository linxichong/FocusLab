import { describe, expect, it } from 'vitest';
import { correctAnswer, scoreDual, type DualTrial } from '@/features/dual/engine';

describe('correctAnswer', () => {
  it('judges warmth for color cue', () => {
    expect(correctAnswer({ cue: 'color', color: 'red', letter: 'B' })).toBe(true);
    expect(correctAnswer({ cue: 'color', color: 'blue', letter: 'A' })).toBe(false);
  });

  it('judges vowels for letter cue', () => {
    expect(correctAnswer({ cue: 'letter', color: 'green', letter: 'E' })).toBe(true);
    expect(correctAnswer({ cue: 'letter', color: 'yellow', letter: 'C' })).toBe(false);
  });
});

describe('scoreDual', () => {
  it('counts matching answers', () => {
    const trials: DualTrial[] = [
      { cue: 'color', color: 'red', letter: 'B' },
      { cue: 'letter', color: 'green', letter: 'C' },
    ];
    expect(scoreDual(trials, [true, false])).toEqual({ correct: 2, total: 2 });
    expect(scoreDual(trials, [false, false])).toEqual({ correct: 1, total: 2 });
  });
});

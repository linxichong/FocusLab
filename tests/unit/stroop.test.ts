import { describe, expect, it } from 'vitest';
import { accuracy, createTrial, isCongruent, judgeAnswer } from '@/features/stroop/engine';

describe('stroop engine', () => {
  it('detects congruent trials', () => {
    expect(isCongruent({ word: '红', ink: '红' })).toBe(true);
    expect(isCongruent({ word: '红', ink: '蓝' })).toBe(false);
  });

  it('judges answers against ink color, not word', () => {
    const trial = { word: '红' as const, ink: '蓝' as const };
    expect(judgeAnswer(trial, '蓝')).toBe(true);
    expect(judgeAnswer(trial, '红')).toBe(false);
  });

  it('creates trials from injected random source', () => {
    expect(createTrial(() => 0)).toEqual({ word: '红', ink: '红' });
    expect(createTrial(() => 0.999)).toEqual({ word: '黄', ink: '黄' });
  });

  it('computes accuracy and handles zero total', () => {
    expect(accuracy(3, 4)).toBe(0.75);
    expect(accuracy(0, 0)).toBe(0);
  });
});

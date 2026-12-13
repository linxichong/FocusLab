import { describe, expect, it } from 'vitest';
import { createCells, createInitialState, engineReducer, shuffle } from '@/features/schulte/engine/engine';
import type { EngineState } from '@/features/schulte/types';

const seq = () => 0;

describe('shuffle', () => {
  it('keeps every element exactly once', () => {
    const input = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    const out = shuffle(input, Math.random);
    expect([...out].sort((a, b) => a - b)).toEqual(input);
  });

  it('does not mutate the input', () => {
    const input = [1, 2, 3];
    shuffle(input, Math.random);
    expect(input).toEqual([1, 2, 3]);
  });

  it('is deterministic with an injected random source', () => {
    expect(shuffle([1, 2, 3, 4], seq)).toEqual(shuffle([1, 2, 3, 4], seq));
  });
});

describe('createCells', () => {
  it.each([3, 4, 5, 6, 7, 8, 9] as const)('covers 1..N² without duplicates for %i×%i', (n) => {
    const cells = createCells(n, Math.random);
    expect(cells).toHaveLength(n * n);
    expect(new Set(cells).size).toBe(n * n);
    expect(Math.min(...cells)).toBe(1);
    expect(Math.max(...cells)).toBe(n * n);
  });
});

describe('createInitialState', () => {
  it('starts in ready with target 1 and no errors', () => {
    const s = createInitialState(5, Math.random);
    expect(s).toMatchObject({ gridSize: 5, target: 1, errorCount: 0, status: 'ready' });
  });
});

describe('engineReducer', () => {
  const base = (overrides: Partial<EngineState> = {}): EngineState => ({
    gridSize: 3,
    cells: createCells(3, Math.random),
    target: 1,
    errorCount: 0,
    status: 'ready',
    ...overrides,
  });

  it('advances target on a correct click and moves ready -> running', () => {
    const s = engineReducer(base(), { type: 'click', value: 1 });
    expect(s.target).toBe(2);
    expect(s.status).toBe('running');
  });

  it('counts a wrong click as an error without advancing', () => {
    const s = engineReducer(base(), { type: 'click', value: 5 });
    expect(s.target).toBe(1);
    expect(s.errorCount).toBe(1);
    expect(s.status).toBe('ready');
  });

  it('keeps accumulating errors while ready and does not start the run', () => {
    let s = base();
    s = engineReducer(s, { type: 'click', value: 2 });
    s = engineReducer(s, { type: 'click', value: 3 });
    expect(s.errorCount).toBe(2);
    expect(s.status).toBe('ready');
  });

  it('completes after the last number', () => {
    let s = base({ status: 'running', target: 9 });
    s = engineReducer(s, { type: 'click', value: 9 });
    expect(s.status).toBe('completed');
    expect(s.target).toBe(9);
  });

  it('ignores clicks while paused', () => {
    const paused = base({ status: 'paused', target: 2 });
    expect(engineReducer(paused, { type: 'click', value: 2 })).toBe(paused);
  });

  it('ignores clicks after completion', () => {
    const done = base({ status: 'completed', target: 9 });
    expect(engineReducer(done, { type: 'click', value: 1 })).toBe(done);
  });

  it('reset creates a fresh state for the same grid size', () => {
    const s = engineReducer(base({ status: 'running', target: 5, errorCount: 3 }), {
      type: 'reset',
      random: Math.random,
    });
    expect(s).toMatchObject({ gridSize: 3, target: 1, errorCount: 0, status: 'ready' });
  });
});

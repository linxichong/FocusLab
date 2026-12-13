import { describe, expect, it } from 'vitest';
import {
  finishTimer,
  getElapsedMs,
  initialTimerState,
  pauseTimer,
  resumeTimer,
  startTimer,
} from '@/features/schulte/timer/timer';

describe('timer', () => {
  it('reports 0 before start', () => {
    expect(getElapsedMs(initialTimerState, 5000)).toBe(0);
  });

  it('measures elapsed time from start', () => {
    const s = startTimer(initialTimerState, 1000);
    expect(getElapsedMs(s, 3500)).toBe(2500);
  });

  it('excludes paused time', () => {
    let s = startTimer(initialTimerState, 0);
    s = pauseTimer(s, 1000);
    s = resumeTimer(s, 4000);
    expect(getElapsedMs(s, 5000)).toBe(2000);
  });

  it('handles multiple pauses', () => {
    let s = startTimer(initialTimerState, 0);
    s = pauseTimer(s, 1000);
    s = resumeTimer(s, 2000);
    s = pauseTimer(s, 3000);
    s = resumeTimer(s, 6000);
    expect(getElapsedMs(s, 7000)).toBe(3000);
  });

  it('does not advance while paused', () => {
    let s = startTimer(initialTimerState, 0);
    s = pauseTimer(s, 1000);
    expect(getElapsedMs(s, 9000)).toBe(1000);
  });

  it('freezes duration on finish', () => {
    let s = startTimer(initialTimerState, 0);
    s = finishTimer(s, 1500);
    expect(getElapsedMs(s, 99999)).toBe(1500);
  });

  it('ignores repeated start, pause without start, and finish twice', () => {
    const started = startTimer(initialTimerState, 100);
    expect(startTimer(started, 500)).toBe(started);
    expect(pauseTimer(initialTimerState, 100)).toBe(initialTimerState);
    const finished = finishTimer(started, 200);
    expect(finishTimer(finished, 900)).toBe(finished);
  });

  it('clamps negative durations to 0', () => {
    const s = startTimer(initialTimerState, 1000);
    expect(getElapsedMs(s, 500)).toBe(0);
  });
});

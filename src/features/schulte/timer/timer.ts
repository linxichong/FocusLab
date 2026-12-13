/** Monotonic timer state. Elapsed time is derived from timestamps, never accumulated by ticks. */
export interface TimerState {
  startedAt: number | null;
  pausedAt: number | null;
  accumulatedPauseMs: number;
  finalMs: number | null;
}

export const initialTimerState: TimerState = {
  startedAt: null,
  pausedAt: null,
  accumulatedPauseMs: 0,
  finalMs: null,
};

export function startTimer(state: TimerState, now: number): TimerState {
  if (state.startedAt !== null) return state;
  return { ...state, startedAt: now };
}

export function pauseTimer(state: TimerState, now: number): TimerState {
  if (state.startedAt === null || state.pausedAt !== null || state.finalMs !== null) return state;
  return { ...state, pausedAt: now };
}

export function resumeTimer(state: TimerState, now: number): TimerState {
  if (state.pausedAt === null) return state;
  return {
    ...state,
    pausedAt: null,
    accumulatedPauseMs: state.accumulatedPauseMs + Math.max(0, now - state.pausedAt),
  };
}

export function getElapsedMs(state: TimerState, now: number): number {
  if (state.finalMs !== null) return state.finalMs;
  if (state.startedAt === null) return 0;
  const end = state.pausedAt ?? now;
  return Math.max(0, end - state.startedAt - state.accumulatedPauseMs);
}

/** Freezes the duration; further calls are no-ops. */
export function finishTimer(state: TimerState, now: number): TimerState {
  if (state.finalMs !== null) return state;
  const finalMs = getElapsedMs(state, now);
  return { ...state, pausedAt: null, finalMs };
}

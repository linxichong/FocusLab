import type { EngineAction, EngineState, GridSize } from '../types';

/** Fisher–Yates shuffle; returns a new array. `random` must return values in [0, 1). */
export function shuffle<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    const a = result[i] as T;
    result[i] = result[j] as T;
    result[j] = a;
  }
  return result;
}

export function createCells(gridSize: GridSize, random: () => number = Math.random): number[] {
  const total = gridSize * gridSize;
  const sequence = Array.from({ length: total }, (_, i) => i + 1);
  return shuffle(sequence, random);
}

export function createInitialState(gridSize: GridSize, random: () => number = Math.random): EngineState {
  return {
    gridSize,
    cells: createCells(gridSize, random),
    target: 1,
    errorCount: 0,
    status: 'ready',
  };
}

/**
 * Pure transition. Clicking a non-target number is an error and does not advance.
 * Clicking 1 from `ready` moves to `running`; the caller starts the timer on that transition.
 */
export function engineReducer(state: EngineState, action: EngineAction): EngineState {
  if (action.type === 'reset') {
    return createInitialState(state.gridSize, action.random);
  }

  if (state.status === 'paused' || state.status === 'completed') {
    return state;
  }

  const total = state.gridSize * state.gridSize;
  const { value } = action;

  if (value !== state.target) {
    return { ...state, errorCount: state.errorCount + 1 };
  }

  const nextTarget = state.target + 1;
  const isFinished = nextTarget > total;

  return {
    ...state,
    target: isFinished ? total : nextTarget,
    status: isFinished ? 'completed' : 'running',
  };
}

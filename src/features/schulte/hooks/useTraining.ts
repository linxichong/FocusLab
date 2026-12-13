import { useCallback, useEffect, useReducer, useState } from 'react';
import { createInitialState, engineReducer } from '../engine/engine';
import {
  finishTimer,
  getElapsedMs,
  initialTimerState,
  pauseTimer,
  resumeTimer,
  startTimer,
  type TimerState,
} from '../timer/timer';
import type { EngineState, GridSize } from '../types';

export interface TrainingState {
  engine: EngineState;
  timer: TimerState;
}

type TrainingAction =
  | { type: 'click'; value: number; now: number }
  | { type: 'pause'; now: number }
  | { type: 'resume'; now: number }
  | { type: 'reset'; gridSize: GridSize };

function init(gridSize: GridSize): TrainingState {
  return { engine: createInitialState(gridSize), timer: initialTimerState };
}

export function trainingReducer(state: TrainingState, action: TrainingAction): TrainingState {
  switch (action.type) {
    case 'click': {
      const { engine, timer } = state;
      if (engine.status === 'paused' || engine.status === 'completed') return state;
      const nextEngine = engineReducer(engine, { type: 'click', value: action.value });
      let nextTimer = timer;
      if (engine.status === 'ready' && nextEngine.status === 'running') {
        nextTimer = startTimer(timer, action.now);
      }
      if (nextEngine.status === 'completed') {
        nextTimer = finishTimer(nextTimer, action.now);
      }
      return { engine: nextEngine, timer: nextTimer };
    }
    case 'pause': {
      if (state.engine.status !== 'running') return state;
      return {
        engine: { ...state.engine, status: 'paused' },
        timer: pauseTimer(state.timer, action.now),
      };
    }
    case 'resume': {
      if (state.engine.status !== 'paused') return state;
      return {
        engine: { ...state.engine, status: 'running' },
        timer: resumeTimer(state.timer, action.now),
      };
    }
    case 'reset':
      return init(action.gridSize);
  }
}

export function useTraining(gridSize: GridSize) {
  const [state, dispatch] = useReducer(trainingReducer, gridSize, init);
  const [, setTick] = useState(0);
  const { status } = state.engine;

  // Display-only refresh; elapsed time is always derived from timestamps.
  useEffect(() => {
    if (status !== 'running') return;
    const id = window.setInterval(() => setTick((t) => t + 1), 100);
    return () => window.clearInterval(id);
  }, [status]);

  // Auto-pause when the page goes to background; does not auto-resume.
  useEffect(() => {
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') {
        dispatch({ type: 'pause', now: performance.now() });
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  const click = useCallback(
    (value: number) => dispatch({ type: 'click', value, now: performance.now() }),
    [],
  );
  const pause = useCallback(() => dispatch({ type: 'pause', now: performance.now() }), []);
  const resume = useCallback(() => dispatch({ type: 'resume', now: performance.now() }), []);
  const restart = useCallback(() => dispatch({ type: 'reset', gridSize }), [gridSize]);

  const elapsedMs = getElapsedMs(state.timer, performance.now());

  return { ...state, elapsedMs, click, pause, resume, restart };
}

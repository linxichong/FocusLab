import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { BenchmarkNote } from '@/features/exercises/BenchmarkNote';
import { recordExercise } from '@/features/exercises/recordExercise';
import { REACTION_TRIALS, randomDelay, summarize } from '@/features/reaction/engine';

type Phase = 'idle' | 'waiting' | 'ready' | 'early' | 'done';

export function ReactionPage() {
  const [phase, setPhase] = useState<Phase>('idle');
  const [times, setTimes] = useState<number[]>([]);
  const startRef = useRef(0);
  const timerRef = useRef<number | undefined>(undefined);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  useEffect(() => {
    if (phase !== 'done') return;
    const avg = summarize(times).average ?? 0;
    recordExercise('reaction', avg, `平均 ${avg} ms`);
  }, [phase, times]);

  function scheduleReady() {
    setPhase('waiting');
    timerRef.current = window.setTimeout(() => {
      startRef.current = performance.now();
      setPhase('ready');
    }, randomDelay());
  }

  function start() {
    setTimes([]);
    scheduleReady();
  }

  function handleClick() {
    if (phase === 'waiting') {
      window.clearTimeout(timerRef.current);
      setPhase('early');
      return;
    }
    if (phase === 'early') {
      scheduleReady();
      return;
    }
    if (phase === 'ready') {
      const rt = Math.round(performance.now() - startRef.current);
      const next = [...times, rt];
      setTimes(next);
      if (next.length >= REACTION_TRIALS) setPhase('done');
      else scheduleReady();
    }
  }

  if (phase === 'done') {
    const s = summarize(times);
    return (
      <section className="mx-auto max-w-md rounded-card border border-border bg-surface p-6 text-center shadow-card">
        <h1 className="text-xl font-semibold">反应速度完成</h1>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <dt className="text-muted">最快</dt>
          <dd className="font-mono">{s.best} ms</dd>
          <dt className="text-muted">平均</dt>
          <dd className="font-mono">{s.average} ms</dd>
        </dl>
        <BenchmarkNote exercise="reaction" score={s.average ?? 0} />
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={start}
            className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-accent-fg"
          >
            再来一轮
          </button>
          <Link
            to="/exercises"
            className="rounded-lg border border-border px-4 py-2 text-sm text-muted hover:text-text"
          >
            返回练习中心
          </Link>
        </div>
      </section>
    );
  }

  const view = phase === 'idle' ? null : VIEW[phase];

  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-4">
      <header className="flex w-full items-center justify-between">
        <h1 className="text-lg font-semibold">反应速度</h1>
        <span className="font-mono text-sm text-muted">
          {times.length} / {REACTION_TRIALS}
        </span>
      </header>
      {phase === 'idle' ? (
        <button
          type="button"
          onClick={start}
          className="w-full rounded-lg bg-accent py-12 text-lg font-medium text-accent-fg"
        >
          开始
        </button>
      ) : (
        view && (
          <button
            type="button"
            onClick={handleClick}
            className={`flex h-64 w-full items-center justify-center rounded-card text-xl font-medium ${view.className}`}
          >
            {view.label}
          </button>
        )
      )}
    </section>
  );
}

const VIEW: Record<Exclude<Phase, 'done' | 'idle'>, { label: string; className: string }> = {
  waiting: { label: '等待信号…', className: 'bg-surface border border-border text-muted' },
  ready: { label: '点击！', className: 'bg-accent text-accent-fg' },
  early: { label: '太早了，点击继续', className: 'bg-surface border border-border text-text' },
};

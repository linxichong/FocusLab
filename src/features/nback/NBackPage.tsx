import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BenchmarkNote } from '@/features/exercises/BenchmarkNote';
import { recordExercise } from '@/features/exercises/recordExercise';
import { createSequence, scoreResponses, type NBackLetter } from '@/features/nback/engine';

const N = 2;
const LENGTH = 20;
const STIMULUS_MS = 1500;

export function NBackPage() {
  const [sequence, setSequence] = useState<NBackLetter[]>(() => createSequence(LENGTH, N));
  const [index, setIndex] = useState(0);
  const [responses, setResponses] = useState<boolean[]>([]);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (finished) return;
    const timer = window.setTimeout(() => {
      if (index + 1 >= LENGTH) setFinished(true);
      else setIndex(index + 1);
    }, STIMULUS_MS);
    return () => window.clearTimeout(timer);
  }, [index, finished]);

  useEffect(() => {
    if (!finished) return;
    const s = scoreResponses(sequence, responses, N);
    const total = s.hits + s.misses;
    const rate = total === 0 ? 0 : Math.round((s.hits / total) * 100);
    recordExercise('nback', rate, `命中 ${s.hits}/${total}，误报 ${s.falseAlarms}`);
  }, [finished, sequence, responses]);

  function respond() {
    if (finished) return;
    setResponses((prev) => {
      const next = [...prev];
      next[index] = true;
      return next;
    });
  }

  function restart() {
    setResponses([]);
    setSequence(createSequence(LENGTH, N));
    setIndex(0);
    setFinished(false);
  }

  if (finished) {
    const s = scoreResponses(sequence, responses, N);
    const total = s.hits + s.misses;
    return (
      <section className="mx-auto max-w-md rounded-card border border-border bg-surface p-6 text-center shadow-card">
        <h1 className="text-xl font-semibold">{N}-back 工作记忆完成</h1>
        <dl className="mt-4 grid grid-cols-2 gap-2 text-sm">
          <dt className="text-muted">命中</dt>
          <dd className="font-mono">
            {s.hits} / {total}
          </dd>
          <dt className="text-muted">漏报</dt>
          <dd className="font-mono">{s.misses}</dd>
          <dt className="text-muted">误报</dt>
          <dd className="font-mono">{s.falseAlarms}</dd>
        </dl>
        <BenchmarkNote
          exercise="nback"
          score={total === 0 ? 0 : Math.round((s.hits / total) * 100)}
        />
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            onClick={restart}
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

  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-6">
      <header className="flex w-full items-center justify-between">
        <h1 className="text-lg font-semibold">{N}-back 工作记忆</h1>
        <span className="font-mono text-sm text-muted">
          {index + 1} / {LENGTH}
        </span>
      </header>
      <p className="text-sm text-muted">如果当前字母与 {N} 个字母之前相同，请点击「匹配」。</p>

      <div
        aria-label="当前字母"
        aria-live="polite"
        className="flex h-32 w-full items-center justify-center rounded-card border border-border bg-surface text-6xl font-bold"
      >
        {sequence[index]}
      </div>

      <button
        type="button"
        onClick={respond}
        className="w-full rounded-lg bg-accent py-3 text-base font-medium text-accent-fg"
      >
        匹配
      </button>
    </section>
  );
}

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BenchmarkNote } from '@/features/exercises/BenchmarkNote';
import { recordExercise } from '@/features/exercises/recordExercise';
import {
  DUAL_HEX,
  DUAL_TRIALS,
  createTrial,
  scoreDual,
  type DualTrial,
} from '@/features/dual/engine';

const CUE_LABEL = { color: '颜色：暖色？', letter: '字母：元音？' } as const;

function makeTrials(): DualTrial[] {
  return Array.from({ length: DUAL_TRIALS }, () => createTrial());
}

export function DualPage() {
  const [trials, setTrials] = useState<DualTrial[]>(makeTrials);
  const [answers, setAnswers] = useState<boolean[]>([]);

  const index = answers.length;
  const finished = index >= trials.length;
  const current = trials[index];

  useEffect(() => {
    if (!finished) return;
    const s = scoreDual(trials, answers);
    recordExercise('dual', Math.round((s.correct / s.total) * 100), `${s.correct}/${s.total} 正确`);
  }, [finished, trials, answers]);

  function answer(yes: boolean) {
    setAnswers((prev) => [...prev, yes]);
  }

  function restart() {
    setTrials(makeTrials());
    setAnswers([]);
  }

  if (finished) {
    const s = scoreDual(trials, answers);
    return (
      <section className="mx-auto max-w-md rounded-card border border-border bg-surface p-6 text-center shadow-card">
        <h1 className="text-xl font-semibold">双任务完成</h1>
        <p className="mt-4 font-mono text-lg">
          {s.correct} / {s.total}（{Math.round((s.correct / s.total) * 100)}%）
        </p>
        <BenchmarkNote exercise="dual" score={Math.round((s.correct / s.total) * 100)} />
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

  if (!current) return null;

  return (
    <section className="mx-auto flex max-w-md flex-col items-center gap-6">
      <header className="flex w-full items-center justify-between">
        <h1 className="text-lg font-semibold">颜色/字母双任务</h1>
        <span className="font-mono text-sm text-muted">
          {index + 1} / {DUAL_TRIALS}
        </span>
      </header>
      <p className="text-sm text-muted">{CUE_LABEL[current.cue]}</p>
      <div
        aria-label="当前刺激"
        className="flex h-32 w-full items-center justify-center rounded-card border border-border bg-surface text-6xl font-bold"
        style={{ color: DUAL_HEX[current.color] }}
      >
        {current.letter}
      </div>
      <div className="grid w-full grid-cols-2 gap-3">
        <button
          type="button"
          onClick={() => answer(true)}
          className="rounded-lg bg-accent py-3 font-medium text-accent-fg"
        >
          是
        </button>
        <button
          type="button"
          onClick={() => answer(false)}
          className="rounded-lg border border-border py-3 font-medium"
        >
          否
        </button>
      </div>
    </section>
  );
}

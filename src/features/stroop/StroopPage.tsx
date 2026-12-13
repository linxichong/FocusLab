import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BenchmarkNote } from '@/features/exercises/BenchmarkNote';
import { recordExercise } from '@/features/exercises/recordExercise';
import {
  STROOP_COLORS,
  STROOP_HEX,
  accuracy,
  createTrial,
  judgeAnswer,
  type StroopColor,
  type StroopTrial,
} from '@/features/stroop/engine';

const TOTAL_TRIALS = 20;

export function StroopPage() {
  const [trial, setTrial] = useState<StroopTrial>(() => createTrial());
  const [index, setIndex] = useState(0);
  const [correct, setCorrect] = useState(0);
  const finished = index >= TOTAL_TRIALS;

  useEffect(() => {
    if (!finished) return;
    recordExercise(
      'stroop',
      Math.round(accuracy(correct, TOTAL_TRIALS) * 100),
      `${correct}/${TOTAL_TRIALS} 正确`,
    );
  }, [finished, correct]);

  function answer(color: StroopColor) {
    if (finished) return;
    if (judgeAnswer(trial, color)) setCorrect((c) => c + 1);
    setIndex((i) => i + 1);
    setTrial(createTrial());
  }

  function restart() {
    setTrial(createTrial());
    setIndex(0);
    setCorrect(0);
  }

  if (finished) {
    const rate = Math.round(accuracy(correct, TOTAL_TRIALS) * 100);
    return (
      <section className="mx-auto max-w-md rounded-card border border-border bg-surface p-6 text-center shadow-card">
        <h1 className="text-xl font-semibold">Stroop 颜色干扰完成</h1>
        <p className="mt-4 font-mono text-3xl tabular-nums">
          {correct} / {TOTAL_TRIALS}
        </p>
        <p className="mt-1 text-sm text-muted">正确率 {rate}%</p>
        <BenchmarkNote exercise="stroop" score={rate} />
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
        <h1 className="text-lg font-semibold">Stroop 颜色干扰</h1>
        <span className="font-mono text-sm text-muted">
          {index + 1} / {TOTAL_TRIALS}
        </span>
      </header>
      <p className="text-sm text-muted">忽略文字含义，点击文字的颜色。</p>

      <div
        aria-label="当前刺激"
        className="flex h-32 w-full items-center justify-center rounded-card border border-border bg-surface text-5xl font-bold"
        style={{ color: STROOP_HEX[trial.ink] }}
      >
        {trial.word}
      </div>

      <div className="grid w-full grid-cols-2 gap-3">
        {STROOP_COLORS.map((color) => (
          <button
            key={color}
            type="button"
            onClick={() => answer(color)}
            className="rounded-lg border border-border bg-surface py-3 text-base font-medium transition-colors hover:border-accent"
          >
            {color}
          </button>
        ))}
      </div>
    </section>
  );
}

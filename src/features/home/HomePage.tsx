import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BENCHMARKS, LEVEL_LABEL, compareToBenchmark } from '@/features/exercises/benchmark';
import type { ExerciseId, ExerciseResult } from '@/features/exercises/types';
import { GRID_SIZES, type GridSize } from '@/features/schulte/types';
import { useRecords } from '@/hooks/useRecords';
import { getPersonalBest } from '@/lib/stats/stats';
import { listExerciseResults } from '@/services/database/exerciseResults';

function formatSchulte(ms: number): string {
  return (ms / 1000).toFixed(2) + ' s';
}

type OtherId = Exclude<ExerciseId, 'schulte'>;

const OTHER_EXERCISES: readonly { id: OtherId; to: string; title: string; desc: string }[] = [
  {
    id: 'stroop',
    to: '/exercises/stroop',
    title: 'Stroop 颜色干扰',
    desc: '忽略文字含义，点击文字颜色，训练抑制控制。',
  },
  {
    id: 'nback',
    to: '/exercises/nback',
    title: 'N-back 工作记忆',
    desc: '判断当前字母是否与 2 个字母之前相同。',
  },
  {
    id: 'reaction',
    to: '/exercises/reaction',
    title: '反应速度',
    desc: '看到信号后尽快点击，记录反应时间。',
  },
  {
    id: 'dual',
    to: '/exercises/dual',
    title: '颜色/字母双任务',
    desc: '根据提示判断颜色或字母，训练任务切换。',
  },
];

/** Latest stored result for each non-Schulte exercise. */
function useLatestResults(): Partial<Record<OtherId, ExerciseResult>> {
  const [latest, setLatest] = useState<Partial<Record<OtherId, ExerciseResult>>>({});

  useEffect(() => {
    let cancelled = false;
    void Promise.all(
      OTHER_EXERCISES.map(async (e) => [e.id, (await listExerciseResults(e.id))[0]] as const),
    ).then((pairs) => {
      if (cancelled) return;
      const next: Partial<Record<OtherId, ExerciseResult>> = {};
      for (const [id, result] of pairs) {
        if (result) next[id] = result;
      }
      setLatest(next);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  return latest;
}

function BenchmarkRow({ id, score }: { id: ExerciseId; score: number | null }) {
  const { typical, unit } = BENCHMARKS[id];
  return (
    <dl className="mt-4 grid grid-cols-2 gap-1 text-sm">
      <dt className="text-muted">参考范围</dt>
      <dd className="font-mono">
        {typical[0]}–{typical[1]} {unit}
      </dd>
      <dt className="text-muted">对比</dt>
      <dd>{score === null ? '尚未训练' : LEVEL_LABEL[compareToBenchmark(id, score)]}</dd>
    </dl>
  );
}

export function HomePage() {
  const [size, setSize] = useState<GridSize>(5);
  const { records, loading } = useRecords();
  const latest = useLatestResults();
  const best = getPersonalBest(records, size);

  return (
    <div className="flex flex-col gap-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">FocusLab 前额叶训练</h1>
        <p className="mt-2 text-sm text-muted">
          选择一项练习开始训练。成绩会与参考范围对比，参考值仅为粗略估计，不作医学诊断。
        </p>
      </header>

      <ul className="grid gap-4 sm:grid-cols-2">
        <li className="flex flex-col rounded-card border border-border bg-surface p-5 shadow-card sm:col-span-2">
          <h2 className="text-base font-medium">舒尔特方格</h2>
          <p className="mt-1 text-sm text-muted">
            按顺序找到并点击 1 到 N² 的数字，提升视觉搜索与专注力。
          </p>

          <fieldset className="mt-4">
            <legend className="mb-2 text-sm text-muted">网格尺寸</legend>
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="网格尺寸">
              {GRID_SIZES.map((n) => (
                <button
                  key={n}
                  type="button"
                  role="radio"
                  aria-checked={size === n}
                  onClick={() => setSize(n)}
                  className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
                    size === n
                      ? 'border-accent bg-accent/15 text-accent'
                      : 'border-border text-muted hover:text-text'
                  }`}
                >
                  {n}×{n}
                </button>
              ))}
            </div>
          </fieldset>

          <dl className="mt-4 grid grid-cols-2 gap-1 text-sm">
            <dt className="text-muted">
              {size}×{size} 个人最佳
            </dt>
            <dd className="font-mono">{loading || best === null ? '—' : formatSchulte(best)}</dd>
            <dt className="text-muted">总训练次数</dt>
            <dd className="font-mono">{loading ? '—' : records.length}</dd>
          </dl>
          <BenchmarkRow id="schulte" score={best === null ? null : best / 1000} />

          <Link
            to={`/train?size=${size}`}
            className="mt-4 inline-block self-start rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-fg"
          >
            开始练习
          </Link>
        </li>

        {OTHER_EXERCISES.map((e) => {
          const result = latest[e.id];
          return (
            <li
              key={e.id}
              className="flex flex-col rounded-card border border-border bg-surface p-5 shadow-card"
            >
              <h2 className="text-base font-medium">{e.title}</h2>
              <p className="mt-1 text-sm text-muted">{e.desc}</p>
              <dl className="mt-4 grid grid-cols-2 gap-1 text-sm">
                <dt className="text-muted">最近成绩</dt>
                <dd className="font-mono">
                  {result ? `${result.score} ${BENCHMARKS[e.id].unit}（${result.detail}）` : '—'}
                </dd>
              </dl>
              <BenchmarkRow id={e.id} score={result ? result.score : null} />
              <Link
                to={e.to}
                className="mt-4 inline-block self-start text-sm text-accent hover:underline"
              >
                开始练习
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

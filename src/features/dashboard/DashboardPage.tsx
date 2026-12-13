import { useState } from 'react';
import { Link } from 'react-router-dom';
import { GRID_SIZES, type GridSize } from '@/features/schulte/types';
import { useRecords } from '@/hooks/useRecords';
import { getAverageDuration, getPersonalBest } from '@/lib/stats/stats';

function formatMs(ms: number): string {
  return (ms / 1000).toFixed(2) + ' s';
}

export function DashboardPage() {
  const [size, setSize] = useState<GridSize>(5);
  const { records, loading, error } = useRecords();
  const best = getPersonalBest(records, size);
  const avg = getAverageDuration(records, size);
  const recent = records.slice(0, 3);

  return (
    <div className="flex flex-col gap-6">
      <section className="rounded-card border border-border bg-surface p-6 shadow-card">
        <h1 className="text-2xl font-semibold tracking-tight">舒尔特方格训练</h1>
        <p className="mt-2 text-sm text-muted">按顺序找到并点击 1 到 N² 的数字，提升视觉搜索与专注力。</p>

        <fieldset className="mt-6">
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
                  size === n ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted hover:text-text'
                }`}
              >
                {n}×{n}
              </button>
            ))}
          </div>
        </fieldset>

        <Link
          to={`/train?size=${size}`}
          className="mt-6 inline-block rounded-lg bg-accent px-5 py-2.5 text-sm font-medium text-accent-fg"
        >
          开始训练
        </Link>
      </section>

      <section aria-label="训练概况" className="grid gap-4 sm:grid-cols-3">
        <Stat label={`${size}×${size} 个人最佳`} value={best === null ? '—' : formatMs(best)} />
        <Stat label={`${size}×${size} 平均用时`} value={avg === null ? '—' : formatMs(avg)} />
        <Stat label="总训练次数" value={String(records.length)} />
      </section>

      <section aria-label="最近成绩" className="rounded-card border border-border bg-surface p-5 shadow-card">
        <h2 className="mb-3 text-sm font-medium">最近成绩</h2>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        {loading && <p className="text-sm text-muted">加载中…</p>}
        {!loading && !error && recent.length === 0 && (
          <p className="text-sm text-muted">还没有训练记录。选择网格尺寸后开始第一次训练吧。</p>
        )}
        <ul className="divide-y divide-border">
          {recent.map((r) => (
            <li key={r.id} className="flex justify-between py-2 text-sm">
              <span>
                {r.gridSize}×{r.gridSize}
              </span>
              <span className="font-mono">{formatMs(r.durationMs)}</span>
              <span className="text-muted">错误 {r.errorCount}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-5 shadow-card">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 font-mono text-xl tabular-nums">{value}</p>
    </div>
  );
}

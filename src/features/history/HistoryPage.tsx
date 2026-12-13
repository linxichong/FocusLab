import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { GRID_SIZES, type GridSize } from '@/features/schulte/types';
import { useRecords } from '@/hooks/useRecords';
import { getDailyTrend } from '@/lib/stats/stats';

function formatMs(ms: number): string {
  return (ms / 1000).toFixed(2) + ' s';
}

export function HistoryPage() {
  const [size, setSize] = useState<GridSize | undefined>(undefined);
  const { records, loading, error } = useRecords(size);
  const trend = size === undefined ? [] : getDailyTrend(records, size);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-center gap-2 text-sm">
        <label htmlFor="size-filter" className="text-muted">尺寸</label>
        <select
          id="size-filter"
          value={size ?? ''}
          onChange={(e) => setSize(e.target.value ? (Number(e.target.value) as GridSize) : undefined)}
          className="rounded-lg border border-border bg-surface px-3 py-1.5"
        >
          <option value="">全部</option>
          {GRID_SIZES.map((n) => (
            <option key={n} value={n}>
              {n}×{n}
            </option>
          ))}
        </select>
      </div>

      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      {loading && <p className="text-sm text-muted">加载中…</p>}

      {size !== undefined && trend.length > 0 && (
        <section aria-label="成绩趋势" className="rounded-card border border-border bg-surface p-5 shadow-card">
          <h2 className="mb-3 text-sm font-medium">每日平均用时（秒）</h2>
          <div className="h-56 w-full">
            <ResponsiveContainer>
              <LineChart data={trend.map((p) => ({ date: p.date, seconds: p.averageDurationMs / 1000 }))}>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" opacity={0.15} />
                <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} width={44} />
                <Tooltip formatter={(v: number) => `${v.toFixed(2)} s`} />
                <Line type="monotone" dataKey="seconds" stroke="rgb(var(--color-accent))" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}

      {!loading && !error && records.length === 0 && (
        <p className="text-sm text-muted">暂无训练记录。</p>
      )}

      {records.length > 0 && (
        <section aria-label="训练记录" className="rounded-card border border-border bg-surface shadow-card">
          <table className="w-full text-sm">
            <thead className="text-left text-muted">
              <tr className="border-b border-border">
                <th className="px-4 py-2 font-medium">日期</th>
                <th className="px-4 py-2 font-medium">尺寸</th>
                <th className="px-4 py-2 font-medium">用时</th>
                <th className="px-4 py-2 font-medium">错误</th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b border-border last:border-0">
                  <td className="px-4 py-2 text-muted">{new Date(r.completedAt).toLocaleString()}</td>
                  <td className="px-4 py-2">{r.gridSize}×{r.gridSize}</td>
                  <td className="px-4 py-2 font-mono">{formatMs(r.durationMs)}</td>
                  <td className="px-4 py-2">{r.errorCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

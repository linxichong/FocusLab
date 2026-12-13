import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { getRecord, listRecords } from '@/services/database/records';
import { getPersonalBest, getAccuracy } from '@/lib/stats/stats';
import type { TrainingRecord } from '@/features/schulte/types';

function formatMs(ms: number): string {
  return (ms / 1000).toFixed(2) + ' s';
}

export function ResultPage() {
  const { id } = useParams();
  const [record, setRecord] = useState<TrainingRecord | null>(null);
  const [prevBest, setPrevBest] = useState<number | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');

  useEffect(() => {
    if (!id) {
      setStatus('missing');
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const rec = await getRecord(id);
        if (cancelled) return;
        if (!rec) {
          setStatus('missing');
          return;
        }
        // Best before this run: same size, completed no later than this record, excluding itself.
        const all = await listRecords(rec.gridSize);
        const before = all.filter(
          (r) => r.id !== rec.id && r.completedAt <= rec.completedAt,
        );
        if (cancelled) return;
        setRecord(rec);
        setPrevBest(getPersonalBest(before, rec.gridSize));
        setStatus('ready');
      } catch {
        if (!cancelled) setStatus('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  if (status === 'loading') return <p className="text-sm text-muted">加载中…</p>;
  if (status === 'error') return <p role="alert" className="text-sm text-danger">读取结果失败，请稍后重试。</p>;
  if (status === 'missing' || !record) {
    return (
      <div className="flex flex-col items-start gap-3">
        <p className="text-sm text-muted">未找到该训练记录。</p>
        <Link to="/" className="text-sm text-accent">返回首页</Link>
      </div>
    );
  }

  const isNewRecord = prevBest === null || record.durationMs < prevBest;
  const delta = prevBest === null ? null : record.durationMs - prevBest;
  const accuracy = getAccuracy(record.gridSize, record.errorCount);

  return (
    <div className="mx-auto flex max-w-md flex-col gap-6">
      <section className="rounded-card border border-border bg-surface p-6 text-center shadow-card">
        <p className="text-sm text-muted">
          {record.gridSize}×{record.gridSize} 完成
        </p>
        <p className="mt-2 font-mono text-4xl tabular-nums">{formatMs(record.durationMs)}</p>
        {isNewRecord && <p className="mt-2 text-sm font-medium text-success">新纪录</p>}
        {!isNewRecord && delta !== null && (
          <p className="mt-2 text-sm text-muted">比个人最佳慢 {formatMs(delta)}</p>
        )}
      </section>

      <dl className="grid grid-cols-2 gap-4 text-sm">
        <Item label="错误次数" value={String(record.errorCount)} />
        <Item label="准确率" value={`${accuracy.toFixed(1)}%`} />
        <Item label="个人最佳（保存前）" value={prevBest === null ? '无历史记录' : formatMs(prevBest)} />
        <Item label="完成时间" value={new Date(record.completedAt).toLocaleString()} />
      </dl>

      <div className="flex gap-3 text-sm">
        <Link
          to={`/train?size=${record.gridSize}`}
          className="flex-1 rounded-lg bg-accent px-4 py-2.5 text-center font-medium text-accent-fg"
        >
          再次挑战
        </Link>
        <Link to="/" className="flex-1 rounded-lg border border-border px-4 py-2.5 text-center">
          返回首页
        </Link>
      </div>
    </div>
  );
}

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-card border border-border bg-surface p-4 shadow-card">
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-mono">{value}</dd>
    </div>
  );
}

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { GRID_SIZES, type GridSize, type TrainingRecord } from './types';
import { useTraining } from './hooks/useTraining';
import { saveRecord } from '@/services/database/records';

function parseGridSize(raw: string | null): GridSize {
  const n = Number(raw);
  return (GRID_SIZES as readonly number[]).includes(n) ? (n as GridSize) : 5;
}

function formatMs(ms: number): string {
  return (ms / 1000).toFixed(2) + ' s';
}

export function TrainingPage() {
  const [params] = useSearchParams();
  const gridSize = parseGridSize(params.get('size'));
  const navigate = useNavigate();
  const { engine, elapsedMs, click, pause, resume, restart, timer } = useTraining(gridSize);
  const [saveError, setSaveError] = useState<string | null>(null);
  const savedRef = useRef(false);
  const gridRef = useRef<HTMLDivElement>(null);
  const { status, target, errorCount, cells } = engine;

  // Persist once per completed run; the result page reads it back by id.
  useEffect(() => {
    if (status !== 'completed' || savedRef.current) return;
    savedRef.current = true;
    const record: TrainingRecord = {
      id: crypto.randomUUID(),
      gridSize,
      durationMs: Math.round(timer.finalMs ?? elapsedMs),
      errorCount,
      completedAt: new Date().toISOString(),
    };
    saveRecord(record)
      .then(() => navigate(`/result/${record.id}`))
      .catch(() => {
        savedRef.current = false;
        setSaveError('保存记录失败，请检查浏览器存储设置后重试。');
      });
    // elapsedMs is read at completion; it is intentionally not a dependency.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const handleRestart = () => {
    savedRef.current = false;
    setSaveError(null);
    restart();
  };

  const handleExit = () => {
    if (status === 'completed' || window.confirm('退出后本轮训练不会保存，确定退出吗？')) {
      navigate('/');
    }
  };

  // Arrow-key focus movement between cells.
  const onGridKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const keys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'];
    if (!keys.includes(e.key)) return;
    const buttons = Array.from(gridRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []);
    const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (current < 0) return;
    e.preventDefault();
    const n = gridSize;
    const delta = { ArrowUp: -n, ArrowDown: n, ArrowLeft: -1, ArrowRight: 1 }[e.key as 'ArrowUp'];
    const next = Math.min(buttons.length - 1, Math.max(0, current + delta));
    buttons[next]?.focus();
  };

  const paused = status === 'paused';
  const done = status === 'completed';
  const isRunning = status === 'running';

  return (
    <section className="mx-auto flex max-w-xl flex-col gap-4">
      <div className="flex items-center justify-between text-sm">
        <span className="text-muted">
          {gridSize}×{gridSize} · 目标 <strong className="text-text">{target}</strong>
        </span>
        <span className="font-mono tabular-nums">{formatMs(elapsedMs)}</span>
        <span className="text-muted">错误 {errorCount}</span>
      </div>

      {saveError && (
        <p role="alert" className="text-sm text-danger">
          {saveError}
        </p>
      )}

      <div className="relative">
        <div
          ref={gridRef}
          onKeyDown={onGridKeyDown}
          className="grid gap-2 touch-manipulation select-none"
          style={{ gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))` }}
        >
          {cells.map((value) => (
            <button
              key={value}
              type="button"
              aria-label={`数字 ${value}`}
              disabled={paused || done}
              onPointerDown={(e) => {
                if (e.button !== 0) return;
                click(value);
              }}
              className="aspect-square min-h-10 rounded-lg border border-border bg-surface font-mono text-lg font-semibold shadow-card transition-transform active:scale-95 disabled:cursor-not-allowed"
            >
              <span className={paused ? 'invisible' : ''}>{value}</span>
            </button>
          ))}
        </div>

        {paused && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 rounded-card bg-bg/80 backdrop-blur-sm">
            <p className="text-sm text-muted">已暂停</p>
            <button
              type="button"
              onClick={resume}
              className="rounded-lg bg-accent px-5 py-2 text-sm font-medium text-accent-fg"
            >
              继续
            </button>
          </div>
        )}
      </div>

      {status === 'ready' && (
        <p className="text-center text-sm text-muted">从数字 1 开始，计时将在第一次点击 1 时启动。</p>
      )}

      <div className="flex flex-wrap justify-center gap-2 text-sm">
        {isRunning && (
          <button type="button" onClick={pause} className="rounded-lg border border-border px-4 py-2">
            暂停
          </button>
        )}
        <button type="button" onClick={handleRestart} className="rounded-lg border border-border px-4 py-2">
          重新开始
        </button>
        {!done && (
          <button type="button" onClick={handleExit} className="rounded-lg px-4 py-2 text-muted">
            退出
          </button>
        )}
        {done && <Link to="/" className="rounded-lg px-4 py-2 text-muted">返回首页</Link>}
      </div>
    </section>
  );
}

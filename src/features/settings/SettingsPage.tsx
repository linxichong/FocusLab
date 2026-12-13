import { useEffect, useState } from 'react';
import { useTheme } from '@/app/themeContext';
import { clearRecords, exportRecords, requestPersistentStorage } from '@/services/database/records';

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const [persistent, setPersistent] = useState<boolean | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    requestPersistentStorage().then(setPersistent);
  }, []);

  const handleExport = async () => {
    try {
      const json = await exportRecords();
      const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
      const a = document.createElement('a');
      a.href = url;
      a.download = `focuslab-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage('已导出。');
    } catch {
      setMessage('导出失败，请稍后重试。');
    }
  };

  const handleClear = async () => {
    if (!window.confirm('确定清除全部本地训练记录吗？此操作不可撤销。')) return;
    try {
      await clearRecords();
      setMessage('已清除全部训练记录。');
    } catch {
      setMessage('清除失败，请稍后重试。');
    }
  };

  return (
    <div className="flex max-w-xl flex-col gap-6">
      <section className="rounded-card border border-border bg-surface p-5 shadow-card">
        <h2 className="mb-3 text-sm font-medium">外观</h2>
        <div className="flex gap-2 text-sm" role="radiogroup" aria-label="主题">
          {(['dark', 'light'] as const).map((t) => (
            <button
              key={t}
              type="button"
              role="radio"
              aria-checked={theme === t}
              onClick={() => setTheme(t)}
              className={`rounded-lg border px-4 py-1.5 ${
                theme === t ? 'border-accent bg-accent/15 text-accent' : 'border-border text-muted'
              }`}
            >
              {t === 'dark' ? '深色' : '浅色'}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-card border border-border bg-surface p-5 shadow-card">
        <h2 className="mb-3 text-sm font-medium">数据</h2>
        {persistent === false && (
          <p className="mb-3 text-sm text-muted">浏览器未授予持久化存储，建议定期导出备份。</p>
        )}
        <div className="flex flex-wrap gap-2 text-sm">
          <button type="button" onClick={handleExport} className="rounded-lg border border-border px-4 py-2">
            导出 JSON
          </button>
          <button type="button" onClick={handleClear} className="rounded-lg border border-danger px-4 py-2 text-danger">
            清除全部记录
          </button>
        </div>
        {message && (
          <p role="status" className="mt-3 text-sm text-muted">
            {message}
          </p>
        )}
      </section>
    </div>
  );
}

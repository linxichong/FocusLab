import { useCallback, useEffect, useState } from 'react';
import { listRecords } from '@/services/database/records';
import type { GridSize, TrainingRecord } from '@/features/schulte/types';

export function useRecords(gridSize?: GridSize) {
  const [records, setRecords] = useState<TrainingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    try {
      setRecords(await listRecords(gridSize));
      setError(null);
    } catch {
      setError('读取训练记录失败，请刷新页面重试。');
    } finally {
      setLoading(false);
    }
  }, [gridSize]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { records, loading, error, refresh };
}

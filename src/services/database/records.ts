import type { GridSize, TrainingRecord } from '@/features/schulte/types';
import { db } from './db';

export async function saveRecord(record: TrainingRecord): Promise<void> {
  await db.trainingRecords.put(record);
}

export async function getRecord(id: string): Promise<TrainingRecord | undefined> {
  return db.trainingRecords.get(id);
}

/** All records, newest first by completedAt. */
export async function listRecords(gridSize?: GridSize): Promise<TrainingRecord[]> {
  const rows =
    gridSize === undefined
      ? await db.trainingRecords.orderBy('completedAt').toArray()
      : await db.trainingRecords.where('gridSize').equals(gridSize).sortBy('completedAt');
  return rows.reverse();
}

export async function clearRecords(): Promise<void> {
  await db.trainingRecords.clear();
}

export async function exportRecords(): Promise<string> {
  const records = await db.trainingRecords.toArray();
  return JSON.stringify({ schemaVersion: 1, exportedAt: new Date().toISOString(), records }, null, 2);
}

/** Requests persistent storage; returns whether the browser granted it. */
export async function requestPersistentStorage(): Promise<boolean> {
  if (!navigator.storage?.persist) return false;
  try {
    return await navigator.storage.persist();
  } catch {
    return false;
  }
}

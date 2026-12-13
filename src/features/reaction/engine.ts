export const REACTION_TRIALS = 10;
export const MIN_DELAY_MS = 1000;
export const MAX_DELAY_MS = 3500;

export function randomDelay(random: () => number = Math.random): number {
  return MIN_DELAY_MS + Math.floor(random() * (MAX_DELAY_MS - MIN_DELAY_MS + 1));
}

export interface ReactionSummary {
  count: number;
  best: number | null;
  average: number | null;
}

export function summarize(times: number[]): ReactionSummary {
  if (times.length === 0) return { count: 0, best: null, average: null };
  const sum = times.reduce((a, b) => a + b, 0);
  return {
    count: times.length,
    best: Math.min(...times),
    average: Math.round(sum / times.length),
  };
}

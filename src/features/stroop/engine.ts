export const STROOP_COLORS = ['红', '绿', '蓝', '黄'] as const;
export type StroopColor = (typeof STROOP_COLORS)[number];

export const STROOP_HEX: Record<StroopColor, string> = {
  红: '#ef4444',
  绿: '#22c55e',
  蓝: '#3b82f6',
  黄: '#eab308',
};

export interface StroopTrial {
  word: StroopColor;
  ink: StroopColor;
}

export function isCongruent(trial: StroopTrial): boolean {
  return trial.word === trial.ink;
}

export function judgeAnswer(trial: StroopTrial, answer: StroopColor): boolean {
  return answer === trial.ink;
}

export function createTrial(random: () => number = Math.random): StroopTrial {
  const pick = (): StroopColor => {
    const index = Math.min(Math.floor(random() * STROOP_COLORS.length), STROOP_COLORS.length - 1);
    return STROOP_COLORS[index] as StroopColor;
  };
  return { word: pick(), ink: pick() };
}

export function accuracy(correct: number, total: number): number {
  if (total <= 0) return 0;
  return correct / total;
}

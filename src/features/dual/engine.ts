export const DUAL_TRIALS = 20;
export const DUAL_COLORS = ['red', 'green', 'blue', 'yellow'] as const;
export const DUAL_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export const DUAL_HEX: Record<DualColor, string> = {
  red: '#ef4444',
  green: '#22c55e',
  blue: '#3b82f6',
  yellow: '#eab308',
};
export const DUAL_CUES = ['color', 'letter'] as const;

export type DualColor = (typeof DUAL_COLORS)[number];
export type DualLetter = (typeof DUAL_LETTERS)[number];
export type DualCue = (typeof DUAL_CUES)[number];

export interface DualTrial {
  cue: DualCue;
  color: DualColor;
  letter: DualLetter;
}

const WARM_COLORS: readonly DualColor[] = ['red', 'yellow'];
const VOWELS: readonly DualLetter[] = ['A', 'E'];

export function pick<T>(items: readonly T[], random: () => number): T {
  const item = items[Math.floor(random() * items.length)];
  if (item === undefined) throw new Error('pick from empty list');
  return item;
}

export function createTrial(random: () => number = Math.random): DualTrial {
  return {
    cue: pick(DUAL_CUES, random),
    color: pick(DUAL_COLORS, random),
    letter: pick(DUAL_LETTERS, random),
  };
}

// Color cue asks "is warm?", letter cue asks "is vowel?".
export function correctAnswer(trial: DualTrial): boolean {
  return trial.cue === 'color'
    ? WARM_COLORS.includes(trial.color)
    : VOWELS.includes(trial.letter);
}

export function scoreDual(trials: DualTrial[], answers: boolean[]): { correct: number; total: number } {
  let correct = 0;
  trials.forEach((trial, i) => {
    if (answers[i] === correctAnswer(trial)) correct += 1;
  });
  return { correct, total: trials.length };
}

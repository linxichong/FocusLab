export const NBACK_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'] as const;
export type NBackLetter = (typeof NBACK_LETTERS)[number];

export function createSequence(
  length: number,
  n: number,
  random: () => number = Math.random,
): NBackLetter[] {
  const sequence: NBackLetter[] = [];
  for (let i = 0; i < length; i++) {
    const useMatch = i >= n && random() < 0.3;
    if (useMatch) {
      sequence.push(sequence[i - n] as NBackLetter);
      continue;
    }
    const index = Math.min(Math.floor(random() * NBACK_LETTERS.length), NBACK_LETTERS.length - 1);
    sequence.push(NBACK_LETTERS[index] as NBackLetter);
  }
  return sequence;
}

export function isTarget(sequence: readonly NBackLetter[], index: number, n: number): boolean {
  return index >= n && sequence[index] === sequence[index - n];
}

export interface NBackScore {
  hits: number;
  misses: number;
  falseAlarms: number;
  correctRejections: number;
}

export function scoreResponses(
  sequence: readonly NBackLetter[],
  responses: readonly boolean[],
  n: number,
): NBackScore {
  const score: NBackScore = { hits: 0, misses: 0, falseAlarms: 0, correctRejections: 0 };
  sequence.forEach((_, i) => {
    const target = isTarget(sequence, i, n);
    const said = responses[i] ?? false;
    if (target && said) score.hits++;
    else if (target) score.misses++;
    else if (said) score.falseAlarms++;
    else score.correctRejections++;
  });
  return score;
}

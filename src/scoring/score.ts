import { DOSHAS, type Dosha } from "../content/schema";

export type Totals = Record<Dosha, number>;

export type DoshaType =
  | { kind: "single"; primary: Dosha }
  | { kind: "dual"; primary: Dosha; secondary: Dosha }
  | { kind: "tridoshic" };

export interface ScoreResult {
  totals: Totals;
  /** Whole-number percentages that always add up to 100. */
  percentages: Totals;
  type: DoshaType;
}

/** Points within which two totals count as balanced (spec section 3). */
export const BALANCE_MARGIN = 2;

/**
 * Scores a completed test. Each answer adds one point to its Dosha.
 * Rules, in order: Tridoshic if highest - lowest <= 2; Dual if the top two differ by <= 2
 * (higher first, ties in Vata, Pitta, Kapha order); otherwise Single.
 */
export function score(answers: readonly Dosha[]): ScoreResult {
  if (answers.length === 0) throw new Error("Cannot score an empty test");
  const totals: Totals = { vata: 0, pitta: 0, kapha: 0 };
  for (const answer of answers) totals[answer] += 1;

  // Stable sort keeps the Vata, Pitta, Kapha order for ties.
  const ranked = [...DOSHAS].sort((a, b) => totals[b] - totals[a]);
  const [first, second, third] = ranked as [Dosha, Dosha, Dosha];

  let type: DoshaType;
  if (totals[first] - totals[third] <= BALANCE_MARGIN) {
    type = { kind: "tridoshic" };
  } else if (totals[first] - totals[second] <= BALANCE_MARGIN) {
    type = { kind: "dual", primary: first, secondary: second };
  } else {
    type = { kind: "single", primary: first };
  }

  return { totals, percentages: toPercentages(totals, answers.length), type };
}

/** Largest-remainder rounding, so the three percentages always add up to 100. */
export function toPercentages(totals: Totals, count: number): Totals {
  const exact = DOSHAS.map((d) => ({ dosha: d, value: (totals[d] / count) * 100 }));
  const result: Totals = { vata: 0, pitta: 0, kapha: 0 };
  let used = 0;
  for (const { dosha, value } of exact) {
    result[dosha] = Math.floor(value);
    used += result[dosha];
  }
  const byRemainder = [...exact].sort(
    (a, b) => b.value - Math.floor(b.value) - (a.value - Math.floor(a.value)),
  );
  for (let i = 0; i < 100 - used; i++) {
    const next = byRemainder[i];
    if (next) result[next.dosha] += 1;
  }
  return result;
}

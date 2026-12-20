/**
 * Flesch-Kincaid grade level, a rough guide to how hard English text is to read.
 * A grade of 6 to 7 suits a 12-year-old. Syllables are estimated, so treat scores as a guide.
 */
export function syllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, "");
  if (w.length === 0) return 0;
  if (w.length <= 3) return 1;
  const trimmed = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, "").replace(/^y/, "");
  const groups = trimmed.match(/[aeiouy]{1,2}/g);
  return Math.max(1, groups?.length ?? 1);
}

export function fleschKincaidGrade(text: string): number {
  const sentences = text
    .split(/[.!?;:]+(?:\s|$)/)
    .map((s) => s.trim())
    .filter(Boolean);
  const words = text.match(/[A-Za-z][A-Za-z'-]*/g) ?? [];
  if (words.length === 0 || sentences.length === 0) return 0;
  const syllableCount = words.reduce((sum, w) => sum + syllables(w), 0);
  return 0.39 * (words.length / sentences.length) + 11.8 * (syllableCount / words.length) - 15.59;
}

/** Words in a text, for reading-time estimates. */
export const wordCount = (text: string) => (text.match(/[A-Za-z0-9][A-Za-z0-9'-]*/g) ?? []).length;

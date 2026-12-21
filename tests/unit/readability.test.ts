import { describe, expect, it } from "vitest";
import { content } from "../../src/content";
import { fleschKincaidGrade, syllables, wordCount } from "../../src/content/readability";
import { DOSHAS } from "../../src/content/schema";

/** Roughly a 12-year-old reading level (spec section 6, DOSHA-26). */
const MAX_TEEN_GRADE = 7;

const r = content.results;
const blocks = [...DOSHAS, "tridoshic"] as const;
const sentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

/** Every piece of text a Teen user can see. */
const teenText: Record<string, string> = {
  "welcome screen": content.site.welcome.paragraphs.join(" "),
  "test choice screen": [content.site.choose.heading, content.site.choose.under13]
    .map(sentence)
    .join(" "),
  "Teen questions": content.tests.teen.questions
    .flatMap((q) => [q.title, q.context, ...q.answers.map((a) => a.text)])
    .map(sentence)
    .join(" "),
  "What are Doshas?": r.intro.text,
  "Teen descriptions": Object.values(r.descriptions.teen).join(" "),
  "food and habit advice": blocks
    .map((b) => [r.advice[b].favour, r.advice[b].reduce, r.advice[b].habits].join(" "))
    .join(" "),
  "Teen tips": blocks.map((b) => r.advice[b].teenTips).join(" "),
  "seasonal line": r.advice.dualSeasonLine,
  disclaimer: `${r.disclaimer.all} ${r.disclaimer.teen}`,
  "privacy note": content.site.privacyNote,
  "footer disclaimer": content.site.footerDisclaimer,
};

describe("Teen reading level", () => {
  it("estimates syllables sensibly", () => {
    expect(syllables("cat")).toBe(1);
    expect(syllables("water")).toBe(2);
    expect(syllables("energy")).toBe(3);
  });

  for (const [name, text] of Object.entries(teenText)) {
    it(`${name} is at or below grade ${MAX_TEEN_GRADE}`, () => {
      expect(fleschKincaidGrade(text)).toBeLessThanOrEqual(MAX_TEEN_GRADE);
    });
  }
});

describe("time to a result", () => {
  // A careful reader at 200 words a minute, plus 5 seconds to decide on each answer
  // and 20 seconds for taps and page changes.
  const WORDS_PER_MINUTE = 200;
  for (const test of Object.values(content.tests)) {
    it(`${test.name} takes under 8 minutes`, () => {
      const words =
        wordCount(content.site.welcome.paragraphs.join(" ")) +
        wordCount(Object.values(content.site.choose).join(" ")) +
        test.questions.reduce(
          (sum, q) =>
            sum + wordCount([q.title, q.context, ...q.answers.map((a) => a.text)].join(" ")),
          0,
        );
      const seconds = (words / WORDS_PER_MINUTE) * 60 + test.questions.length * 5 + 20;
      expect(seconds).toBeLessThan(8 * 60);
    });
  }
});

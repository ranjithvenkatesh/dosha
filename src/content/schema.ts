import { z } from "zod";

/** The three Doshas, in the order used for ties and display. */
export const DOSHAS = ["vata", "pitta", "kapha"] as const;
export type Dosha = (typeof DOSHAS)[number];

export const QUESTION_COUNT = 18;

const text = z.string().trim().min(1);

/**
 * One question. `answers` has exactly one answer per Dosha, keyed by Dosha.
 * The key is never shown to the user.
 */
export const questionSchema = z.strictObject({
  title: text,
  answers: z.strictObject({ vata: text, pitta: text, kapha: text }),
});

export const testIdSchema = z.enum(["teen", "adult"]);
export type TestId = z.infer<typeof testIdSchema>;

export const testSchema = z.strictObject({
  id: testIdSchema,
  name: text,
  questions: z
    .array(questionSchema)
    .length(QUESTION_COUNT, `Each test must have exactly ${QUESTION_COUNT} questions`),
});
export type QuizTest = z.infer<typeof testSchema>;
export type Question = z.infer<typeof questionSchema>;

const perDosha = <T extends z.ZodType>(schema: T) =>
  z.strictObject({ vata: schema, pitta: schema, kapha: schema });

const descriptions = z.strictObject({
  vata: text,
  pitta: text,
  kapha: text,
  tridoshic: text,
});

const adviceBlock = z.strictObject({
  title: text,
  favour: text,
  reduce: text,
  habits: text,
  teenTips: text,
});

export const resultsSchema = z.strictObject({
  intro: z.strictObject({
    heading: text,
    text,
    table: perDosha(z.strictObject({ elements: text, inBalance: text, outOfBalance: text })),
  }),
  yourDosha: z.strictObject({
    heading: text,
    headlineSingle: text,
    headlineDual: text,
    headlineTridoshic: text,
  }),
  descriptions: z.strictObject({ teen: descriptions, adult: descriptions }),
  advice: z.strictObject({
    heading: text,
    vata: adviceBlock,
    pitta: adviceBlock,
    kapha: adviceBlock,
    tridoshic: adviceBlock,
    dualSeasonLine: text,
  }),
  disclaimer: z.strictObject({ heading: text, all: text, teen: text }),
  share: z.strictObject({ text }),
});
export type ResultsContent = z.infer<typeof resultsSchema>;

export const siteSchema = z.strictObject({
  title: text,
  welcome: z.strictObject({ heading: text, paragraphs: z.array(text).min(1), start: text }),
  choose: z.strictObject({
    heading: text,
    teen: text,
    adult: text,
    under13: text,
  }),
  privacyNote: text,
  footerDisclaimer: text,
});
export type SiteContent = z.infer<typeof siteSchema>;

export const DOSHA_NAMES: Record<Dosha, string> = {
  vata: "Vata",
  pitta: "Pitta",
  kapha: "Kapha",
};

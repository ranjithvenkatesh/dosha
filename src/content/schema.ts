import { z } from "zod";

/** The three Doshas, in the order used for ties and display. */
export const DOSHAS = ["vata", "pitta", "kapha"] as const;
export type Dosha = (typeof DOSHAS)[number];

export const QUESTION_COUNT = 18;

/** Answers per question: one per Dosha, plus a second answer for one of them. */
export const ANSWER_COUNT = 4;

/** How often each Dosha gets the extra answer in a test, so no Dosha is favoured. */
export const EXTRA_ANSWERS_PER_DOSHA = QUESTION_COUNT / DOSHAS.length;

const text = z.string().trim().min(1);

export const doshaSchema = z.enum(DOSHAS);

/** One answer. Its Dosha is never shown to the user. */
export const answerSchema = z.strictObject({ text, dosha: doshaSchema });

/** The Dosha that has two answers in a question. */
export const doubledDosha = (answers: readonly { dosha: Dosha }[]) =>
  DOSHAS.find((d) => answers.filter((a) => a.dosha === d).length > 1);

/**
 * One question: a title, a line of context to help people answer, and four answers.
 * Every Dosha has at least one answer, and one Dosha has two, so the answers cannot be
 * matched one-to-one with the Doshas.
 */
export const questionSchema = z.strictObject({
  title: text,
  context: text,
  answers: z
    .array(answerSchema)
    .length(ANSWER_COUNT, `Each question must have exactly ${ANSWER_COUNT} answers`)
    .superRefine((answers, ctx) => {
      for (const dosha of DOSHAS) {
        if (!answers.some((a) => a.dosha === dosha)) {
          ctx.addIssue({ code: "custom", message: `Needs at least one ${dosha} answer` });
        }
      }
    }),
});

export const testIdSchema = z.enum(["teen", "adult"]);
export type TestId = z.infer<typeof testIdSchema>;

export const testSchema = z.strictObject({
  id: testIdSchema,
  name: text,
  questions: z
    .array(questionSchema)
    .length(QUESTION_COUNT, `Each test must have exactly ${QUESTION_COUNT} questions`)
    .superRefine((questions, ctx) => {
      for (const dosha of DOSHAS) {
        const count = questions.filter((q) => doubledDosha(q.answers) === dosha).length;
        if (count !== EXTRA_ANSWERS_PER_DOSHA) {
          ctx.addIssue({
            code: "custom",
            message: `${dosha} must have the extra answer in exactly ${EXTRA_ANSWERS_PER_DOSHA} questions, not ${count}`,
          });
        }
      }
    }),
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

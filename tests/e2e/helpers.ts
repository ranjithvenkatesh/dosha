import { expect, type Page } from "@playwright/test";
import adult from "../../content/adult.json" with { type: "json" };
import teen from "../../content/teen.json" with { type: "json" };

export type Dosha = "vata" | "pitta" | "kapha";
export type TestId = "teen" | "adult";
export const tests = { teen, adult };

/** Answer list with the given number of Vata, Pitta and Kapha answers, mixed through the test. */
export function answerSet(v: number, p: number, k: number): Dosha[] {
  const list: Dosha[] = [];
  const left = { vata: v, pitta: p, kapha: k };
  while (list.length < v + p + k) {
    for (const d of ["pitta", "kapha", "vata"] as const) {
      if (left[d] > 0) {
        list.push(d);
        left[d] -= 1;
      }
    }
  }
  return list;
}

export async function startTest(page: Page, test: TestId) {
  await page.goto("./");
  await page.getByRole("button", { name: "Start" }).click();
  await page
    .getByRole("button", { name: test === "teen" ? /I am 13 to 17/ : /I am 18 or older/ })
    .click();
  await expect(page.getByText("Question 1 of 18")).toBeVisible();
}

/** Picks the answer for the given Dosha by its text; the page itself never says which Dosha it is. */
export async function choose(page: Page, test: TestId, index: number, dosha: Dosha) {
  const text = tests[test].questions[index]!.answers[dosha];
  await page.getByRole("radio", { name: text, exact: true }).check();
}

export async function answerAll(page: Page, test: TestId, answers: Dosha[]) {
  for (const [i, dosha] of answers.entries()) {
    await expect(page.getByText(`Question ${i + 1} of 18`)).toBeVisible();
    await choose(page, test, i, dosha);
    await page.getByRole("button", { name: i === 17 ? "See my result" : "Next" }).click();
  }
  await expect(page.getByRole("heading", { level: 1, name: /Your Dosha result/ })).toBeVisible();
}

export async function completeTest(page: Page, test: TestId, answers: Dosha[]) {
  await startTest(page, test);
  await answerAll(page, test, answers);
}

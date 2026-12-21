import { expect, test } from "@playwright/test";
import { toPercentages } from "../../src/scoring/score";
import {
  answerAll,
  answerText,
  answerSet,
  choose,
  completeTest,
  startTest,
  tests,
  type TestId,
} from "./helpers";

test("header shows the logo and title, footer shows the disclaimer", async ({ page }) => {
  await page.goto("./");
  await expect(page).toHaveTitle("Moss and Lichens Labs | Dosha Quiz");
  const brand = page.getByRole("banner").getByRole("button");
  await expect(brand).toHaveText("Moss and Lichens Labs | Dosha Quiz");
  const logo = brand.locator("img.logo");
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  const footer = page.getByRole("contentinfo");
  await expect(footer).toContainText("Teens: use them only together with a parent or guardian.");
  await expect(footer).toContainText("Adults: check with a doctor or dietician");
});

test("welcome screen explains the quiz", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1, name: "Discover your Dosha" })).toBeVisible();
  await expect(page.getByText(/about 7 minutes/)).toBeVisible();
  await expect(page.getByText(/not a medical diagnosis/)).toBeVisible();
  await page.getByRole("button", { name: "Start" }).click();
  await expect(page.getByRole("heading", { name: "Choose your test" })).toBeVisible();
  await expect(page.getByText(/Younger than 13\? This quiz is not designed for you/)).toBeVisible();
  await expect(page.getByRole("spinbutton")).toHaveCount(0); // no age asked for
});

test("progress bar, required answers and back navigation", async ({ page }) => {
  await startTest(page, "teen");
  const progress = page.getByRole("progressbar");
  await expect(progress).toHaveAttribute("aria-valuenow", "1");

  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByRole("alert")).toHaveText("Please choose an answer to continue.");
  await expect(page.getByText("Question 1 of 18")).toBeVisible();

  const order1 = await page
    .getByRole("radio")
    .evaluateAll((els) => els.map((e) => e.closest("label")!.textContent));
  await choose(page, "teen", 0, "pitta");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(page.getByText("Question 2 of 18")).toBeVisible();
  await expect(progress).toHaveAttribute("aria-valuenow", "2");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();

  await page.getByRole("button", { name: "Back" }).click();
  await expect(page.getByText("Question 1 of 18")).toBeVisible();
  const pitta = answerText("teen", 0, "pitta");
  await expect(page.getByRole("radio", { name: pitta })).toBeChecked();
  const order2 = await page
    .getByRole("radio")
    .evaluateAll((els) => els.map((e) => e.closest("label")!.textContent));
  expect(order2).toEqual(order1);
});

test("the Dosha behind an answer is never shown", async ({ page }) => {
  await startTest(page, "adult");
  for (let i = 0; i < 18; i++) {
    const html = (await page.locator("main").innerHTML()).toLowerCase();
    expect(html).not.toMatch(/vata|pitta|kapha/);
    await choose(page, "adult", i, "kapha");
    await page.getByRole("button", { name: i === 17 ? "See my result" : "Next" }).click();
  }
});

test("answer order is shuffled between runs", async ({ page }) => {
  const readOrders = async () => {
    const orders: string[] = [];
    for (let i = 0; i < 18; i++) {
      orders.push(
        (await page
          .getByRole("radio")
          .evaluateAll((els) =>
            els.map((e) => e.closest("label")!.textContent).join("|"),
          )) as string,
      );
      await choose(page, "teen", i, "vata");
      await page.getByRole("button", { name: i === 17 ? "See my result" : "Next" }).click();
    }
    return orders;
  };
  await startTest(page, "teen");
  const first = await readOrders();
  await page.getByRole("button", { name: "Retake" }).click();
  const second = await readOrders();
  expect(second).not.toEqual(first);
});

const cases: { name: string; answers: [number, number, number]; headline: RegExp }[] = [
  { name: "single", answers: [12, 4, 2], headline: /^You are mostly Vata$/ },
  { name: "dual", answers: [3, 8, 7], headline: /^You are Pitta-Kapha$/ },
  { name: "tridoshic", answers: [6, 6, 6], headline: /^You are Tridoshic/ },
];

for (const testId of ["teen", "adult"] as TestId[]) {
  for (const c of cases) {
    test(`${testId} test, ${c.name} result`, async ({ page }) => {
      await completeTest(page, testId, answerSet(...c.answers));
      const main = page.locator("main");

      await expect(main.getByRole("heading", { name: "What are Doshas?" })).toBeVisible();
      await expect(main.getByRole("table")).toContainText("Air and space");

      await expect(main.locator(".headline")).toHaveText(c.headline);
      const [vata, pitta, kapha] = c.answers;
      const pct = toPercentages({ vata, pitta, kapha }, 18);
      const label = `Vata ${pct.vata}%, Pitta ${pct.pitta}%, Kapha ${pct.kapha}%`;
      await expect(main.getByRole("img", { name: label })).toBeVisible();
      await expect(main.locator(".bar-legend")).toHaveText(label.replaceAll(", ", ""));

      const cards = main.locator(".advice-card h3");
      if (c.name === "single") await expect(cards).toHaveText([/^Vata/]);
      if (c.name === "dual") {
        await expect(cards).toHaveText([/^Pitta/, /^Kapha/]);
        await expect(main.getByText(/Lean on each one's advice in its season/)).toBeVisible();
      } else {
        await expect(main.getByText(/Lean on each one's advice/)).toHaveCount(0);
      }
      if (c.name === "tridoshic") await expect(cards).toHaveText([/^Tridoshic/]);

      const teenTips = main.getByText("Teen tips", { exact: true });
      const guardian = main.getByText("Talk to a parent or guardian before changing what you eat.");
      await expect(main.getByText(/It is not a medical diagnosis/)).toBeVisible();
      if (testId === "teen") {
        await expect(teenTips.first()).toBeVisible();
        await expect(guardian).toBeVisible();
      } else {
        await expect(teenTips).toHaveCount(0);
        await expect(guardian).toHaveCount(0);
      }
    });
  }
}

test("retake clears answers and switch test changes test", async ({ page }) => {
  // Three full runs of 18 questions: allow more than the default 30 s on slow emulated devices.
  test.setTimeout(90_000);
  await completeTest(page, "teen", answerSet(18, 0, 0));
  await page.getByRole("button", { name: "Retake" }).click();
  await expect(page.getByText("Question 1 of 18")).toBeVisible();
  await expect(page.getByRole("radio", { checked: true })).toHaveCount(0);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(tests.teen.questions[0]!.title);

  await answerAll(page, "teen", answerSet(0, 18, 0));
  await expect(page.locator(".headline")).toHaveText("You are mostly Pitta");
  await page.getByRole("button", { name: "Switch to the Adult test" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(tests.adult.questions[0]!.title);
  await answerAll(page, "adult", answerSet(0, 0, 18));
  await expect(page.locator(".headline")).toHaveText("You are mostly Kapha");
  await expect(page.getByRole("button", { name: "Switch to the Teen test" })).toBeVisible();
});

test("share sends only the type and the quiz URL", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { shared: unknown[] }).shared = [];
    Object.defineProperty(navigator, "share", {
      configurable: true,
      value: async (data: unknown) => {
        (window as unknown as { shared: unknown[] }).shared.push(data);
      },
    });
  });
  await completeTest(page, "adult", answerSet(8, 7, 3));
  await page.getByRole("button", { name: "Share" }).click();
  const shared = await page.evaluate(() => (window as unknown as { shared: unknown[] }).shared);
  const { origin, pathname } = new URL(page.url());
  expect(shared).toEqual([
    {
      title: "Moss and Lichens Labs | Dosha Quiz",
      text: "I'm Vata-Pitta! Find your Dosha with this quick quiz:",
      url: `${origin}${pathname}`,
    },
  ]);
});

test("share falls back to copying a link", async ({ page }) => {
  await page.addInitScript(() => {
    (window as unknown as { copied: string[] }).copied = [];
    Object.defineProperty(navigator, "share", { configurable: true, value: undefined });
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (t: string) => {
          (window as unknown as { copied: string[] }).copied.push(t);
        },
      },
    });
  });
  await completeTest(page, "teen", answerSet(6, 6, 6));
  await page.getByRole("button", { name: "Share" }).click();
  await expect(page.getByRole("status")).toHaveText(/Link copied/);
  const copied = await page.evaluate(() => (window as unknown as { copied: string[] }).copied);
  expect(copied).toHaveLength(1);
  expect(copied[0]).toMatch(
    /^I'm Tridoshic! Find your Dosha with this quick quiz: https?:\/\/[^ ]+\/$/,
  );
});

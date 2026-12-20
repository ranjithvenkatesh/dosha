import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { answerSet, choose, completeTest, startTest } from "./helpers";

const WCAG_AA = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"];

async function expectNoViolations(page: Page) {
  const results = await new AxeBuilder({ page }).withTags(WCAG_AA).analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.help} (${v.nodes.length})`)).toEqual([]);
}

test("welcome and test choice screens", async ({ page }) => {
  await page.goto("./");
  await expectNoViolations(page);
  await page.getByRole("button", { name: "Start" }).click();
  await expectNoViolations(page);
});

test("question screen, with and without the missing-answer error", async ({ page }) => {
  await startTest(page, "teen");
  await expectNoViolations(page);
  await page.getByRole("button", { name: "Next" }).click();
  await expectNoViolations(page);
  await choose(page, "teen", 0, "vata");
  await expectNoViolations(page);
});

for (const [name, set] of [
  ["single", answerSet(12, 4, 2)],
  ["dual", answerSet(8, 7, 3)],
  ["tridoshic", answerSet(6, 6, 6)],
] as const) {
  test(`result page, ${name}`, async ({ page }) => {
    await completeTest(page, "teen", [...set]);
    await expectNoViolations(page);
  });
}

test("the whole Teen test can be done with the keyboard only", async ({
  page,
  isMobile,
  browserName,
}) => {
  test.skip(!!isMobile, "keyboard check runs on desktop browsers");
  // Desktop Safari only tabs to buttons when "Press Tab to highlight each item" is on.
  test.skip(browserName === "webkit", "Safari tab order depends on a user setting");
  await page.goto("./");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await page.keyboard.press("Tab"); // focus starts on the heading, so Start is next
  await expect(page.getByRole("button", { name: "Start" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: "Choose your test" })).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("button", { name: /I am 13 to 17/ })).toBeFocused();
  await page.keyboard.press("Enter");

  for (let i = 1; i <= 18; i++) {
    await expect(page.getByText(`Question ${i} of 18`)).toBeVisible();
    // Focus starts on the question heading; Tab moves into the radio group.
    await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Space");
    await expect(page.getByRole("radio", { checked: true })).toHaveCount(1);
    await page.keyboard.press("Enter"); // submits the form: Next or See my result
  }
  await expect(page.getByRole("heading", { level: 1, name: /Your Dosha result/ })).toBeFocused();
});

test("percentage bar has text labels, not only colour", async ({ page }) => {
  await completeTest(page, "adult", answerSet(9, 6, 3));
  await expect(page.locator(".bar-legend")).toContainText("Vata 50%");
  await expect(page.locator(".bar-legend")).toContainText("Pitta 33%");
  await expect(page.locator(".bar-legend")).toContainText("Kapha 17%");
});

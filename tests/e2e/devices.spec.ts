import { expect, test, type Page } from "@playwright/test";
import { answerSet, completeTest, startTest } from "./helpers";

async function expectNoHorizontalScroll(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

/** Every button and answer option must be at least 44 by 44 CSS pixels. */
async function expectTapTargets(page: Page) {
  const targets = page.locator("main button:visible, main label.option:visible");
  const count = await targets.count();
  expect(count).toBeGreaterThan(0);
  for (let i = 0; i < count; i++) {
    const box = await targets.nth(i).boundingBox();
    expect(box, await targets.nth(i).innerText()).not.toBeNull();
    expect(box!.height).toBeGreaterThanOrEqual(44);
    expect(box!.width).toBeGreaterThanOrEqual(44);
  }
}

test("layout fits the screen and tap targets are large enough", async ({ page }) => {
  await page.goto("./");
  await expectNoHorizontalScroll(page);
  await expectTapTargets(page);
  await startTest(page, "teen");
  await expectNoHorizontalScroll(page);
  await expectTapTargets(page);
  await page.goto("./");
  await completeTest(page, "teen", answerSet(8, 7, 3));
  await expectNoHorizontalScroll(page);
  await expectTapTargets(page);
});

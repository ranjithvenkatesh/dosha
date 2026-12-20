import { expect, test } from "@playwright/test";
import { answerSet, completeTest } from "./helpers";

/** Counts pages in a PDF produced by Chromium. */
const pageCount = (pdf: Buffer) =>
  (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;

test.describe("one printed page", () => {
  test.skip(
    ({ browserName, isMobile }) => browserName !== "chromium" || !!isMobile,
    "PDF export is Chromium desktop only",
  );

  // The longest result: a dual type on the Teen test, with teen tips for both Doshas.
  for (const format of ["A4", "Letter"] as const) {
    test(`dual Teen result fits on one ${format} page`, async ({ page }) => {
      await completeTest(page, "teen", answerSet(8, 7, 3));
      await expect(page.locator(".advice-card")).toHaveCount(2);
      await page.emulateMedia({ media: "print" });
      await expect(page.getByRole("button", { name: "Retake" })).toBeHidden();
      await expect(page.getByText("Talk to a parent or guardian before changing")).toBeVisible();
      await expect(page.getByRole("banner").locator("img.logo")).toBeVisible();
      await expect(page.getByRole("contentinfo")).toBeVisible();
      const pdf = await page.pdf({ format, printBackground: true, preferCSSPageSize: true });
      expect(pageCount(pdf)).toBe(1);
    });
  }

  test("Print / Save PDF opens the print dialog", async ({ page }) => {
    await page.addInitScript(() => {
      (window as unknown as { printed: number }).printed = 0;
      window.print = () => {
        (window as unknown as { printed: number }).printed += 1;
      };
    });
    await completeTest(page, "adult", answerSet(6, 6, 6));
    await page.getByRole("button", { name: "Print / Save PDF" }).click();
    expect(await page.evaluate(() => (window as unknown as { printed: number }).printed)).toBe(1);
  });
});

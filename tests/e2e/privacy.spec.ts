import { expect, test } from "@playwright/test";
import { answerSet, completeTest } from "./helpers";

test("no data leaves the browser and nothing is stored", async ({ page, context, baseURL }) => {
  const origin = new URL(baseURL!).origin;
  const requests: { url: string; method: string }[] = [];
  page.on("request", (r) => requests.push({ url: r.url(), method: r.method() }));

  await completeTest(page, "teen", answerSet(8, 7, 3));
  await page.getByRole("button", { name: "Retake" }).click();

  // Only static files from the same server, and only GET requests (nothing is sent).
  for (const r of requests) {
    expect(new URL(r.url).origin, r.url).toBe(origin);
    expect(r.method, r.url).toBe("GET");
  }
  expect(requests.some((r) => /answer|score|vata|pitta|kapha/i.test(new URL(r.url).search))).toBe(
    false,
  );

  expect(await context.cookies()).toEqual([]);
  const storage = await page.evaluate(() => ({
    local: localStorage.length,
    session: sessionStorage.length,
  }));
  expect(storage).toEqual({ local: 0, session: 0 });
});

test("welcome screen has a privacy note", async ({ page }) => {
  await page.goto("./");
  await expect(page.getByRole("main")).toContainText("Your answers stay in this browser");
});

test("the Docker image sends a strict Content-Security-Policy", async ({ request }) => {
  test.skip(!process.env.BASE_URL, "only the nginx image sets headers; vite preview does not");
  const response = await request.get("./");
  const csp = response.headers()["content-security-policy"] ?? "";
  expect(csp).toContain("default-src 'self'");
  expect(csp).toContain("connect-src 'self'");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
  expect(response.headers()["referrer-policy"]).toBe("no-referrer");
});

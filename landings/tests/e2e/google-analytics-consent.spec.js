import { expect, test } from "@playwright/test";

const consentScriptMarker = "ga-consent-banner";

function executableLineCoverage(entries) {
  const scripts = entries.filter((entry) => entry.source.includes(consentScriptMarker));
  expect(scripts).toHaveLength(4);

  const executed = new Set();
  const executable = new Set();

  for (const script of scripts) {
    const ranges = script.functions.flatMap((fn) => fn.ranges);
    let offset = 0;
    for (const [index, line] of script.source.split("\n").entries()) {
      const length = line.length + 1;
      const code = line.trim();
      if (code && !code.startsWith("//")) {
        executable.add(index);
        const covering = ranges
          .filter((range) => range.startOffset <= offset && range.endOffset >= offset + line.length)
          .sort((left, right) => (left.endOffset - left.startOffset) - (right.endOffset - right.startOffset));
        if (covering.some((range) => range.count > 0)) executed.add(index);
      }
      offset += length;
    }
  }

  const percentage = (100 * executed.size) / executable.size;
  console.info(`executed inline Consent Mode script coverage: ${percentage.toFixed(1)}%`);
  expect(percentage, `executed inline Consent Mode script coverage: ${percentage.toFixed(1)}%`).toBeGreaterThanOrEqual(90);
}

async function openConsentPage(browser, { trace, blockStorage = false, failTrace = false } = {}) {
  const context = await browser.newContext();
  if (blockStorage) {
    await context.addInitScript(() => {
      Object.defineProperty(window, "localStorage", {
        configurable: true,
        get() {
          throw new DOMException("blocked", "SecurityError");
        },
      });
    });
  }

  const page = await context.newPage();
  await page.route("**/googletagmanager.com/**", (route) => route.abort());
  await page.route("**/cdn-cgi/trace", (route) => {
    if (failTrace) return route.abort();
    return route.fulfill({ body: trace });
  });
  await page.coverage.startJSCoverage({ reportAnonymousScripts: true });
  await page.goto("/");
  await page.waitForFunction(() => window.dataLayer?.length >= 4);
  return { context, page };
}

async function closeAndCollect(page, context, entries) {
  entries.push(...(await page.coverage.stopJSCoverage()));
  await context.close();
}

test("the built landing preserves regional Consent Mode behavior and its failure boundaries", async ({ browser }) => {
  const entries = [];

  {
    const { context, page } = await openConsentPage(browser, { trace: "loc=IE" });
    await expect(page.locator("#ga-consent-banner")).toBeVisible();
    await expect(page.locator("#ga-consent-banner")).toContainText("never for ads");
    await page.locator("#ga-accept").click();
    await expect(page.locator("#ga-consent-banner")).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("ga-consent"))).toBe("granted");
    await expect.poll(() => page.evaluate(() => window.dataLayer.at(-1)[2].analytics_storage)).toBe("granted");
    await closeAndCollect(page, context, entries);
  }

  {
    const { context, page } = await openConsentPage(browser, { trace: "loc=IE" });
    await expect(page.locator("#ga-consent-banner")).toBeVisible();
    await page.locator("#ga-decline").click();
    await expect(page.locator("#ga-consent-banner")).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => localStorage.getItem("ga-consent"))).toBe("denied");
    await closeAndCollect(page, context, entries);
  }

  {
    const { context, page } = await openConsentPage(browser, { trace: "loc=US", blockStorage: true });
    await expect(page.locator("#ga-consent-banner")).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.dataLayer.some((entry) => entry[0] === "config"))).toBe(true);
    await closeAndCollect(page, context, entries);
  }

  {
    const { context, page } = await openConsentPage(browser, { failTrace: true });
    await expect(page.locator("#ga-consent-banner")).toHaveCount(0);
    await expect.poll(() => page.evaluate(() => window.dataLayer.some((entry) => entry[0] === "config"))).toBe(true);
    await closeAndCollect(page, context, entries);
  }

  executableLineCoverage(entries);
});

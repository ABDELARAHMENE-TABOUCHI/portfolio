import { chromium, firefox, webkit } from "playwright";
import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
for (const engine of [chromium, firefox, webkit]) {
  const browser = await engine.launch(
    engine === chromium ? { channel: "chrome" } : {},
  );
  try {
    const page = await browser.newPage({ reducedMotion: "reduce" });
    page.setDefaultTimeout(6000);
    page.on("pageerror", (err) => console.log(err.message.slice(0, 110)));
    await page.goto(
      process.argv[2] || pathToFileURL("dist/Circuit-IA.html").href,
    );
    await page.locator(".day-switch").click();
    for (const width of [320, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      await page.locator(".views button").getByText("Application").click();
      await page.locator(".shots div button").last().click();
      await page.locator(".shots>button").click();
      await page
        .locator(".shots dialog[open] img")
        .evaluate((el) => el.decode());
      await page.keyboard.press("Escape");
      await page.locator(".views button").getByText("Architecture").click();
      assert.equal(await page.locator(".exhibit li").count(), 4);
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
      if (engine === chromium && width === 390)
        for (const name of ["projets", "competences", "parcours"]) {
          await page
            .locator("#" + name)
            .evaluate((e) => e.scrollIntoView({ behavior: "instant" }));
          await page.waitForTimeout(180);
          await page.screenshot({ path: "dist/" + name + "day.jpg" });
        }
    }
    console.log(engine.name(), "OK");
  } finally {
    await browser.close();
  }
}

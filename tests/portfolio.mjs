import { chromium } from "playwright";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  headless: true,
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
    "--enable-unsafe-swiftshader",
  ],
});
const url =
  process.argv[2] || pathToFileURL(resolve("dist/Circuit-IA.html")).href;
const errors = [];
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  page.setDefaultTimeout(6500);
  page.on("pageerror", (e) => {
    console.error(e.message.slice(0, 240));
    errors.push(e);
  });
  page.on("console", (m) => {
    if (m.type() === "error") {
      errors.push(m.text().slice(0, 150));
      console.error(m.text().slice(0, 150));
    }
  });
  const b = (name) => page.getByRole("button", { name, exact: true });
  const shot = async (name) => {
    await page.waitForTimeout(800);
    await page.screenshot({ path: "dist/" + name + ".jpg", quality: 90 });
  };
  await page.goto(url);
  await page.waitForSelector(".hero h1");
  await page.waitForTimeout(2450);
  await shot("front");
  if (await page.locator(".view3d").count()) {
    await page.locator(".view3d").click();
    await shot("three");
    await page.locator(".view3d").click();
  } else console.log("Canvas fallback");
  await b("Mode recruteur").click();
  assert(await page.getByRole("dialog").isVisible());
  await page.keyboard.press("Escape");
  await b("Interroger l’assistant").click();
  await b("Quel résultat avec BERT ?").click();
  assert((await page.getByRole("dialog").innerText()).includes("74,83"));
  await page.keyboard.press("Escape");
  await b("Galerie plein écran").click();
  await page.keyboard.press("ArrowRight");
  await shot("gallery");
  assert(
    (await page.locator("dialog.cinema").innerText()).includes("EmotiVision"),
  );
  await page.keyboard.press("Escape");
  await page.getByRole("link", { name: "Labo IA" }).click();
  await shot("race");
  await b("Entraîner").click();
  await page.locator(".readout").getByText(/G30 ·/).waitFor({ timeout: 12000 });
  await b("Piloter").click();
  await page.keyboard.down("ArrowUp");
  await page.waitForTimeout(3000);
  await page.keyboard.up("ArrowUp");
  console.log("race", await page.locator(".race-time").innerText());
  await b("Quitter").click();
  await b("Plus").click();
  await b("Chiffres").click();
  await page.locator(".hand canvas").scrollIntoViewIfNeeded();
  await page.waitForTimeout(750);
  const rect = await page.locator(".hand canvas").boundingBox();
  const line = (x, y) =>
    page.mouse.move(rect.x + rect.width * x, rect.y + rect.height * y, {
      steps: 9,
    });
  await line(0.21, 0.2);
  await page.mouse.down();
  await line(0.79, 0.2);
  await line(0.4, 0.82);
  await page.mouse.up();
  assert.equal(await page.locator(".hand strong").innerText(), "7");
  console.log("7 prediction", await page.locator(".hand strong").innerText());
  await b("SVM").click();
  await page.locator(".plot").click();
  assert.equal(await page.locator("[data-i]").count(), 13);
  await b("Caméra").click();
  await b("Activer la caméra").click();
  await page.waitForTimeout(2700);
  console.log("fake camera", await page.locator(".camera-readout").innerText());
  await b("Couper la caméra").click();
  await b("Switch to English").click();
  await b("Search").click();
  await page.locator(".ranking").waitFor();
  console.log(
    "English excerpts",
    (await page.locator("main").innerText())
      .split("\n")
      .filter((s) =>
        /[àâéêèîçôù]|Classement|Prêt|Projets|Projet |Mots|Voir |Mon parcours/.test(
          s,
        ),
      )
      .slice(0, 20),
  );
  for (const width of [320, 375, 390, 530, 558, 650, 768, 900, 1100, 1280]) {
    await page.setViewportSize({ width, height: 810 });
    await page.waitForTimeout(180);
    const issue = await page.evaluate(() => {
      const overflow = [
        ...document.querySelectorAll(
          ".bar,.intro h1,.categories,.skill-head,.hero-line,.project-tabs button,.skill-menu button",
        ),
      ]
        .filter((e) => e.scrollWidth > e.clientWidth + 3)
        .map((e) => e.className + " " + e.scrollWidth + "/" + e.clientWidth);
      return { overflow, page: document.body.scrollWidth > innerWidth + 1 };
    });
    if (issue.page || issue.overflow.length) console.log(width, issue);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole("link", { name: "Return home" }).click();
  await shot("mobile");
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await page.locator(".hero").waitFor();
  assert.equal(await page.locator(".launch-screen").count(), 0);
  assert.equal(errors.length, 0);
  const fallback = await browser.newPage({
    viewport: { width: 360, height: 780 },
    reducedMotion: "reduce",
  });
  await fallback.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (k, ...args) {
      return k === "webgl2" ? null : get.call(this, k, ...args);
    };
  });
  await fallback.goto(url);
  await fallback
    .getByRole("button", { name: "Explorer", exact: true })
    .click({ timeout: 5500 });
  await fallback
    .getByRole("group", { name: "Accès rapide aux projets IA" })
    .getByText("NeuroMed AI")
    .click({ timeout: 3000 });
  await fallback.locator(".project-text article").waitFor({ timeout: 3000 });
  assert.equal(await fallback.locator(".view3d").count(), 0);
  const touch = await browser.newPage({
    viewport: { width: 375, height: 790 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: "reduce",
  });
  await touch.goto(url);
  await touch
    .getByRole("button", { name: "Défier mon IA" })
    .tap({ timeout: 4500 });
  await touch
    .getByRole("button", { name: "Piloter", exact: true })
    .tap({ timeout: 4000 });
  await touch.waitForTimeout(2600);
  assert.equal(await touch.locator(".pedals button").count(), 4);
  console.log(
    "Mobile race",
    await touch.locator(".race-time").innerText(),
    await touch.locator(".pedals").boundingBox(),
  );
  await touch.screenshot({ path: "dist/drive.jpg" });
  await touch.close();
  await fallback.close();
  console.log("OK");
} finally {
  await browser.close();
}

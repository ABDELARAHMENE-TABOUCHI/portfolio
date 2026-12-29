import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";

const url =
  process.argv[2] || pathToFileURL(resolve("dist/Circuit-IA.html")).href;
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const widths = [
  [320, 568],
  [360, 800],
  [375, 667],
  [390, 844],
  [430, 932],
  [555, 820],
  [568, 320],
  [667, 375],
  [740, 360],
  [760, 1024],
  [768, 1024],
  [800, 1280],
  [801, 600],
  [844, 390],
  [900, 620],
  [940, 1170],
  [1024, 768],
  [1024, 1366],
  [1101, 800],
  [1120, 740],
  [1280, 720],
  [1366, 768],
  [1440, 900],
  [1536, 864],
  [1600, 900],
  [1903, 851],
  [1920, 1080],
  [2560, 1440],
  [3440, 1440],
];
try {
  const p = await browser.newPage({ reducedMotion: "reduce" });
  const problems = [];
  p.on("pageerror", (e) => problems.push(e.message));
  p.setDefaultTimeout(4800);
  await p.goto(url);
  await p.locator(".project-tabs button").first().waitFor();
  await p.evaluate(() => document.fonts.ready);
  const inspect = async (lang, stage) => {
    const errors = await p.evaluate(() => {
      const errs = [];
      const check = (s) =>
        document.querySelectorAll(s).forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (!rect.width || !rect.height) return;
          const title =
            el.className ||
            el.getAttribute("aria-label") ||
            el.textContent.slice(0, 24);
          if (rect.right > innerWidth + 1 || rect.left < -1)
            errs.push(String(title) + " outside viewport");
          if (el.scrollWidth - el.clientWidth > 2)
            errs.push(
              String(title) + " overflow " + (el.scrollWidth - el.clientWidth),
            );
        });
      if (document.documentElement.scrollWidth > innerWidth)
        errs.push("page overflow");
      check(
        ".hero-results,.navbar .bar,.bar a,.bar button,.hero-line,.section-top,.project-text h3,.project-tabs button,.showcase-bar,.steps,.steps button,.demo-tabs,.lab-buttons,.readout,.skill-menu button,.tool-grid,.skill-info,.end,.cinema-frame,.cinema-nav,.feature h2,.project-actions,.sheet,.filter-line,.hero-buttons,.project-text article,.lab-copy,.timeline,.contact .inner",
      );
      const width = document.querySelector(".project-stage")?.clientWidth;
      if (width && width < innerWidth * 0.89) errs.push("narrow gallery");
      const spans = document.querySelectorAll(".intro h1 span");
      const edge = Math.max(
        ...[...spans].map((el) => el.getBoundingClientRect().right),
      );
      if (edge > innerWidth) errs.push("name too wide");
      const bar = document.querySelector(".bar").getBoundingClientRect();
      if (
        document.querySelector(".contact-btn").getBoundingClientRect().right >
        bar.right + 1
      )
        errs.push("header too wide");
      return errs;
    });
    if (errors.length)
      problems.push([lang, p.viewportSize().width, stage, ...errors]);
  };
  for (const lang of ["FR", "EN"]) {
    if (lang === "EN") {
      await p.locator(".project-tabs button").first().click();
      await p.locator(".translate").click();
    }
    assert.equal(await p.locator(".project-tabs button").count(), 3);
    assert.equal(await p.locator(".hero-results button").count(), 2);
    assert.equal(await p.locator(".demo-tabs button[aria-pressed]").count(), 3);
    for (const [width, height] of widths) {
      await p.setViewportSize({ width, height });
      await inspect(lang, "home");
    }
    await p.locator(".hero-results button").nth(1).click();
    assert.match(
      await p.locator(".project-text h3").innerText(),
      /EmotiVision/,
    );
    await p.locator(".project-tabs button").nth(2).click();
    assert.match(await p.locator(".project-text h3").innerText(), /SVM/);
    const download = p.waitForEvent("download");
    await p.locator(".hero-buttons .cta").click();
    const cv = await download;
    assert.equal(cv.suggestedFilename(), "Abdelrahmene-Tabouchi-CV-EN.pdf");
    assert.equal(await cv.failure(), null);
    await p.locator(".filter-line .categories button").nth(1).click();
    assert.equal(await p.locator(".project-tabs button").count(), 7);
    for (const [width, height] of [
      [320, 568],
      [390, 844],
      [768, 1024],
      [844, 390],
      [1366, 768],
      [1903, 851],
    ]) {
      await p.setViewportSize({ width, height });
      if (width <= 800) {
        await p.locator(".mobile-menu").click();
        assert.equal(await p.locator("nav.open a:visible").count(), 5);
        await p.keyboard.press("Escape");
      }
      await p.locator(".project-tabs button").nth(4).click();
      await inspect(lang, "project");
      await p.locator(".fullscreen").click();
      await inspect(lang, "cinema");
      await p.keyboard.press("Escape");
      await p.locator(".project-text .outline").click();
      await inspect(lang, "detail");
      await p.keyboard.press("Escape");
    }
  }
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [844, 390],
    [1024, 768],
  ]) {
    await p.setViewportSize({ width, height });
    await p.locator(".racing .lab-buttons .cta").click();
    await p.locator(".pedals").waitFor();
    await p.evaluate(
      () =>
        new Promise((done) =>
          requestAnimationFrame(() => requestAnimationFrame(() => done())),
        ),
    );
    const track = await p.locator(".racetrack .solver").boundingBox();
    const controls = await p.locator(".pedals").boundingBox();
    const nav = await p.locator(".navbar").boundingBox();
    if (
      track.y < nav.height - 2 ||
      controls.y + controls.height > height + 1 ||
      track.height < 100
    )
      problems.push(["race", width, track, controls, nav.height]);
    await p.getByRole("button", { name: "Exit", exact: true }).click();
  }
  const tabs = p.locator(".project-tabs button");
  await tabs.nth(1).click();
  await p.keyboard.press("ArrowRight");
  assert.equal(await tabs.nth(2).getAttribute("aria-pressed"), "true");
  await p
    .getByRole("button", { name: "Optimization", exact: true })
    .first()
    .click();
  assert.equal(await tabs.count(), 1);
  assert.equal(await p.locator(".next-name").count(), 0);
  console.log(
    "Responsive",
    widths.length,
    "sizes in FR and EN",
    JSON.stringify(problems),
  );
  assert.equal(problems.length, 0);
} finally {
  await browser.close();
}

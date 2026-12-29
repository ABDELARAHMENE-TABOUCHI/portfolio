import { chromium } from "playwright";
import assert from "node:assert/strict";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const b = await chromium.launch({
  channel: "chrome",
  args: [
    "--use-fake-device-for-media-stream",
    "--use-fake-ui-for-media-stream",
    "--enable-unsafe-swiftshader",
  ],
});
try {
  const p = await b.newPage({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  p.setDefaultTimeout(8000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  await p.goto(
    process.argv[2] || pathToFileURL(resolve("dist/Circuit-IA.html")).href,
  );
  const btn = (name) => p.getByRole("button", { name, exact: true });
  assert.equal(
    await p.locator('.contact a[href*="linkedin"]').getAttribute("href"),
    "https://www.linkedin.com/in/abdelrahmene-tabouchi/",
  );
  await btn("Caméra").click();
  const input = p.locator("input[type=file]");
  const sample = "node_modules/@vladmandic/face-api/demo/sample1.jpg";
  const requests = [];
  p.on("request", (r) => {
    if (r.method() !== "GET") requests.push(r.url());
  });
  const chooser = p.waitForEvent("filechooser");
  await btn("Importer une photo").click();
  await (await chooser).setFiles(sample);
  await p.locator(".camera .score").first().waitFor();
  assert.equal(await p.locator(".camera .score").count(), 3);
  assert(
    await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth),
  );
  await input.setInputFiles("public/circuit-ia.png");
  await p.getByText(/Aucun visage détecté/).waitFor();
  await btn("Retirer la photo").click();
  await input.setInputFiles({
    name: "bad.jpg",
    mimeType: "image/jpeg",
    buffer: Buffer.from("invalid"),
  });
  await p.getByText(/Photo illisible/).waitFor();
  await p.setViewportSize({ width: 1366, height: 768 });
  await btn("Activer la caméra").click();
  await p.waitForFunction(
    () => document.querySelector(".camera video")?.readyState >= 2,
  );
  await input.setInputFiles(sample);
  await p.locator(".camera .score").first().waitFor();
  assert(
    await p.evaluate(() => !document.querySelector(".camera video").srcObject),
  );
  await btn("Switch to English").click();
  await btn("Remove photo").click();
  await btn("Upload a photo").waitFor();
  assert.deepEqual(errors, []);
  assert.deepEqual(requests, []);
  console.log(
    "LinkedIn, portrait scores, no face, invalid file, camera switch, remove, EN and FR OK",
  );
} finally {
  await b.close();
}

import { build } from "esbuild";
import { chromium } from "playwright";
import { writeFile, readFile, mkdir } from "node:fs/promises";
import { resolve } from "node:path";
import { pathToFileURL } from "node:url";
const { outputFiles } = await build({
  entryPoints: ["scripts/video-entry.js"],
  write: false,
  bundle: true,
  minify: true,
});
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  await mkdir("dist", { recursive: true });
  const p = await browser.newPage();
  const data = [];
  await p.exposeFunction("chunk", (part) =>
    data.push(Buffer.from(part, "base64")),
  );
  await p.exposeFunction("saveStill", (i, img) =>
    writeFile(
      "dist/frame" + i + ".jpg",
      Buffer.from(img.split(",")[1], "base64"),
    ),
  );
  await writeFile(
    "dist/studio.html",
    '<!doctype html><meta charset="utf-8"><style>@font-face{font-family:Inter;font-weight:100 900;src:url(data:font/woff2;base64,' +
      (
        await readFile(
          "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
        )
      ).toString("base64") +
      ")}</style>",
  );
  await p.goto(pathToFileURL(resolve("dist/studio.html")).href);
  await p.addScriptTag({ content: outputFiles[0].text });
  await p.evaluate(async () => {
    await document.fonts.load("800 80px Inter");
    await window.exportVideo();
  });
  const file = Buffer.concat(data);
  await writeFile("dist/Circuit-IA-LinkedIn.mp4", file);
  const info = await p.evaluate(async () => {
    const video = document.createElement("video");
    video.src = "Circuit-IA-LinkedIn.mp4";
    await new Promise((resolve, reject) => {
      video.onloadedmetadata = resolve;
      video.onerror = reject;
    });
    const meta = [video.videoWidth, video.videoHeight, video.duration];
    for (const time of [0.12, 7.4, 13, 19.7])
      await new Promise((resolve, reject) => {
        video.onseeked = resolve;
        video.onerror = reject;
        video.currentTime = time;
      });
    return meta;
  });
  console.log("MP4", file.length, info);
} finally {
  await browser.close();
}

import { build } from "esbuild";
import { mkdir, readFile, writeFile } from "node:fs/promises";

const embedded = async (file, type) =>
  "data:" + type + ";base64," + (await readFile(file)).toString("base64");
const cv = await embedded("public/CV.pdf", "application/pdf");
const font = await embedded(
  "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2",
  "font/woff2",
);
const mark = await embedded("public/at.svg", "image/svg+xml");
const shots = Object.fromEntries(
  await Promise.all(
    ["analysis-studio", "entity-explorer", "analytics", "live-camera"].map(
      async (name) => [
        name,
        await embedded("public/screens/" + name + ".png", "image/png"),
      ],
    ),
  ),
);
const css =
  (await readFile("app/globals.css", "utf8")) +
  (await readFile("app/ultimate.css", "utf8")) +
  (await readFile("app/pro.css", "utf8")) +
  (await readFile("app/day.css", "utf8"));
const license = await readFile(
  "node_modules/@fontsource-variable/inter/LICENSE",
  "utf8",
);
const { outputFiles } = await build({
  stdin: {
    contents:
      "import {createRoot} from 'react-dom/client';import Home from './app/page';createRoot(document.getElementById('root')).render(<Home/>);",
    loader: "tsx",
    resolveDir: process.cwd(),
  },
  bundle: true,
  jsx: "automatic",
  platform: "browser",
  write: false,
  minify: true,
  target: "es2020",
  legalComments: "inline",
  define: {
    "process.env.NEXT_PUBLIC_SHOTS": JSON.stringify(JSON.stringify(shots)),
    "process.env.NODE_ENV": JSON.stringify("production"),
    "process.env.NEXT_PUBLIC_CV_PATH": JSON.stringify(cv),
  },
});
const meshLicense = await readFile("public/mediapipe-license.txt", "utf8");
const html = [
  '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">',
  "<!-- " + meshLicense.replaceAll("--", "- -") + " -->",
  '<title>Abdelrahmene Tabouchi | Intelligence artificielle</title><meta name="theme-color" content="#090a0d">',
  '<link rel="icon" href="' + mark + '"><style>/* ' + license + " */",
  '@font-face{font-family:"Inter Variable";font-weight:100 900;font-display:swap;src:url(' +
    font +
    ') format("woff2")}',
  css,
  '</style></head><body><div id="root"></div><script>',
  (await readFile("public/vision.js", "utf8")).replace(
    /<\/script/gi,
    "<\\/script",
  ),
  "\n",
  outputFiles[0].text.replace(/<\/script/gi, "<\\/script"),
  "</script></body></html>",
].join("\n");
await mkdir("dist", { recursive: true });
await writeFile("dist/Circuit-IA.html", html);
console.log("dist/Circuit-IA.html");

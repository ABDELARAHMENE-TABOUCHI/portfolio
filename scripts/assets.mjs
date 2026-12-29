import { readFileSync, writeFileSync } from "node:fs";
import * as icons from "simple-icons";
const base = "node_modules/@vladmandic/face-api/";
const model = (name) => [
  JSON.parse(readFileSync(base + "model/" + name + "-weights_manifest.json"))[0]
    .weights,
  readFileSync(base + "model/" + name + ".bin").toString("base64"),
];
const payload = {
  tinyFaceDetector: model("tiny_face_detector_model"),
  faceExpressionNet: model("face_expression_model"),
};
writeFileSync(
  "public/vision.js",
  readFileSync(base + "dist/face-api.js", "utf8") +
    '\n;window.loadFaces=async()=>{await faceapi.tf.setBackend("cpu");for(const [net,[layout,b64]] of Object.entries(' +
    JSON.stringify(payload) +
    ")){const arr=Uint8Array.from(atob(b64),s=>s.charCodeAt(0));faceapi.nets[net].loadFromWeightMap(faceapi.tf.io.decodeWeights(arr.buffer,layout))}return faceapi};",
);
const brands = {};
for (const name of "PyTorch TensorFlow Keras HuggingFace Scikit-learn OpenCV NumPy Pandas MySQL MongoDB Firebase FastAPI Flask Node.js Express Flutter Git GitHub Colab Python C C++ JavaScript Dart Unity".split(
  " ",
)) {
  const slug = name.toLowerCase().replaceAll("+", "plus").replace(/[-.]/g, "");
  const icon =
    icons[
      Object.keys(icons).find(
        (k) =>
          k.toLowerCase() === "si" + (slug === "colab" ? "googlecolab" : slug),
      )
    ];
  if (icon) brands[name] = icon.path;
}
writeFileSync("app/brands.json", JSON.stringify(brands));
writeFileSync(
  "public/credits.txt",
  [
    "@vladmandic/face-api",
    "three",
    "simple-icons",
    "mnist",
    "@fontsource-variable/inter",
  ]
    .map(
      (pkg) =>
        pkg +
        "\n" +
        readFileSync(
          "node_modules/" +
            pkg +
            "/LICENSE" +
            (pkg === "simple-icons" ? ".md" : ""),
          "utf8",
        ),
    )
    .join("\n\n"),
);

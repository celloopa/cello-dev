// /explorations is a drop folder: a piece is one .md in src/content/explorations/ and its files in
// public/explorations/. This fails the build when a file a piece names is missing, a clip is over
// VIDEO_LIMIT, or an image is over the page budget's per-image cap (scripts/page-budget.mjs).
import fs from "node:fs";
import path from "node:path";

const VIDEO_LIMIT = 4_000_000, // a few seconds of screen capture is well under 1 MB; 4 MB leaves room for a longer loop
  IMAGE_LIMIT = 200_000;
const content = path.resolve("src/content/explorations"),
  media = path.resolve("public/explorations");
const failures = [];

for (const file of fs.existsSync(media) ? fs.readdirSync(media) : []) {
  const size = fs.statSync(path.join(media, file)).size;
  if (/\.(?:mp4|webm)$/i.test(file) && size > VIDEO_LIMIT)
    failures.push(`public/explorations/${file}: video ${size} > ${VIDEO_LIMIT} bytes`);
  if (/\.(?:webp|png|jpe?g|avif|gif)$/i.test(file) && size > IMAGE_LIMIT)
    failures.push(`public/explorations/${file}: image ${size} > ${IMAGE_LIMIT} bytes`);
}

const pieces = fs.existsSync(content) ? fs.readdirSync(content).filter((f) => f.endsWith(".md")) : [];
for (const file of pieces) {
  const text = fs.readFileSync(path.join(content, file), "utf8");
  for (const [, key, value] of text.matchAll(/^(media|poster):\s*["']?([^"'\n]+?)["']?\s*$/gm))
    if (!fs.existsSync(path.join("public", value)))
      failures.push(`src/content/explorations/${file}: ${key} ${value} is not in public/`);
}

if (failures.length) {
  console.error(failures.join("\n"));
  process.exitCode = 1;
} else console.log(`[explorations] ${pieces.length} pieces; clips ≤ ${VIDEO_LIMIT} bytes, images ≤ ${IMAGE_LIMIT} bytes`);

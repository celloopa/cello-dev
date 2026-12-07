// Bound existing non-scene raster delivery without changing content or source artwork. This
// runs on Astro's output: copied public originals remain available, only fetched URLs change.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
const require = createRequire(
  createRequire(import.meta.url).resolve("astro/package.json"),
);
const sharp = require("sharp");
const dist = path.resolve("dist");
const files = (dir) =>
  fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory()
        ? files(path.join(dir, e.name))
        : [path.join(dir, e.name)],
    );
const textFiles = files(dist).filter((f) => /\.(?:html|css)$/.test(f));
const replacements = new Map();
for (const file of textFiles) {
  const text = fs.readFileSync(file, "utf8");
  for (const match of text.matchAll(
    /(?:src=["']|url\(["']?)(\/images\/[^"'\s)<>]+\.(?:webp|png|jpe?g))/g,
  )) {
    const src = match[1];
    if (replacements.has(src) || !fs.existsSync(path.join(dist, src))) continue;
    if (fs.statSync(path.join(dist, src)).size <= 200_000) continue;
    const out = src.replace(/\.[^.]+$/, "-delivery.webp");
    let quality = 95,
      data;
    do {
      let image = sharp(path.join(dist, src));
      // This repeating texture is displayed as a 512px tile in animations.css.
      if (src === "/images/noise-mosaic.webp") image = image.resize(512, 512);
      data = await image.webp({ quality, effort: 5 }).toBuffer();
      quality -= 5;
    } while (data.length > 195_000 && quality >= 40);
    if (data.length > 195_000)
      throw new Error(`${src}: unable to meet delivery budget`);
    fs.writeFileSync(path.join(dist, out), data);
    replacements.set(src, out);
    console.log(`[images] ${src} → ${out}: ${data.length} bytes`);
  }
}
for (const file of textFiles) {
  let text = fs.readFileSync(file, "utf8");
  for (const [src, out] of replacements) text = text.replaceAll(src, out);
  fs.writeFileSync(file, text);
}

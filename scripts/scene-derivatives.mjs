// Small, flattened copies of the scene art for the pages that show a place as a picture rather
// than as the live Scene (landscape build S3), plus the /card artifacts. Run after a scene's
// layers change; the outputs are committed.
//
//   pnpm scenes:derive [--stills-only]
//
// For every scene in src/data/scene-library.json:
//   public/scenes/<id>/swatch.webp      480×320, the layers flattened back → front (the
//                                       SceneSelector swatch on /projects and /blog)
//   public/scenes/<id>/read.webp        the layers flattened at half size: the still that reading
//                                       and index pages paint first, under the focus blur
//   public/scenes/<id>/still.webp       sharp complete first paint, before hidden cuts load
//   public/scenes/<id>/still-mobile.*   optional phone composite and source-crop recipe for
//                                       independently anchored foreground (Mirror Lake)
// For every scene a case study is paired with (src/data/scene-pairings.json `projects`):
//   public/scenes/<id>/flat.webp        the flattened scene at its web size (desktop /card
//                                       panel, /projects preview)
//   public/scenes/<id>/flat-tall.webp   a portrait crop around the catalog's mobile center
//                                       (phone /card panel)
// And the /card artifacts (demo personas only, D3), 16:10 crops at 960×600:
//   public/images/card/<slug>.webp
//
// sharp comes from Astro's own dependency tree (no new dependency).
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const req = createRequire(createRequire(import.meta.url).resolve("astro/package.json"));
const sharp = req("sharp");
const pub = (p) => path.join(root, "public", p);
const library = JSON.parse(fs.readFileSync(path.join(root, "src/data/scene-library.json"), "utf8"));
const pairings = JSON.parse(fs.readFileSync(path.join(root, "src/data/scene-pairings.json"), "utf8"));
const framing = JSON.parse(fs.readFileSync(path.join(root, "src/data/scene-framing.json"), "utf8"));
const responsiveOnly = process.argv.includes("--responsive-only");
const stillsOnly = process.argv.includes("--stills-only");
const paired = new Set(Object.values(pairings.projects));
const kb = (f) => `${(fs.statSync(f).size / 1024).toFixed(1)} KB`;

// The /card artifacts: [source, crop of the source before the 16:10 cover crop (or null)].
const ARTIFACTS = {
  "asheville-dispensary": ["/images/projects/ad-assets/ad-assets-thumbnail.png", null],
  ghosted: ["/images/projects/ghosted/v3/board.webp", null],
  vegavengers: ["/images/projects/veg-avengers-thumbnail.png", null],
  daybreak: ["/images/projects/daybreak/hero.webp", null],
};

async function flatten(id) {
  const man = JSON.parse(fs.readFileSync(pub(`scenes/${id}/scene.json`), "utf8"));
  const [base, ...rest] = man.layers;
  const meta = await sharp(pub(base.src)).metadata();
  const buf = await sharp(pub(base.src))
    .composite(rest.map((l) => ({ input: pub(l.src) })))
    .png()
    .toBuffer();
  return { buf, width: meta.width, height: meta.height };
}

for (const entry of library.scenes) {
  const { id } = entry;
  if (responsiveOnly) { await responsive(entry); continue; }
  const { buf, width, height } = await flatten(id);
  // A single complete image cannot expose sky through a still-downloading lake plane.
  const still = pub(`scenes/${id}/still.webp`);
  await sharp(buf).webp({ quality: 95 }).toFile(still);
  const cfg = framing[id] ?? {};
  if (cfg.mobileLayer && Object.keys(cfg.mobileLayer).length) {
    // One portrait window, flattened from the SAME cuts at their established phone anchors.
    const cropW = Math.round(height * 390 / 844);
    const man = JSON.parse(fs.readFileSync(pub(`scenes/${id}/scene.json`), "utf8"));
    const crops = {};
    const plates = await Promise.all(man.layers.map(async (l) => {
      const ax = cfg.mobileLayer[l.name]?.[0] ?? (entry.mobileCenter ?? 50) / 100;
      const left = Math.round((width - cropW) * ax);
      crops[l.name] = left;
      return { input: await sharp(pub(l.src)).extract({ left, top: 0, width: cropW, height }).png().toBuffer() };
    }));
    const mobile = pub(`scenes/${id}/still-mobile.webp`);
    await sharp({ create: { width: cropW, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
      .composite(plates).webp({ quality: 95 }).toFile(mobile);
    fs.writeFileSync(pub(`scenes/${id}/still-mobile.json`), JSON.stringify({
      src: `/scenes/${id}/still-mobile.webp`, width: cropW, height, crops,
    }, null, 2) + "\n");
  }
  if (stillsOnly) await responsive(entry);
  if (stillsOnly) { console.log(`${id}: still ${kb(still)}`); continue; }
  const swatch = pub(`scenes/${id}/swatch.webp`);
  await sharp(buf).resize(480, 320, { fit: "cover" }).webp({ quality: 72 }).toFile(swatch);
  // the reading still: half size, since reading and index pages only ever show it through the
  // focus recipe's blur; it paints early on a slow link, and the full layers stay for the renderer
  const read = pub(`scenes/${id}/read.webp`);
  await sharp(buf).resize(768).blur(1.2).webp({ quality: 60 }).toFile(read);
  let line = `${id}: swatch ${kb(swatch)}, read ${kb(read)}`;
  if (paired.has(id)) {
    const flat = pub(`scenes/${id}/flat.webp`);
    await sharp(buf).webp({ quality: 64 }).toFile(flat);
    // portrait 9:16 around the mobile center, as object-position would place it
    const w = Math.round((height * 9) / 16);
    const left = Math.round((width - w) * ((entry.mobileCenter ?? 50) / 100));
    const tall = pub(`scenes/${id}/flat-tall.webp`);
    await sharp(buf).extract({ left, top: 0, width: w, height }).webp({ quality: 64 }).toFile(tall);
    line += `, flat ${kb(flat)}, flat-tall ${kb(tall)}`;
  }
  await responsive(entry);
  console.log(line);
}

if (!stillsOnly && !responsiveOnly) {
  fs.mkdirSync(pub("images/card"), { recursive: true });
  for (const [slug, [src, crop]] of Object.entries(ARTIFACTS)) {
    let img = sharp(pub(src));
    if (crop) img = sharp(await img.extract(crop).png().toBuffer());
    const out = pub(`images/card/${slug}.webp`);
    await img.resize(960, 600, { fit: "cover", position: "top" }).webp({ quality: 76 }).toFile(out);
    console.log(`card artifact ${slug}: ${kb(out)}`);
  }

}

// Delivery copies only: source art and its crop recipes remain untouched. WebP keeps the
// paper texture; resizing and bounded compression keep each delivery copy below 200 kB.
// --responsive-only refreshes these without rebuilding any existing artwork or card artifacts.
async function responsive(entry) {
  const { id } = entry;
  const manifest = JSON.parse(fs.readFileSync(pub(`scenes/${id}/scene.json`), "utf8"));
  const assets = {};
  const limit = 195_000; // leave room below the decimal 200 kB budget
  async function encode(src, suffix, width, crop) {
    const out = src.replace(/\.webp$/, `-${suffix}.webp`);
    let quality = 85, data;
    for (;;) {
      let image = sharp(pub(src));
      if (crop) image = image.extract(crop);
      data = await image.resize({ width, withoutEnlargement: true })
        .webp({ quality, alphaQuality: 90, effort: 5 }).toBuffer();
      if (data.length <= limit) break;
      if (quality > 55) quality -= 10;
      else { width = Math.round(width * .85); quality = 75; }
      if (width < 480) throw new Error(`${out}: cannot meet image budget`);
    }
    fs.writeFileSync(pub(out), data);
    const meta = await sharp(data).metadata();
    return { src: out, width: meta.width, height: meta.height };
  }
  for (const src of new Set([
    ...manifest.layers.map(l => l.src),
    ...["still.webp", "read.webp", "flat.webp", "flat-tall.webp"].map(f => `/scenes/${id}/${f}`).filter(f => fs.existsSync(pub(f))),
  ])) {
    const isLayer = manifest.layers.some(l => l.src === src);
    const small = await encode(src, "small", isLayer ? 1280 : 768);
    const large = await encode(src, "large", 1536);
    const asset = { ...large, srcset: small.width === large.width ? `${large.src} ${large.width}w` : `${small.src} ${small.width}w, ${large.src} ${large.width}w`, small };
    // The browser may further cover-crop this square at the SAME anchor. Successive cover
    // crops at one anchor are identical to the original crop: no change to phone framing.
    if (src.endsWith("/still.webp") || src.endsWith("/read.webp")) {
      const mobileRecipe = src.endsWith("/still.webp") && fs.existsSync(pub(`scenes/${id}/still-mobile.json`))
        ? JSON.parse(fs.readFileSync(pub(`scenes/${id}/still-mobile.json`), "utf8")) : null;
      const mobileSource = mobileRecipe?.src ?? src;
      const meta = await sharp(pub(mobileSource)).metadata();
      const size = Math.min(meta.width, meta.height);
      const left = Math.round((meta.width - size) * (entry.mobileCenter ?? 50) / 100);
      asset.mobile = await encode(mobileSource, "phone", 900,
        meta.width > meta.height ? { left, top: 0, width: size, height: size } : null);
    }
    assets[src] = asset;
  }
  fs.writeFileSync(pub(`scenes/${id}/responsive.json`), JSON.stringify(assets, null, 2) + "\n");
  console.log(`${id}: delivery copies, largest ${Math.max(...Object.values(assets).flatMap(a => [fs.statSync(pub(a.src)).size, fs.statSync(pub(a.small.src)).size, a.mobile ? fs.statSync(pub(a.mobile.src)).size : 0]))} bytes`);
}

// Painted-page delivery copies. All cuts keep a registered viewport crop at each density.
import fs from 'node:fs';
import { createRequire } from 'node:module';
const req = createRequire(createRequire(import.meta.url).resolve('astro/package.json'));
const sharp = req('sharp');
const library = JSON.parse(fs.readFileSync('src/data/scene-library.json'));
const framing = JSON.parse(fs.readFileSync('src/data/scene-framing.json'));
const pairings = JSON.parse(fs.readFileSync('src/data/scene-pairings.json'));
const requested = process.argv.find(arg => arg.startsWith('--place='))?.slice('--place='.length);
const places = requested ? [requested] : [...new Set([...Object.values(pairings.homePlaces), pairings.studioPlace, { place: 'moss-falls' }].map(p => p.place))];
for (const id of places) {
  const entry = library.scenes.find(s => s.id === id);
  const manifest = JSON.parse(fs.readFileSync(`public/scenes/${id}/scene.json`));
  const delivery = {};
  for (const layer of manifest.layers) {
    const input = `public${layer.src}`;
    const meta = await sharp(input).metadata();
    const near = layer.slot === 'near' || /^(near|wing|lift)$/.test(layer.name);
    // 390 CSS px: foreground at 2x, sky and distant scenery at 1x.
    const phoneWidth = near ? 780 : 390;
    const cropWidth = Math.round(meta.height * 390 / 844);
    const anchor = framing[id]?.mobileLayer?.[layer.name]?.[0] ?? (entry.mobileCenter ?? 50) / 100;
    const left = Math.round((meta.width - cropWidth) * anchor);
    async function write(suffix, width, phone) {
      const src = `/scenes/${id}/painted-${layer.name}-${suffix}.webp`;
      let quality = 82, bytes;
      for (;;) {
        let image = sharp(input);
        if (phone) image = image.extract({left, top: 0, width: cropWidth, height: meta.height});
        bytes = await image.resize({width}).webp({quality, alphaQuality: 90, effort: 5}).toBuffer();
        if (bytes.length <= 195000) break;
        if (quality > 45) quality -= 5;
        else { width = Math.round(width * .85); quality = 75; }
      }
      if (bytes.length > 200000) throw new Error(`Oversized ${src}`);
      fs.writeFileSync(`public${src}`, bytes);
      return src;
    }
    delivery[layer.name] = {
      desktop: await write('desktop', 1536, false),
      phone: await write('phone', phoneWidth, true),
      phoneCropRatio: cropWidth / meta.width,
    };
  }
  fs.writeFileSync(`public/scenes/${id}/painted.json`, JSON.stringify(delivery, null, 2) + '\n');
}

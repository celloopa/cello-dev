// First-view transfer ceiling, cold cache, at the two review viewports. Text is measured as
// gzip (level 6); raster images and preloaded fonts use their on-disk bytes. All eager images,
// CSS, static JS and idle analytics are charged. Home motion loads on idle; its module and current painted textures are charged.
// Older interaction-only scenes retain their explicit exclusion. Every texture is cap-checked.
// Lazy pictures/backdrops are excluded. Inert hero choices are evaluated separately: worst wins.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { gzipSync } from "node:zlib";
import { fileURLToPath } from "node:url";
const require = createRequire(
  createRequire(import.meta.url).resolve("astro/package.json"),
);
const { parse } = await import(
  require
    .resolve("ultrahtml/package.json")
    .replace("package.json", "dist/index.js")
);
const { querySelector } = await import(
  require
    .resolve("ultrahtml/package.json")
    .replace("package.json", "dist/selector.js")
);
const { parse: imports } = await import(require.resolve("es-module-lexer"));
export async function checkPages(
  distRoot = "dist",
  { report = process.env.PAGE_BUDGET_REPORT, quiet = false } = {},
) {
  const dist = path.resolve(distRoot);
  const PAGE_LIMIT = 1_000_000,
    IMAGE_LIMIT = 200_000;
  const failures = new Set();
  const bytes = new Map();
  const image = /\.(?:avif|webp|png|jpe?g|gif|svg|ico)$/i;
  function local(url, from) {
    if (!url || /^(?:data:|https?:|\/\/|#)/.test(url)) return null;
    url = decodeURIComponent(url.split(/[?#]/)[0]);
    const file = path.resolve(
      url.startsWith("/") ? dist : path.dirname(from),
      "." + (url.startsWith("/") ? url : "/" + url.split(/[?#]/)[0]),
    );
    if (!file.startsWith(dist + path.sep))
      throw new Error(`Asset escapes dist: ${url}`);
    if (!fs.existsSync(file)) {
      failures.add(`Missing asset ${url} (from ${path.relative(dist, from)})`);
      return null;
    }
    return file;
  }
  function charge(file, resources) {
    if (!file || resources.has(file)) return;
    resources.add(file);
    const data = fs.readFileSync(file);
    if (!bytes.has(file))
      bytes.set(
        file,
        /\.(?:html|css|m?js|svg)$/.test(file)
          ? gzipSync(data, { level: 6 }).length
          : data.length,
      );
    if (image.test(file) && data.length > IMAGE_LIMIT)
      failures.add(
        `${path.relative(dist, file)}: image ${data.length} > ${IMAGE_LIMIT} bytes`,
      );
  }
  async function javascript(file, resources) {
    if (!file || resources.has(file)) return;
    charge(file, resources);
    for (const entry of imports(fs.readFileSync(file, "utf8"))[0]) {
      // Only this entry has the explicit after-paint + first-input contract. Other dynamic
      // imports (notably idle analytics) are counted; a future eager renderer import is too.
      if (
        resources.interactiveMotion &&
        path.basename(file).startsWith("SceneMotion.") &&
        entry.type === "dynamic"
      )
        continue;
      if (entry.specifier && /^\.?\.?\//.test(entry.specifier))
        await javascript(local(entry.specifier, file), resources);
    }
  }
  function css(file, resources) {
    if (!file || resources.has(file)) return;
    charge(file, resources);
    cssText(fs.readFileSync(file, "utf8"), file, resources);
  }
  function cssText(source, file, resources) {
    // Font faces list every alphabet/weight; only the explicitly preloaded first-paint faces
    // are counted. The required HTML/CSS/JS/image total also includes those extra font bytes.
    const text = source.replace(/@font-face\s*\{[^}]*\}/g, "");
    for (const m of text.matchAll(/url\(\s*["']?([^\s"')]+)["']?\s*\)/g)) {
      const open = text.lastIndexOf("{", m.index);
      const before = text.slice(0, open);
      const selector = before
        .slice(Math.max(before.lastIndexOf("}"), before.lastIndexOf("{")) + 1)
        .replace(
          /::[\w-]+|:(?:before|after|first-letter|first-line)\b|:(?:hover|active|focus-visible|focus-within|focus|visited)\b/g,
          "",
        )
        .trim();
      // An unused CSS rule fetches no image. Unknown/dynamic selectors stay charged.
      let used = true;
      try {
        if (selector && !selector.startsWith("@"))
          used = !!querySelector(resources.tree, selector);
      } catch {}
      if (used) charge(local(m[1], file), resources);
    }
    for (const m of text.matchAll(/@import\s*["']([^"']+)["']/g))
      css(local(m[1], file), resources);
  }
  function media(query, width, height) {
    if (!query) return true;
    if (query.includes(","))
      return query.split(",").some((part) => media(part, width, height));
    if (/orientation:\s*portrait/.test(query) && width > height) return false;
    if (/orientation:\s*landscape/.test(query) && width <= height) return false;
    for (const m of query.matchAll(
      /(min|max)-(width|height):\s*([\d.]+)(px|em|rem)/g,
    )) {
      const actual = m[2] === "width" ? width : height,
        value = +m[3] * (m[4] === "px" ? 1 : 16);
      if (m[1] === "min" ? actual < value : actual > value) return false;
    }
    const ratio = query.match(/(min|max)-aspect-ratio:\s*(\d+)\s*\/\s*(\d+)/);
    if (
      ratio &&
      (ratio[1] === "min"
        ? width / height < +ratio[2] / +ratio[3]
        : width / height > +ratio[2] / +ratio[3])
    )
      return false;
    return true;
  }
  function srcset(value, fallback) {
    // Largest candidate is a conservative bound, including high-density phones. The scene's
    // phone <source> has one pre-cropped candidate, so desktop art never leaks into this sum.
    return value
      ? value
          .split(",")
          .map((s) => s.trim().split(/\s+/))
          .sort(
            (a, b) => parseFloat(b[1] || "1") - parseFloat(a[1] || "1"),
          )[0][0]
      : fallback;
  }
  async function collect(node, file, resources, width, height, choices) {
    const a = node.attributes ?? {};
    if (node.name === "noscript") return; // same fallback scene; not fetched with scripts enabled
    if (node.name === "template") {
      if (a["data-scene-choice"]) choices.push(node);
      return;
    }
    if (node.name === "link" && media(a.media, width, height)) {
      if (a.rel === "stylesheet") css(local(a.href, file), resources);
      if (a.rel === "modulepreload")
        await javascript(local(a.href, file), resources);
      if (a.rel === "preload")
        charge(local(srcset(a.imagesrcset, a.href), file), resources);
    }
    if (node.name === "script" && a.type !== "application/json") {
      if (a.src) await javascript(local(a.src, file), resources);
      else
        for (const entry of imports(
          (node.children ?? []).map((c) => c.value ?? "").join(""),
        )[0]) {
          if (entry.specifier)
            await javascript(local(entry.specifier, file), resources);
        }
    }
    // Astro serializes hydrated island entries as attributes, not script srcs.
    // Charge them conservatively even with client:visible; shared imports count once.
    if (node.name === "astro-island") {
      for (const url of [a["component-url"], a["renderer-url"]]) {
        if (url) await javascript(local(url, file), resources);
      }
    }
    if (a.style) cssText(a.style, file, resources);
    if (node.name === "style")
      cssText(
        (node.children ?? []).map((c) => c.value ?? "").join(""),
        file,
        resources,
      );
    if (node.name === "img" && a.loading !== "lazy")
      charge(local(srcset(a.srcset, a.src), file), resources);
    if (node.name === "video" && a.poster)
      charge(local(a.poster, file), resources);
    if (node.name === "picture") {
      const img = node.children.find((c) => c.name === "img");
      // The sitting guide loads on idle even on phones; it is first-view art.
      if (img?.attributes["data-guide-src"]) charge(local(img.attributes["data-guide-src"], file), resources);
      if (img && img.attributes.loading !== "lazy") {
        const source = node.children.find(
          (c) =>
            c.name === "source" &&
            c.attributes.srcset &&
            media(c.attributes.media, width, height),
        );
        charge(
          local(
            srcset(
              source?.attributes.srcset ?? img.attributes.srcset,
              img.attributes.src,
            ),
            file,
          ),
          resources,
        );
      }
      return;
    }
    // Scene JSON describes hidden texture requests only on a moving page. Charge them as well
    // as the still, even though the renderer is deferred until after that still has painted.
    if (node.name === "script" && "data-scene-json" in a) {
      const scene = JSON.parse(
        node.children.map((c) => c.value ?? "").join(""),
      );
      for (const layer of scene.layers) {
        const url =
          width <= 768 ? (layer.delivery?.small.src ?? layer.src) : layer.src;
        if (resources.moving && !resources.interactiveMotion)
          charge(local(url, file), resources);
        // Also enforce the cap on every deferred texture, at both sizes.
        for (const url of [layer.src, layer.delivery?.small.src].filter(
          Boolean,
        )) {
          const asset = local(url, file);
          if (asset && fs.statSync(asset).size > IMAGE_LIMIT)
            failures.add(`${url}: deferred image exceeds ${IMAGE_LIMIT} bytes`);
        }
      }
    }
    // Painted home starts its renderer on idle. Charge the hero cuts as well as its
    // eager flattened poster. Successor prefetch begins only on scroll (after use).
    if (node.name === "script" && "data-painted-scene" in a) {
      const scene = JSON.parse(node.children.map(c => c.value ?? "").join(""));
      const prefetch = resources.moving && (resources.paintedCount ?? 0) < 1;
      resources.paintedCount = (resources.paintedCount ?? 0) + 1;
      for (const layer of scene.layers) {
        for (const src of [layer.src, layer.phone].filter(Boolean)) {
          const asset = local(src, file);
          if (asset && fs.statSync(asset).size > IMAGE_LIMIT)
            failures.add(`${src}: painted image exceeds ${IMAGE_LIMIT} bytes`);
        }
        if (prefetch) charge(local(width <= 768 ? layer.phone : layer.src, file), resources);
      }
    }
    for (const child of node.children ?? [])
      await collect(child, file, resources, width, height, choices);
  }
  function files(dir) {
    return fs
      .readdirSync(dir, { withFileTypes: true })
      .flatMap((e) =>
        e.isDirectory()
          ? files(path.join(dir, e.name))
          : [path.join(dir, e.name)],
      );
  }
  for (const manifest of files(dist).filter((f) =>
    /[\/]scenes[\/].+[\/]responsive\.json$/.test(f),
  )) {
    for (const asset of Object.values(
      JSON.parse(fs.readFileSync(manifest, "utf8")),
    )) {
      for (const src of [asset.src, asset.small?.src, asset.mobile?.src].filter(
        Boolean,
      )) {
        const file = local(src, manifest);
        if (file && fs.statSync(file).size > IMAGE_LIMIT)
          failures.add(`${src}: scene image exceeds ${IMAGE_LIMIT} bytes`);
      }
    }
  }
  const results = [];
  for (const file of files(dist)
    .filter((f) => f.endsWith(".html"))
    .sort()) {
    const html = fs.readFileSync(file, "utf8"),
      tree = parse(html),
      views = [];
    for (const [width, height] of [
      [390, 844],
      [1440, 900],
    ]) {
      const resources = new Set();
      resources.tree = tree;
      resources.interactiveMotion =
        /<html[^>]*data-scene-motion="interaction"/.test(html);
      resources.moving = /<html[^>]*\bdata-scene-motion(?:[\s=>])/.test(html);
      charge(file, resources);
      const choices = [];
      await collect(tree, file, resources, width, height, choices);
      const variants = [];
      for (const choice of choices) {
        const variant = new Set(resources);
        variant.tree = tree;
        variant.interactiveMotion = resources.interactiveMotion;
        variant.moving = resources.moving;
        for (const child of choice.children)
          await collect(child, file, variant, width, height, []);
        variants.push(variant);
      }
      const total = Math.max(
        ...[resources, ...variants].map((set) =>
          [...set].reduce((sum, f) => sum + bytes.get(f), 0),
        ),
      );
      views.push(total);
    }
    const route = "/" + path.relative(dist, file).replace(/index\.html$/, "");
    if (!quiet)
      console.log(
        `[budget] ${route} phone=${views[0]} desktop=${views[1]} bytes`,
      );
    if (Math.max(...views) > PAGE_LIMIT)
      failures.add(`${route}: ${Math.max(...views)} > ${PAGE_LIMIT} bytes`);
    results.push({ route, phone: views[0], desktop: views[1] });
  }
  if (!quiet)
    console.log(
      `[budget] ${results.length} pages; gzip text + image/font bytes, including idle analytics; idle motion included; interaction-only motion excluded; ceilings ${PAGE_LIMIT}/page, ${IMAGE_LIMIT}/image`,
    );
  if (report) fs.writeFileSync(report, JSON.stringify(results, null, 2) + "\n");
  return { results, failures: [...failures] };
}

if (
  process.argv[1] &&
  path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const { failures } = await checkPages(process.argv[2]);
  if (failures.length) {
    console.error(failures.join("\n"));
    process.exitCode = 1;
  }
}

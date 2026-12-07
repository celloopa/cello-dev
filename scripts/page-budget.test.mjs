import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { randomBytes } from "node:crypto";
import { checkPages } from "./page-budget.mjs";
async function check(html, assets = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "page-budget-"));
  try {
    fs.writeFileSync(path.join(dir, "index.html"), html);
    for (const [name, body] of Object.entries(assets)) {
      fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true });
      fs.writeFileSync(path.join(dir, name), body);
    }
    const r = await checkPages(dir, { quiet: true, report: null });
    return { code: r.failures.length ? 1 : 0, text: r.failures.join("\n") };
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
test("rejects a single image above 200,000 bytes", async () => {
  const r = await check('<img src="/large.webp">', {
    "large.webp": Buffer.alloc(200001),
  });
  assert.equal(r.code, 1);
  assert.match(r.text, /image 200001 > 200000/);
});
test("rejects aggregate eager images above 1,000,000 bytes", async () => {
  const assets = Object.fromEntries(
    Array.from({ length: 6 }, (_, i) => [`${i}.webp`, Buffer.alloc(190000)]),
  );
  const r = await check(
    Object.keys(assets)
      .map((f) => `<img src="/${f}">`)
      .join(""),
    assets,
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /> 1000000 bytes/);
});
test("counts static imports and idle dynamic imports", async () => {
  const text = "/*" + randomBytes(650000).toString("base64") + "*/";
  const r = await check('<script type="module" src="/app.js"></script>', {
    "app.js": 'import "./static.js";setTimeout(()=>import("./idle.js"),1000);',
    "static.js": text,
    "idle.js": text,
  });
  assert.equal(r.code, 1);
  assert.match(r.text, /> 1000000 bytes/);
});
test("counts Astro island components, renderer and their shared imports once", async () => {
  const text = "/*" + randomBytes(650000).toString("base64") + "*/";
  const r = await check('<astro-island client="visible" component-url="/part.js" renderer-url="/renderer.js"></astro-island>', {
    "part.js": 'import "./shared.js";' + text,
    "renderer.js": 'import "./shared.js";',
    "shared.js": text,
  });
  assert.equal(r.code, 1);
  assert.match(r.text, /> 1000000 bytes/);
  const shared = await check('<astro-island component-url="/part.js" renderer-url="/renderer.js"></astro-island><astro-island component-url="/part.js" renderer-url="/renderer.js"></astro-island>', {
    "part.js": 'import "./shared.js";',
    "renderer.js": 'import "./shared.js";',
    "shared.js": text,
  });
  assert.equal(shared.code, 0, shared.text);
});
test("lazy images and unused CSS images do not fetch in the first view", async () => {
  const r = await check(
    '<link rel="stylesheet" href="/app.css"><div class="present"></div><img loading="lazy" src="/later.webp">',
    {
      "app.css":
        ".absent:after{background:url(/missing.webp)}.present{background:url(/small.webp)}",
      "small.webp": Buffer.alloc(100),
      "later.webp": Buffer.alloc(300000),
    },
  );
  assert.equal(r.code, 0, r.text);
});
test("inert hero choices charge the worst one instead of their sum", async () => {
  const assets = Object.fromEntries(
    Array.from({ length: 6 }, (_, i) => [`${i}.webp`, Buffer.alloc(190000)]),
  );
  const r = await check(
    Object.keys(assets)
      .map(
        (f, i) =>
          `<template data-scene-choice="${i}"><img src="/${f}"></template>`,
      )
      .join(""),
    assets,
  );
  assert.equal(r.code, 0, r.text);
});
test("desktop picture sources are also subject to the image ceiling", async () => {
  const r = await check(
    '<picture><source media="(max-width:768px)" srcset="/phone.webp"><img src="/desktop.webp"></picture>',
    {
      "phone.webp": Buffer.alloc(100),
      "desktop.webp": Buffer.alloc(200001),
    },
  );
  assert.equal(r.code, 1);
  assert.match(r.text, /desktop.webp: image/);
});
test("interaction-only motion is deferred, while its texture cap is still enforced", async () => {
  const html =
    '<html data-scene-motion="interaction"><script type="module" src="/SceneMotion.entry.js"></script><script type="application/json" data-scene-json>{"layers":[{"src":"/layer.webp"}]}</script></html>';
  const assets = {
    "SceneMotion.entry.js":
      'addEventListener("pointerdown",()=>import("./renderer.js"));',
    "renderer.js": "/*" + randomBytes(1100000).toString("base64") + "*/",
    "layer.webp": Buffer.alloc(100),
  };
  assert.equal((await check(html, assets)).code, 0);
  const r = await check(html, {
    ...assets,
    "layer.webp": Buffer.alloc(200001),
  });
  assert.equal(r.code, 1);
  assert.match(r.text, /deferred image/);
});

// Idle renderer textures are not <img>s in the initial HTML. A budget regression
// must still catch them; later places remain post-scroll and individually capped.
test("charges the idle painted hero and caps deferred painted textures", async () => {
  const layer = (src, phone) => ({ src, phone });
  const json = layers => `<script type="application/json" data-painted-scene>${JSON.stringify({layers})}</script>`;
  const assets = Object.fromEntries(Array.from({length:6},(_,i)=>[`${i}.webp`,Buffer.alloc(180000)]));
  const html = `<html data-scene-motion="idle">${json(Object.keys(assets).map(src=>layer(`/${src}`,`/${src}`)))}</html>`;
  assert.match((await check(html,assets)).text, /> 1000000 bytes/);
  const later = `<html data-scene-motion="idle">${json([layer('/0.webp','/0.webp')])}${json(Object.keys(assets).slice(1).map(src=>layer(`/${src}`,`/${src}`)))}</html>`;
  assert.equal((await check(later,assets)).code,0);
  assert.match((await check(later,{...assets,'5.webp':Buffer.alloc(200001)})).text,/painted image exceeds/);
});

// Idle art must not evade the ceiling through the deferred source attribute.
test("charges the idle sitting guide, including its image cap", async () => {
  const r = await check('<picture><img loading="lazy" data-guide-src="/guide.webp"></picture>', {
    "guide.webp": Buffer.alloc(200001),
  });
  assert.equal(r.code, 1);
  assert.match(r.text, /image 200001 > 200000/);
});

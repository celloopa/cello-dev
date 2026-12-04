// Conservative JS transfer: every local import (including deferred imports),
// plus Astro component-url and renderer-url entries. Shared chunks count once.
// Usage: node scripts/parts-weight.mjs [dist directory] [route ...]
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { createRequire } from 'node:module';
const require = createRequire(createRequire(import.meta.url).resolve('astro/package.json'));
const { parse } = await import(require.resolve('es-module-lexer'));
const dist = path.resolve(process.argv[2] ?? 'dist');
const routes = process.argv.slice(3);
const gzip = data => gzipSync(data, { level: 6 }).length;
const rows = [];
for (const route of routes.length ? routes : ['/', '/parts/']) {
  const file = path.join(dist, route, 'index.html');
  const html = fs.readFileSync(file, 'utf8');
  const files = new Set();
  function add(url, from = file) {
    if (!url || /^(?:https?:|data:|\/\/)/.test(url)) return;
    const name = url.startsWith('/') ? path.join(dist, url) : path.resolve(path.dirname(from), url);
    if (files.has(name)) return;
    files.add(name);
    const source = fs.readFileSync(name, 'utf8');
    for (const item of parse(source)[0]) if (/^[./]/.test(item.specifier ?? '')) add(item.specifier, name);
  }
  for (const match of html.matchAll(/(?:component-url|renderer-url)="([^"]+)"/g)) add(match[1]);
  let inlineGzip = 0;
  for (const [, attrs, source] of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
    if (/type="(?:application|text)\//.test(attrs)) continue;
    const src = attrs.match(/\bsrc="([^"]+)"/);
    if (src) add(src[1]);
    else {
      inlineGzip += gzip(source);
      for (const item of parse(source)[0]) if (/^[./]/.test(item.specifier ?? '')) add(item.specifier);
    }
  }
  const modules = [...files].map(name => ({ file: path.relative(dist, name), gzip: gzip(fs.readFileSync(name)) }));
  rows.push({ route, moduleGzip: modules.reduce((n, file) => n + file.gzip, 0), inlineGzip, modules });
}
console.log(JSON.stringify(rows, null, 2));

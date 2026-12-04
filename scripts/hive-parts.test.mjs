import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { parts, hiveParts } from '../src/data/parts.ts';
const read = file => fs.readFileSync(new URL(`../${file}`, import.meta.url), 'utf8');
const featured = JSON.parse(read('vendor/cello-kit/ui/featured.json')).featured;
const hive = parts.filter(part => part.source === 'Hive');

test('every featured story has exactly one Hive Part, in featured order', () => {
  assert.equal(new Set(hiveParts.map(part => part.id)).size, hiveParts.length);
  assert.equal(new Set(hiveParts.map(part => part.slug)).size, hiveParts.length);
  assert.deepEqual(hiveParts.map(part => part.id), featured.map(story => story.id));
  assert.deepEqual(hive.map(part => part.slug), hiveParts.map(part => part.slug));
  assert.deepEqual(parts.slice(0, 4).map(part => part.source), Array(4).fill('Ghosted'));
  for (const part of hive) {
    assert.equal(part.caseStudy, undefined);
    assert.equal(part.changed, '2026-12-03');
  }
});

test('every Hive Part has a real server-rendered still and no hydration directive in Still', () => {
  const registry = read('src/components/parts/hive/server.ts').split('export const hiveStills:')[1];
  const keys = [...registry.matchAll(/^  ['"]?([\w-]+)['"]?: \(\) => (renderToStaticMarkup|statusHtml)/gm)].map(match => match[1]);
  assert.deepEqual(keys, hive.map(part => part.slug));
  const still = read('src/components/parts/Still.astro');
  assert.match(still, /<HiveSpecimen[^>]+ still\s*\/>/);
  assert.doesNotMatch(still, /client:/);
  const specimen = read('src/components/parts/HiveSpecimen.astro');
  assert.match(specimen, /aria-hidden="true" inert set:html=\{hiveStills\[slug\]\(\)\}/);
});

// The build assertions catch accidental hydration, fixture leaks and empty SSR output.
const built = fs.existsSync(new URL('../dist/parts/proposal-card/index.html', import.meta.url));
for (const part of hive) test(`${part.slug}: built page has one React island (HTML tiles have none)`, { skip: !built }, () => {
  const html = read(`dist/parts/${part.slug}/index.html`);
  const islands = [...html.matchAll(/<astro-island\b[^>]*renderer-url="([^"]+)"[^>]*>/g)].filter(match => !match[1].includes("client.svelte."));
  assert.equal(islands.length, part.slug === 'status-tiles' ? 0 : 1);
  assert.equal((html.match(/class="hive-still"/g) ?? []).length, 7);
  assert.doesNotMatch(html, /daybreak|crest|\/app\/work/i);
  assert.match(html, /data-kit-mode="hive-dusk-light"/);
  if (part.slug === 'number-ticker') {
    assert.match(html, /<span class="hive-ticker">/);
    assert.match(html, /<span class="kit-ticker__sr">29<\/span>/);
  }
  if (part.slug === 'progress') assert.match(html, /role="progressbar"[^>]*aria-valuenow="2"[^>]*aria-valuetext="2 of 5 shipped"/);
});
for (const route of ['index.html', 'parts/index.html']) test(`${route}: no React islands`, { skip: !built }, () => {
  const html = read(`dist/${route}`);
  assert([...html.matchAll(/<astro-island\b[^>]*renderer-url="([^"]+)"[^>]*>/g)].every(match => match[1].includes("client.svelte.")));
  assert.doesNotMatch(html, /daybreak|crest/i);
});

test('emitted JavaScript and CSS contain no private planner names', { skip: !built }, () => {
  const folder = new URL('../dist/_astro/', import.meta.url);
  for (const name of fs.readdirSync(folder).filter(name => /\.(js|css)$/.test(name))) {
    assert.doesNotMatch(fs.readFileSync(new URL(name, folder), 'utf8'), /daybreak|crest/i, name);
  }
});

test('status stages and stills contain four non-focusable tiles and no links', { skip: !built }, () => {
  for (const route of ['parts/status-tiles/index.html', 'parts/index.html', 'index.html', 'parts/proposal-card/index.html']) {
    const html = read(`dist/${route}`);
    const stages = [...html.matchAll(/<div class="hive-status">([\s\S]*?)<\/section><\/div><\/div>/g)];
    assert.equal(stages.length, route === 'index.html' ? 0 : 1, route);
    for (const [, stage] of stages) {
      assert.equal((stage.match(/class="status-tile"/g) ?? []).length, 4);
      assert.doesNotMatch(stage, /<a\b|\bhref=|\btabindex=|<button\b|<input\b/i);
      assert.equal((stage.match(/class="hive-status-content"/g) ?? []).length, 4);
    }
  }
});

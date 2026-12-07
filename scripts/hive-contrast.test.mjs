// Check vendored role math with alpha surfaces composited over the Hive canvas.
// These are token checks; the browser still has to verify actual painted controls.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const css = fs.readFileSync(new URL('../vendor/cello-kit/tokens/tokens.css', import.meta.url), 'utf8');
const color = hex => [1, 3, 5, 7].map((at, i) => i === 3 && hex.length < 9 ? 1 : parseInt(hex.slice(at, at + 2), 16) / 255);
const over = (front, back) => front.slice(0, 3).map((v, i) => v * front[3] + back[i] * (1 - front[3])).concat(1);
const luminance = c => c.slice(0, 3).reduce((sum, v, i) => sum + (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722][i], 0);
for (const theme of ['light', 'dark']) test(`Hive ${theme}: 20 text, action and focus role pairs pass AA`, () => {
  const body = css.match(new RegExp(`\\[data-kit-mode="hive-dusk-${theme}"\\]\\s*\\{([^}]+)`))[1];
  const roles = Object.fromEntries([...body.matchAll(/--kit-([\w-]+):\s*(#[\da-f]+)/gi)].map(([, role, hex]) => [role, color(hex)]));
  const canvas = roles['surface-canvas'];
  const pairs = [];
  for (const surface of ['surface-canvas', 'surface-raised', 'surface-sunken', 'surface-selected']) {
    for (const ink of ['text-primary', 'text-muted']) pairs.push([ink, surface, 4.5]);
  }
  pairs.push(['text-on-action', 'action-primary', 4.5], ['text-on-action', 'action-primary-hover', 4.5], ['text-on-proposal', 'ai-proposal', 4.5]);
  for (const tone of ['ok', 'warn', 'danger', 'info']) pairs.push([`status-${tone}-text`, 'surface-canvas', 4.5]);
  for (const surface of ['surface-canvas', 'surface-raised', 'surface-sunken']) pairs.push(['focus-ring', surface, 3]);
  pairs.push(['border-strong', 'surface-raised', 3], ['action-text', 'surface-raised', 4.5]);
  assert.equal(pairs.length, 20);
  for (const [ink, surface, minimum] of pairs) {
    const bg = over(roles[surface], canvas);
    const fg = over(roles[ink], bg);
    const [a, b] = [luminance(fg), luminance(bg)].sort((a, b) => a - b);
    const ratio = (b + .05) / (a + .05);
    assert(ratio >= minimum, `${ink} on ${surface}: ${ratio.toFixed(2)} < ${minimum}`);
  }
});

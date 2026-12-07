// The yellow AI surface pins these roles even when the surrounding app is dark.
// This checks token math only. Computed CSS/painted backgrounds need the browser run.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
const tokens = JSON.parse(fs.readFileSync(new URL('../src/data/ghosted-tokens.json', import.meta.url)));
function luminance(hex) {
  return [1, 3, 5].reduce((sum, offset, i) => {
    const c = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return sum + (c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4) * [.2126, .7152, .0722][i];
  }, 0);
}
for (const theme of ['light', 'dark']) test(`Ghosted specimen text and focus roles pass AA in ${theme}`, () => {
  const values = { ...tokens.values, ...(theme === 'dark' ? tokens.dark : {}) };
  for (const [ink, background, minimum] of [
    ['--text-primary', '--bg-canvas', 4.5],
    ['--text-muted', '--bg-canvas', 4.5],
    ['--text-on-action', '--action-primary', 4.5],
    ['--text-on-highlight', '--ai-highlight', 4.5],
    ['--ai-on-action', '--ai-action', 4.5],
    ['--ai-action', '--ai-highlight', 3],
    ['--text-muted', '--bg-surface', 3],
    ['--paper-accent', '--paper-surface', 3],
  ]) {
    const [low, high] = [luminance(values[ink]), luminance(values[background])].sort((a, b) => a - b);
    assert((high + .05) / (low + .05) >= minimum, `${ink} on ${background}`);
  }
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { startHeroReel } from '../src/lib/scene/hero-reel.js';

// Media policy tests, not a substitute for playback/layout in a real browser.
const flush = () => new Promise(resolve => setImmediate(resolve));
function mount(t, reduced = false) {
  const original = Object.getOwnPropertyDescriptor(globalThis, 'Image');
  Object.defineProperty(globalThis, 'Image', { configurable: true, value: class { async decode() {} } });
  t.after(() => { if (original) Object.defineProperty(globalThis, 'Image', original); else delete globalThis.Image; });
  const video = new EventTarget(), button = new EventTarget(), doc = new EventTarget(), reduce = new EventTarget();
  Object.assign(video, {
    paused: true, loads: [], style: {}, canPlayType: () => 'probably',
    load() { this.loads.push(this.src); },
    async play() { this.paused = false; },
    pause() { this.paused = true; },
    removeAttribute(key) { delete this[key]; },
  });
  button.setAttribute = (key, value) => { button[key] = value; };
  doc.hidden = false; reduce.matches = reduced;
  let inView;
  const link = {};
  const stop = startHeroReel({ video, button, link, doc, reduce, observe: callback => {
    inView = visible => callback([{ isIntersecting: visible }]);
    return { observe() {}, disconnect() {} };
  } });
  t.after(stop);
  return { video, button, doc, reduce, link, inView: visible => inView(visible), click: () => button.dispatchEvent(new Event('click')) };
}

test('posters first; clip order loops, only one source loads at a time', async t => {
  const f = mount(t);
  assert.equal(f.video.src, undefined);
  f.inView(true);
  assert.equal(f.video.src, undefined, 'poster must decode before media fetch');
  await flush();
  assert.deepEqual(f.video.loads, ['/images/reel/ghosted.webm']);
  let previous = '/images/reel/ghosted.webm';
  for (const [id, href] of [['asheville', 'asheville-dispensary'], ['vegavengers', 'vegavengers'], ['ghosted', 'ghosted']]) {
    f.video.dispatchEvent(new Event('ended'));
    assert.equal(f.video.src, previous, 'the ended clip holds until the next still decodes');
    await flush();
    assert.equal(f.video.src, `/images/reel/${id}.webm`); previous = f.video.src;
    assert.equal(f.link.href, `/projects/${href}/`);
    assert.equal(f.video.poster, `/images/reel/${id}.webp`);
    assert.equal(f.video.style.backgroundImage, `url(/images/reel/${id}.webp)`, 'the still sits behind the switch');
  }
});

test('offscreen and hidden pause, user pause survives return to view', async t => {
  const f = mount(t); f.inView(true); await flush();
  assert.equal(f.video.paused, false);
  f.inView(false); assert(f.video.paused);
  f.inView(true); await flush(); assert.equal(f.video.paused, false);
  f.doc.hidden = true; f.doc.dispatchEvent(new Event('visibilitychange')); assert(f.video.paused);
  f.doc.hidden = false; f.doc.dispatchEvent(new Event('visibilitychange')); await flush();
  assert.equal(f.video.paused, false);
  f.click(); assert(f.video.paused); assert.equal(f.button['aria-label'], 'Play reel');
  f.inView(false); f.inView(true); await flush(); assert(f.video.paused);
  f.click(); await flush(); assert.equal(f.video.paused, false);
});

test('reduced motion keeps first poster without loading a clip until Play', async t => {
  const f = mount(t, true); f.inView(true); await flush();
  assert.deepEqual(f.video.loads, []); assert(f.video.paused);
  assert.equal(f.button['aria-label'], 'Play reel');
  assert.equal(f.video.poster, '/images/reel/ghosted.webp');
  f.click(); await flush(); assert.equal(f.video.paused, false);
  f.video.dispatchEvent(new Event('ended'));
  f.reduce.dispatchEvent(new Event('change')); await flush();
  assert(f.video.paused); assert.equal(f.video.src, undefined);
  assert.equal(f.video.poster, '/images/reel/ghosted.webp');
});

test('autoplay refusal leaves a working Play button; WebM failure retries MP4', async t => {
  const f = mount(t);
  f.video.play = async () => { const error = new Error('blocked'); error.name = 'NotAllowedError'; throw error; };
  f.inView(true); await flush();
  assert.equal(f.button['aria-label'], 'Play reel');
  f.video.play = async () => { f.video.paused = false; };
  f.click(); await flush(); assert.equal(f.video.paused, false);
  f.video.dispatchEvent(new Event('error'));
  assert.equal(f.video.src, '/images/reel/ghosted.mp4');
  f.video.dispatchEvent(new Event('error'));
  assert.equal(f.button['aria-label'], 'Play reel');
  assert(f.video.paused, 'failed playback should settle on the poster');
});

test('delivery assets stay within their lazy-media budgets', async () => {
  const { statSync } = await import('node:fs');
  for (const id of ['ghosted', 'asheville', 'vegavengers']) {
    assert(statSync(`public/images/reel/${id}.webp`).size <= 60_000);
    for (const format of ['mp4', 'webm']) {
      assert(statSync(`public/images/reel/${id}.${format}`).size < 200_000);
    }
  }
  assert(statSync('public/images/characters/cello-hiker-sitting-v1.webp').size <= 200_000);
});

// Rowan: hiring manager, English, first visit from an application, looking for fit and a résumé.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';
const out = path.dirname(process.env.TMPDIR);
const shots = path.join(out, 'shots');
fs.mkdirSync(shots, { recursive: true });
const findings = [];
const sections = [
  ['arrival', 'hero', 'Hi, I’m Cello.'], ['now', 'now', 'What I’m building now'],
  ['work', 'work', 'Selected Case Studies'], ['writing', 'writing', 'Writing and videos'],
  ['contact', 'contact', 'Let’s talk'],
];
const server = http.createServer((req, res) => {
  let file = path.join(process.cwd(), 'dist', new URL(req.url, 'http://localhost').pathname);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json','.mp4':'video/mp4','.webm':'video/webm'};
  res.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
// Every heading/paragraph/date needs an opaque ancestor before main/footer. The art and
// page canvas cannot count as panels. Contrast uses that actual surface and computed type.
async function surfaces(page) {
  const errors = await page.evaluate(() => {
    const rgba = value => {
      const srgb = value.match(/^color\(srgb ([\d.]+) ([\d.]+) ([\d.]+)(?: \/ ([\d.]+))?\)$/);
      if (srgb) return [+srgb[1], +srgb[2], +srgb[3], +(srgb[4] ?? 1)];
      const p = value.match(/[\d.]+/g)?.map(Number) ?? [];
      return [p[0]/255, p[1]/255, p[2]/255, p[3] ?? 1];
    };
    const luminance = color => color.slice(0,3).reduce((sum,v,i) => sum + (v <= .04045 ? v/12.92 : ((v+.055)/1.055)**2.4) * [.2126,.7152,.0722][i], 0);
    const errors = [];
    for (const el of document.querySelectorAll('main h1, main h2, main h3, main p, main time, footer p, [data-cta="reel-case"], [data-cta="reel-pause"]')) {
      if (!el.getClientRects().length) continue;
      let parent = el, bg;
      while (parent && !parent.matches('main, footer, body')) {
        const c = rgba(getComputedStyle(parent).backgroundColor);
        if (c[3] === 1) { bg = c; break; }
        parent = parent.parentElement;
      }
      const label = el.textContent.trim().slice(0,95);
      if (!bg) { errors.push(`No opaque surface: ${label}`); continue; }
      const style = getComputedStyle(el);
      const fg = rgba(style.color).map((v,i,c) => i < 3 ? v*c[3]+bg[i]*(1-c[3]) : 1);
      const a = luminance(fg), b = luminance(bg), ratio = (Math.max(a,b)+.05)/(Math.min(a,b)+.05);
      const size = parseFloat(style.fontSize), large = size >= 24 || (size >= 18.66 && +style.fontWeight >= 700);
      if (ratio < (large ? 3 : 4.5)) errors.push(`Contrast ${ratio.toFixed(2)}: ${label}`);
    }
    return errors;
  });
  assert.deepEqual(errors, []);
}
async function shot(page, label, width, mode) {
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth), false, `Overflow: ${label}`);
  const file = `rowan-${label}-${width}-${mode}-en.png`;
  await page.screenshot({path:path.join(shots,file)});
  return file;
}
let browser, stage = 'server listen';
try {
  await new Promise((resolve,reject) => { server.once('error',reject); server.listen(0,'127.0.0.1',resolve); });
  stage = 'browser launch';
  browser = await chromium.launch({executablePath:'/home/kitsune/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome',headless:true});
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const [width,height] of [[390,844],[1280,900],[1440,900]]) for (const mode of ['normal','reduced','no-js']) {
    stage = `home ${width} ${mode}`;
    const context = await browser.newContext({viewport:{width,height},deviceScaleFactor:width === 390 ? 2 : 1,reducedMotion:mode === 'normal' ? 'no-preference' : 'reduce',javaScriptEnabled:mode !== 'no-js'});
    const page = await context.newPage(), requests = [];
    page.on('request',r => { if(r.url().includes('/scenes/')) requests.push(r.url()); });
    await page.goto(base,{waitUntil:'networkidle'});
    if(mode !== 'no-js') assert(!requests.some(url => !url.includes('mirror-lake')),'A later place loaded at arrival');
    // The canvas moved into a single shared backdrop stage. Still paths have none;
    // normal motion may also keep the still when this browser cannot create WebGL.
    const canvases = await page.locator('canvas').count();
    assert(mode === 'normal' ? canvases <= 1 : canvases === 0, 'More than one renderer, or motion on a still path');
    const resume = page.locator('#arrival [data-cta="resume-open"]');
    assert.equal(await resume.getAttribute('href'),'/resume');
    assert.equal(await resume.getAttribute('data-cta-source'),'home-hero');
    const rect = await resume.boundingBox();
    assert(rect && rect.y >= 0 && rect.y+rect.height <= height && rect.x >= 0 && rect.x+rect.width <= width,'Résumé outside hero viewport');
    const reel = page.locator('[data-hero-reel]');
    const caption = reel.locator('[data-cta="reel-case"]');
    assert.equal(await caption.getAttribute('data-cta-source'), 'home-hero');
    assert.match(await caption.getAttribute('href'), /^\/projects\/(ghosted|asheville-dispensary|vegavengers)\/$/);
    assert.equal(await reel.locator('video').getAttribute('preload'), 'none');
    if (width === 390) {
      const links = await page.locator('.hero-quiet').boundingBox(), screen = await reel.boundingBox();
      assert(screen.y >= links.y + links.height, 'Phone reel must follow the links');
      assert.equal(await page.locator('.hero-guide').isVisible(), false, 'Phone guide omitted to protect the words');
    } else if (mode !== 'no-js') {
      const guide = await page.locator('.hero-guide').boundingBox();
      for (const selector of ['.hero-words', '.reel-bezel', '.reel-caption']) {
        const box = await page.locator(selector).boundingBox();
        assert(!(guide.x < box.x+box.width && guide.x+guide.width > box.x && guide.y < box.y+box.height && guide.y+guide.height > box.y), `Guide covers ${selector}`);
      }
    }
    if (mode !== 'no-js') {
      const video = reel.locator('video'), pause = reel.locator('button');
      await pause.waitFor({state:'visible'});
      if (mode === 'reduced') {
        assert.equal(await pause.getAttribute('aria-label'), 'Play reel');
        assert.equal(await video.getAttribute('src'), null, 'Reduced motion must not load video');
        assert.match(await video.getAttribute('poster'), /ghosted.webp$/);
      } else {
        // A browser may refuse autoplay. Explicit Play is always available.
        if (await pause.getAttribute('aria-label') === 'Play reel') await pause.click();
        await pause.click();
        assert.equal(await pause.getAttribute('aria-label'), 'Play reel');
        assert.equal(await video.evaluate(el => el.paused), true);
      }
    }
    assert.equal(await page.locator('#work [data-painted-place]').count(),1,'Work must share one place');
    assert.deepEqual(await page.locator('.work-list > li').evaluateAll(items => items.map(item => item.id)),['project-ghosted','project-asheville-dispensary','project-vegavengers']);
    assert.deepEqual(await page.locator('.chapter-rail a').evaluateAll(items => items.map(item => item.hash)),sections.map(([id]) => `#${id}`));
    await surfaces(page);
    for(const [id,label,title] of sections) {
      stage = `${label} ${width} ${mode}`;
      const section = page.locator(`#${id}`);
      assert.equal(await section.getByRole('heading',{name:title,exact:true}).count(),1);
      await section.evaluate(el => el.scrollIntoView({block:'start',behavior:'instant'}));
      await page.waitForTimeout(350);
      const file = await shot(page,label,width,mode);
      findings.push(`| ${label}-${width}-${mode} | Read headings/copy on surfaces, no overflow | pass | shots/${file} |`);
    }
    if(mode === 'normal') for(const slug of ['ghosted','asheville-dispensary','vegavengers']) {
      await page.locator(`#project-${slug}`).scrollIntoViewIfNeeded();
      await shot(page,slug,width,mode);
    }
    await page.locator('footer').scrollIntoViewIfNeeded();
    await shot(page,'footer',width,mode);
    assert.equal(await page.locator('footer nav [data-cta="studio-open"]').getAttribute('href'),'/studio');
    stage = `studio ${width} ${mode}`;
    await page.goto(`${base}/studio/`,{waitUntil:'networkidle'});
    assert.equal(await page.getByRole('heading',{name:'Hire me for a project',exact:true}).count(),1);
    assert.equal(await page.locator('[data-painted-place="ecola"][data-hour="dusk"]').count(),1);
    assert.equal(await page.getByRole('link',{name:'Book a free 20-minute call',exact:true}).count(),1);
    await surfaces(page);
    const file = await shot(page,'studio',width,mode);
    findings.push(`| studio-${width}-${mode} | Read ways/prices, find booking | pass | shots/${file} |`);
    await context.close();
  }
} catch(error) {
  findings.push(`| ${stage} | Browser verification | FAIL/BLOCKED: ${error.message.replaceAll('\n',' ')} | none |`);
  process.exitCode = 1;
} finally {
  await browser?.close(); server.close();
  fs.writeFileSync(path.join(out,'persona-run.md'),'# Rowan: hiring manager, English, first visit from an application\n\nLocal build; public content only; no sends.\n\n| Id | Flow | Result | Shot |\n|---|---|---|---|\n'+findings.join('\n')+'\n');
  console.log(findings.join('\n'));
}

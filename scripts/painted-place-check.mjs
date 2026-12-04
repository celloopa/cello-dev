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
  ['arrival', 'hero', 'Hi, I’m Cello.'], ['work', 'work', 'Selected Case Studies'],
  ['now', 'now', 'What I’m building now'], ['writing', 'writing', 'Writing and videos'],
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
async function captionRows(grid, alignText = false) {
  const rows = await grid.evaluate(el => {
    const rows = [];
    for (const panel of el.children) {
      const top = panel.getBoundingClientRect().top;
      let row = rows.find(row => Math.abs(row.top - top) <= 4);
      if (!row) rows.push(row = { top, slots: [] });
      const label = panel.querySelector('.part-label');
      row.slots.push({
        caption: label.getBoundingClientRect().top,
        title: label.querySelector('h2, h3').getBoundingClientRect().top,
        line: label.querySelector('p').getBoundingClientRect().top,
        link: label.querySelector('.part-link').getBoundingClientRect().top,
      });
    }
    return rows;
  });
  for (const row of rows) {
    assert(row.slots.length >= 2, 'Alignment check must compare peers in a row');
    for (const field of alignText ? ['caption', 'title', 'line', 'link'] : ['caption', 'title']) {
      const tops = row.slots.map(slot => slot[field]);
      assert(Math.max(...tops) - Math.min(...tops) <= 4, `${field} tops differ by more than 4px: ${tops.join(', ')}`);
    }
  }
}
async function stillCoverage(scope) {
  const coverage = await scope.locator('[data-part-still]').evaluateAll(stages => stages.flatMap(stage => {
    const face = stage.querySelector('.still-review, .still-drop');
    if (!face) return [];
    const picture = stage.getBoundingClientRect(), art = face.getBoundingClientRect();
    return [art.width * art.height / (picture.width * picture.height)];
  }));
  assert(coverage.length > 0, 'Still coverage must measure a dock or drop zone');
  for (const filled of coverage) assert(filled >= .7, `Still fills only ${(filled * 100).toFixed(1)}% of its picture area`);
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
      assert(await reel.locator(mode === 'no-js' ? 'noscript img' : 'video').evaluate(el => el.clientWidth) >= 290, 'Phone reel needs 290 CSS pixels for its source text');
    }
    if (mode !== 'no-js') {
      await page.waitForFunction(() => document.querySelector('.hero-avatar')?.getAttribute('src'));
      assert.equal(await page.locator('.hero-avatar').isVisible(), true, 'Sitting guide is shown at both widths');
      const guide = await page.locator('.hero-guide').boundingBox();
      for (const selector of ['.hero-name', '.hero-line', '.hero-actions', '.reel-bezel', '.reel-caption', '.bar-start', '.chapter-rail']) {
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
    // Read settled colours: the Play click leaves a hover transition running.
    await page.evaluate(() => Promise.all(document.getAnimations().filter(a => a instanceof CSSTransition).map(a => a.finished.catch(() => {}))));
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
    stage = `home parts ${width} ${mode}`;
    const strip = page.locator('#parts');
    assert.equal(await strip.getByRole('heading', { name: 'Parts', exact: true }).count(), 1);
    assert.equal(await strip.locator('[data-part-stage]').count(), 1);
    assert.equal(await strip.locator('[data-painted-place]').count(), 0, 'Parts shares the Work place');
    assert.equal(await page.locator('#work > #parts').count(), 1);
    assert.equal(await strip.locator('[data-part-still]').count(), 2);
    const stripHeight = await strip.evaluate(el => el.getBoundingClientRect().height);
    assert(stripHeight <= (width === 390 ? 844 : 1080), `Parts strip too tall: ${stripHeight}`);
    findings.push(`| strip-height-${width}-${mode} | ${stripHeight.toFixed(1)}px | pass | CSS layout |`);
    await strip.scrollIntoViewIfNeeded();
    for (const theme of ['light', 'dark']) {
      await page.locator('html').evaluate((el, theme) => { el.dataset.theme = theme; }, theme);
      // Measure after the theme's colour transitions settle, not mid-fade.
      await page.waitForFunction(() => !document.getAnimations().some(a => a.constructor.name === 'CSSTransition' && a.playState === 'running'), null, { timeout: 5000 }).catch(() => {});
      await surfaces(page);
      if (width === 1440) {
        await captionRows(strip.locator('.home-parts-grid'), true);
        await stillCoverage(strip);
      }
      if (mode === 'no-js') assert.equal(await strip.getByText('Still demo. Enable JavaScript to try it.', { exact: true }).count(), 1);
      const file = await shot(page, 'home-parts', width, `${mode}-${theme}`);
      findings.push(`| home-parts-${width}-${mode}-${theme} | One live specimen and two still tiles on Work place | pass | shots/${file} |`);
    }
    await page.locator('html').evaluate(el => { el.dataset.theme = 'dark'; });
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
    for (const route of ['/parts/', '/parts/keep-reject/', '/parts/review-dock/', '/parts/drop-zone/', '/parts/ai-callout/']) {
      for (const theme of ['light', 'dark']) {
        stage = `${route} ${width} ${mode} ${theme}`;
        await page.goto(`${base}${route}`, { waitUntil: 'networkidle' });
        await page.locator('html').evaluate((el, theme) => { el.dataset.theme = theme; }, theme);
      // Measure after the theme's colour transitions settle, not mid-fade.
      await page.waitForFunction(() => !document.getAnimations().some(a => a.constructor.name === 'CSSTransition' && a.playState === 'running'), null, { timeout: 5000 }).catch(() => {});
        assert.equal(await page.locator('[data-painted-place="moss-falls"][data-hour="morning"]').count(), 1);
        const count = route === '/parts/' ? 4 : 1;
        assert.equal(await page.locator('[data-part-stage]').count(), count);
        assert.equal(await page.locator('meta[property="og:image"]').count(), 1);
        assert.equal(await page.locator('main h1').count(), 1);
        await surfaces(page);
        if (width === 1440) {
          await captionRows(page.locator(route === '/parts/' ? '.parts-grid' : '.parts-more-grid'));
          const edges = await page.evaluate(() => {
            const index = document.querySelector('.parts-grid');
            const heading = document.querySelector(index ? '.parts-header h1' : '.parts-more h2');
            const caption = document.querySelector(index ? '.parts-grid .part-label h2' : '.parts-more-grid .part-label h3');
            // h2's box includes padding; its text begins after that inset.
            const headingLeft = heading.getBoundingClientRect().left + parseFloat(getComputedStyle(heading).paddingLeft);
            const stage = document.querySelector('.part-detail > .ghosted-stage');
            const label = document.querySelector('.parts-detail-label');
            return { headingLeft, captionLeft: caption.getBoundingClientRect().left,
              heightDifference: stage ? Math.abs(stage.getBoundingClientRect().height - label.getBoundingClientRect().height) : 0 };
          });
          assert(Math.abs(edges.headingLeft - edges.captionLeft) <= 1, 'Heading text must start at the grid text edge');
          assert(edges.heightDifference <= 1, 'Detail specimen and label columns must share their full height');
          if (route !== '/parts/') await stillCoverage(page.locator('.parts-more-grid'));
        }
        if (mode === 'no-js') {
          assert.equal(await page.getByText('Still demo. Enable JavaScript to try it.', { exact: true }).count(), count);
          for (const stage of await page.locator('[data-part-stage]').all()) assert((await stage.innerText()).length > 60, 'SSR specimen is empty');
        } else {
          // astro-island is display: contents, so scroll its stage into view to trigger client:visible.
          for (const stage of await page.locator('[data-part-stage]').all()) {
            await stage.scrollIntoViewIfNeeded();
            const island = stage.locator('astro-island').first();
            if (await island.count()) await page.waitForFunction(el => !el.hasAttribute('ssr'), await island.elementHandle());
          }
          if (route === '/parts/keep-reject/') {
            await page.getByRole('button', { name: 'Reject', exact: true }).focus();
            await page.keyboard.press('Enter');
            await page.getByRole('status').filter({ hasText: 'Original restored.' }).waitFor();
            if (mode === 'reduced') assert.equal(await page.locator('.lp-fx').count(), 0);
            await page.getByRole('button', { name: 'Reset', exact: true }).press('Enter');
            await page.getByRole('button', { name: 'Keep', exact: true }).press('Space');
            await page.getByRole('status').filter({ hasText: 'Changes kept.' }).waitFor();
          }
          if (route === '/parts/review-dock/') {
            await page.getByRole('button', { name: 'By section (2)', exact: true }).press('Enter');
            await page.locator('.review-dock-sections').getByRole('button', { name: 'Decline', exact: true }).first().press('Enter');
            await page.getByText('Opening: changes declined.', { exact: true }).waitFor();
            await page.locator('.review-dock-sections').getByRole('button', { name: 'Undo', exact: true }).press('Enter');
            await page.getByText('Opening: changes restored.', { exact: true }).waitFor();
          }
          if (route === '/parts/drop-zone/') {
            await page.locator('input[type=file]').setInputFiles({ name: 'synthetic-resume.pdf', mimeType: 'application/pdf', buffer: Buffer.from('synthetic demo, no personal data') });
            await page.getByRole('status').filter({ hasText: 'The file stayed on your device. Nothing uploaded.' }).waitFor();
            if (mode === 'reduced') assert.equal(await page.locator('[data-part-stage]').evaluate(el => el.getAnimations({ subtree: true }).length), 0);
          }
          if (route === '/parts/ai-callout/') {
            await page.getByRole('button', { name: 'Tailor my resume', exact: true }).press('Enter');
            await page.getByRole('status').filter({ hasText: 'Demo ready. No AI request was made.' }).waitFor();
          }
        }
        const file = await shot(page, route.replaceAll('/', '-'), width, `${mode}-${theme}`);
        findings.push(`| ${route}-${width}-${mode}-${theme} | Surfaces, still states, keyboard decisions | pass | shots/${file} |`);
      }
    }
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

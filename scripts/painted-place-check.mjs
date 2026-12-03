// Quick review as Rowan, a potential collaborator looking for fit and a way to book.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from 'playwright-core';
const out = process.env.TMPDIR.replace(/\/tmp$/, '');
const findings = [];
const server = http.createServer((req, res) => {
  let file = path.join(process.cwd(), 'dist', new URL(req.url, 'http://localhost').pathname);
  if (fs.existsSync(file) && fs.statSync(file).isDirectory()) file = path.join(file, 'index.html');
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end(); }
  const types = {'.html':'text/html','.css':'text/css','.js':'text/javascript','.webp':'image/webp','.svg':'image/svg+xml','.woff2':'font/woff2','.json':'application/json'};
  res.setHeader('Content-Type', types[path.extname(file)] ?? 'application/octet-stream');
  fs.createReadStream(file).pipe(res);
});
let browser;
try {
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen(0, '127.0.0.1', resolve); });
  browser = await chromium.launch({ executablePath: '/home/kitsune/.cache/ms-playwright/chromium-1248/chrome-linux64/chrome', headless: true });
  const base = `http://127.0.0.1:${server.address().port}`;
  for (const [width, height] of [[390,844],[1440,900]]) {
    const ctx = await browser.newContext({viewport:{width,height}, deviceScaleFactor: width === 390 ? 2 : 1});
    const page = await ctx.newPage();
    const requests = [];
    page.on('request', r => { if(r.url().includes('/scenes/')) requests.push(r.url()); });
    await page.goto(base, {waitUntil:'networkidle'});
    await page.getByRole('heading',{name:'Hi, I’m Cello.'}).waitFor();
    if (requests.some(url => !url.includes('mirror-lake'))) throw new Error('A later place loaded at arrival');
    if (await page.locator('canvas').count()) throw new Error('Unexpected canvas');
    for (const [id, label] of [['arrival','hero'],['project-asheville-dispensary','asheville'],['project-vegavengers','vegavengers'],['project-ghosted','ghosted'],['contact','contact']]) {
      await page.locator(`#${id}`).scrollIntoViewIfNeeded();
      await page.waitForTimeout(350);
      await page.screenshot({path:`${out}/rowan-${label}-${width}-en.png`});
      const layout = await page.evaluate(() => ({width:innerWidth, scroll:document.documentElement.scrollWidth}));
      if (layout.scroll > layout.width) throw new Error(`Overflow ${label} ${width}`);
      findings.push(`| ${label}-${width} | Read words on a surface | pass | rowan-${label}-${width}-en.png |`);
    }
    await page.locator('footer').scrollIntoViewIfNeeded();
    await page.screenshot({path:`${out}/rowan-footer-${width}-en.png`});
    await ctx.close();
    for (const mode of ['reduced','no-js']) {
      const context = await browser.newContext({viewport:{width,height},reducedMotion:'reduce',javaScriptEnabled:mode !== 'no-js'});
      const p = await context.newPage(); await p.goto(base, {waitUntil:'networkidle'});
      if (!(await p.locator('#arrival').getByRole('link',{name:'Book a free 20-minute call',exact:true}).isVisible())) throw new Error(`${mode}: booking missing`);
      await p.screenshot({path:`${out}/rowan-${mode}-${width}-en.png`});
      findings.push(`| ${mode}-${width} | Read arrival and book | pass | rowan-${mode}-${width}-en.png |`);
      await context.close();
    }
  }
} catch (error) {
  findings.push(`| browser | Layout and motion review | BLOCKED: ${error.message.replaceAll('\n',' ')} | none |`);
  process.exitCode = 1;
} finally {
  await browser?.close(); server.close();
  fs.writeFileSync(`${out}/persona-run.md`, '# Rowan: collaborator, English, first visit\n\nLocal built site, no seeded or personal data.\n\n| Id | Flow | Result | Shot |\n|---|---|---|---|\n'+findings.join('\n')+'\n');
  console.log(findings.join('\n'));
}

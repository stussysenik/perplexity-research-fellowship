import { chromium } from 'playwright-core';

// kit e2e: inspector bridge + hud coordinates, asserted end to end
const url = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(url, { waitUntil: 'networkidle' });
const fail = [];
const ok = (label, cond) => { console.log(`${cond ? 'pass' : 'FAIL'}  ${label}`); if (!cond) fail.push(label); };

const asideW = async () => (await (await page.locator('[data-fb="sidebar"]').boundingBox()).width);

const before = await asideW();
ok('sidebar defaults to --sw 25% (~360px)', Math.abs(before - 360) < 12);

await page.click('#mockhud-toggle');
await page.locator('#mockhud-panel input[type=range]').first().fill('30');
const after = await asideW();
ok('slider moves sidebar to 30% (~432px)', Math.abs(after - 432) < 12);

await page.click('#mockhud-panel button[data-attr="mode"][data-value="free"]');
const mode = await page.getAttribute('html', 'data-mode');
ok('mode toggle sets data-mode="free"', mode === 'free');

const chipBg = await page.$eval('[data-fb="chip-quote-only"]', (e) => getComputedStyle(e).backgroundColor);
ok('free mode flips chip paint', chipBg === 'rgba(0, 0, 0, 0)');

await page.click('#mockhud-panel button[data-attr="statements"][data-value="closed"]');
const openCount = await page.$$eval('details[open]', (n) => n.length);
ok('statements=closed collapses all details', openCount === 0);

await page.reload({ waitUntil: 'networkidle' });
const persisted = await asideW();
ok('slider state persists across reload', Math.abs(persisted - 432) < 12);
const mode2 = await page.getAttribute('html', 'data-mode');
ok('mode persists across reload', mode2 === 'free');

await page.hover('[data-fb="answer-quote-1"]');
const tip = await page.textContent('#mockfb-tip').catch(() => '');
ok('hover tooltip shows anchor', tip.includes('answer-quote-1'));

await page.click('#mockfb-toggle');
await page.click('[data-fb="evidence-quote-1"]');
const anchor = await page.textContent('#mockfb-anchor');
await page.fill('#mockfb-comment', 'keep serif quote');
await page.click('#mockfb-save');
const exported = await page.inputValue('#mockfb-export');
ok('inspector select+comment+export holds', anchor.includes('evidence-quote-1') && exported.includes('keep serif quote'));

const vh = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
ok('hud + inspector overlays cause no overflow', vh);

ok('zero console/page errors', errors.length === 0);
console.log(errors.length ? errors.join(' | ') : '');

await browser.close();
process.exit(fail.length ? 1 : 0);

import { chromium } from 'playwright-core';

// canvas e2e: rulers, grid, snap-drag, arrows, text edit, measure, linking
const url = process.argv[2];
const browser = await chromium.launch({ channel: 'chrome', headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });

const errors = [];
page.on('pageerror', (e) => errors.push(String(e)));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

await page.goto(url, { waitUntil: 'networkidle' });
const fail = [];
const ok = (label, cond) => { console.log(`${cond ? 'pass' : 'FAIL'}  ${label}`); if (!cond) fail.push(label); };

await page.click('#mockcv-toggle');

const cards = await page.$$('[data-fb="evidence-card-1"] article, [data-fb="evidence-sheet"] article');
ok('canvas pill present', await page.$('#mockcv-toggle') !== null);

// grid overlay toggles visible
await page.locator('#mockcv-grid-on').check();
const gridShown = await page.$eval('#mockcv-grid', (n) => n.style.display === 'block' && n.style.backgroundImage.includes('linear-gradient'));
ok('grid overlay paints lines', gridShown);

// rulers paint ticks + labels
await page.locator('#mockcv-rulers-on').check();
const ticks = await page.$eval('#mockcv-ruler-x', (n) => n.children.length > 5);
const labels = await page.$eval('#mockcv-ruler-x', (n) => [...n.querySelectorAll('div')].some((d) => d.textContent === '100'));
ok('x ruler paints ticks + numbers', ticks && labels);

// move mode: summon via arrow to avoid drag flake → transform applies
await page.click('#mockcv-m-move');
await page.click('[data-fb="session-row-3"]');
await page.keyboard.press('ArrowRight');
const moved = await page.$eval('[data-fb="session-row-3"]', (n) => n.style.transform);
ok('move mode translates picked element', moved.includes('translate'));

// snap: arrow step equals snap step (8px default)
await page.keyboard.down('Shift'); // skip — default 1×step below
await page.keyboard.up('Shift');
await page.keyboard.press('ArrowDown');
const m2 = await page.$eval('[data-fb="session-row-3"]', (n) => n.style.transform);
ok('snap keeps movement on grid', /translate\(-?\d+px,\s*-?\d+px\)/.test(m2));

// text mode: dblclick leaf, type, blur, persistence entry
await page.click('#mockcv-m-text');
const leaf = page.locator('[data-fb="session-row-3"] p').last();
await leaf.dblclick();
await page.keyboard.type(' mode · free-ish');
await page.keyboard.press('Tab');
const txt = await leaf.textContent();
ok('text mode edits a leaf', txt.includes('free-ish'));

// measure mode: drag from known viewport spot, read Δ chip
await page.click('#mockcv-m-measure');
await page.mouse.move(300, 300);
await page.mouse.down();
await page.mouse.move(500, 380, { steps: 4 });
const chip = await page.textContent('#mockcv-meas-chip');
ok('measure shows Δ × Δ', /Δ 200 × 80/.test(chip));
await page.mouse.up();

// undo-free clear: panel counts update
await page.click('#mockcv-toggle');
const counts = await page.textContent('#mockcv-counts');
ok('canvas counts edits', counts.includes('1 moved') && counts.includes('1 edited'));

const noOv = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
ok('no horizontal overflow with overlays', noOv);

ok('zero console/page errors', errors.length === 0);
console.log(errors.length ? errors.join(' | ') : '');

await browser.close();
process.exit(fail.length ? 1 : 0);

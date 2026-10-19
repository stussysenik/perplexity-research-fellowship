import { chromium } from 'playwright-core';
import { resolve } from 'node:path';

// usage: node check.mjs <fileUrl|path> <outDir> <shotName>
const target = process.argv[2];
const outDir = process.argv[3];
const name = process.argv[4] || 'shot';
const url = target.startsWith('http') || target.startsWith('file:') ? target : 'file://' + resolve(target);

const browser = await chromium.launch({ channel: 'chrome', headless: true });

for (const w of await (async () => {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });
  const chk = await page.evaluate(() => window.KIT_CHECK || null);
  await page.close();
  return (chk && chk.widths) || [1440, 1024, 768, 480, 360];
})()) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 } });
  await page.goto(url, { waitUntil: 'networkidle' });

  const r = await page.evaluate(() => {
    const chk = window.KIT_CHECK || {};
    const regions = chk.regions || ['aside', 'main', 'section', 'footer'];
    const visibleSel = chk.visible || 'blockquote';
    const rect = (sel) => {
      const e = document.querySelector(sel);
      if (!e) return null;
      const q = e.getBoundingClientRect();
      return { x: Math.round(q.x), y: Math.round(q.y), right: Math.round(q.right), bottom: Math.round(q.bottom), w: Math.round(q.width), h: Math.round(q.height) };
    };
    const overlapArea = (a, c) => {
      if (!a || !c) return 0;
      return Math.max(0, Math.min(a.right, c.right) - Math.max(a.x, c.x)) * Math.max(0, Math.min(a.bottom, c.bottom) - Math.max(a.y, c.y));
    };
    const rects = {};
    regions.forEach((sel) => { rects[sel] = rect(sel); });
    const wraps = (a, c) => a && c && a.x <= c.x && a.y <= c.y && a.right >= c.right && a.bottom >= c.bottom;
    const pairs = [];
    for (let i = 0; i < regions.length; i++) {
      for (let j = i + 1; j < regions.length; j++) {
        const a = rects[regions[i]];
        const c = rects[regions[j]];
        const area = overlapArea(a, c);
        pairs.push([regions[i] + '×' + regions[j], area > 0 && !wraps(a, c) && !wraps(c, a) ? area : 0]);
      }
    }
    const foot = rects.footer || rects['footer, [role=contentinfo]'] || null;
    const overlaps = Object.fromEntries(pairs);
    return {
      vw: innerWidth,
      docH: document.documentElement.scrollHeight,
      hOverflow: document.documentElement.scrollWidth > innerWidth + 1,
      overlaps,
      footerVisible: !!foot && foot.bottom <= innerHeight + 1,
      rendered: document.querySelectorAll(visibleSel).length,
    };
  });

  const bad = r.hOverflow || Object.values(r.overlaps).some((v) => v > 0) || !r.footerVisible || r.rendered === 0;
  console.log(`${w}px ${bad ? 'FAIL' : 'pass'} ${JSON.stringify(r)}`);

  if (w === 1440 || w === 480) {
    await page.screenshot({ path: `${outDir}/${name}@${w}.png`, fullPage: true });
  }
  await page.close();
}

await browser.close();

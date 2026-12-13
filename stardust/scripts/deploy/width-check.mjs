#!/usr/bin/env node
/**
 * Width check: content stays in the column on wide screens (Jack, 2026-12-12: "content can go
 * full width ONLY with specific requirements and it should not be overriden lightly").
 *
 * Section backgrounds may bleed to the edges; the content inside may not. For every page and
 * every block (and default content) the check takes the union of the visible text and media
 * boxes, clipped to any scrolling or clipping box inside the block (a carousel's off-screen
 * slides don't count), and fails when it is wider than the cap.
 *
 * A block may go wider only when it is listed in FULL_WIDTH below, with the reason. Adding an
 * entry is a design decision for Jack, never a way to make the check pass.
 *
 *   node stardust/scripts/deploy/width-check.mjs [origin] [--paths /a/,/b/] [--widths 2560,3440] [--cap 1280]
 *
 * origin defaults to http://localhost:3001 (aem-up-local); the pages default to the origin's
 * sitemap.xml (falling back to www's). Exit 1 when any block is too wide.
 */
import { chromium } from 'playwright';

/** Blocks allowed past the cap, by class list as it renders ('explainer wide'), with the reason. */
const FULL_WIDTH = {};

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(name);
  return i >= 0 ? args[i + 1] : fallback;
};
const origin = (args[0] && !args[0].startsWith('--') ? args[0] : 'http://localhost:3001').replace(/\/$/, '');
const widths = opt('--widths', '2560,3440').split(',').map(Number);
const cap = Number(opt('--cap', 1280));

async function pages() {
  const list = opt('--paths');
  if (list) return list.split(',').filter(Boolean);
  for (const host of [origin, 'https://www.jackzhaojin.com']) {
    try {
      // eslint-disable-next-line no-await-in-loop
      const res = await fetch(`${host}/sitemap.xml`);
      // eslint-disable-next-line no-await-in-loop
      if (res.ok) return [...(await res.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
    } catch { /* next host */ }
  }
  throw new Error('no sitemap; pass --paths');
}

function measure(capW) {
  const LEAF = 'p, h1, h2, h3, h4, h5, h6, li, img, pre, svg, canvas, video, iframe, table, figcaption, blockquote, button, dt, dd';
  const units = [...document.querySelectorAll('main .section > div > .block, main .section > .default-content-wrapper')];
  const rows = [];
  units.forEach((unit) => {
    let left = Infinity;
    let right = -Infinity;
    unit.querySelectorAll(LEAF).forEach((el) => {
      if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return;
      const cs = getComputedStyle(el);
      if (cs.visibility === 'hidden' || cs.opacity === '0') return;
      let { left: l, right: r } = el.getBoundingClientRect();
      const box = el.getBoundingClientRect();
      if (box.width < 2 || box.height < 2) return;
      // clip to every clipping or scrolling ancestor inside the unit
      for (let a = el.parentElement; a && a !== unit.parentElement; a = a.parentElement) {
        const ox = getComputedStyle(a).overflowX;
        if (ox !== 'visible') {
          const ab = a.getBoundingClientRect();
          l = Math.max(l, ab.left);
          r = Math.min(r, ab.right);
        }
      }
      if (r - l < 2) return;
      left = Math.min(left, l);
      right = Math.max(right, r);
    });
    if (right < 0) return;
    const width = Math.round(right - left);
    if (width > capW) {
      const name = unit.classList.contains('default-content-wrapper') ? 'default content'
        : unit.className.replace(/\bblock\b/, '').replace(/\s+/g, ' ').trim();
      rows.push({ name, width });
    }
  });
  return rows;
}

const paths = await pages();
const browser = await chromium.launch();
const fails = [];
for (const width of widths) {
  const ctx = await browser.newContext({ viewport: { width, height: 1400 } });
  for (const path of paths) {
    const page = await ctx.newPage();
    try {
      await page.goto(origin + path, { waitUntil: 'networkidle', timeout: 60000 });
      const height = await page.evaluate(() => document.documentElement.scrollHeight);
      for (let y = 0; y < height; y += 1200) {
        await page.evaluate((v) => window.scrollTo(0, v), y);
        await page.waitForTimeout(100);
      }
      await page.waitForTimeout(500);
      const rows = await page.evaluate(measure, cap);
      rows.filter((r) => !FULL_WIDTH[r.name]).forEach((r) => fails.push(`${width} ${path} ${r.name}: ${r.width}px`));
    } catch (e) {
      fails.push(`${width} ${path} could not be checked: ${String(e.message || e).slice(0, 120)}`);
    }
    await page.close();
  }
  await ctx.close();
}
await browser.close();

console.log(`width-check ${origin}: ${paths.length} pages at ${widths.join(', ')} px, cap ${cap} px`);
if (fails.length) {
  fails.forEach((f) => console.log(`  WIDE ${f}`));
  console.log('width-check: FAIL (content past the column; see FULL_WIDTH in this script before allowing it)');
  process.exit(1);
}
console.log('width-check: PASS');

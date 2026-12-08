// Regenerates public/og-image.png (social preview, 1200x630) from src/content/site.yaml.
// Usage: node scripts/og-image.mjs   (needs a Chromium: `npx playwright install chromium`, or CHROME_PATH=/path/to/chrome)
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';
import { chromium } from 'playwright';

const site = parse(readFileSync('src/content/site.yaml', 'utf8'));
const pick = (v) => (typeof v === 'string' ? v : v.en ?? v.fr);
const font = (pkg, file) => `data:font/woff2;base64,${readFileSync(`node_modules/@fontsource-variable/${pkg}/files/${file}`).toString('base64')}`;
const [first, ...rest] = site.name.split(' ');
const { accent, accent2 = '#22D3EE' } = site.theme;
const role = `${pick(site.title)} · ${typeof site.title === 'string' ? '' : site.title.fr}`.replace(/ · $/, '');

const html = `<!doctype html><html><head><style>
@font-face { font-family: SG; src: url(${font('space-grotesk', 'space-grotesk-latin-wght-normal.woff2')}) format('woff2'); font-weight: 300 700; }
@font-face { font-family: JB; src: url(${font('jetbrains-mono', 'jetbrains-mono-latin-wght-normal.woff2')}) format('woff2'); font-weight: 100 800; }
* { margin: 0; box-sizing: border-box; }
body { width: 1200px; height: 630px; background: #07080d; color: #eef0f6; font-family: SG; position: relative; overflow: hidden; }
.grid { position: absolute; inset: 0; background-image: linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px); background-size: 60px 60px; mask-image: radial-gradient(ellipse 90% 90% at 30% 30%, black 20%, transparent 80%); }
.o { position: absolute; border-radius: 50%; filter: blur(90px); opacity: .45; }
.o1 { width: 520px; height: 520px; background: ${accent}; left: -120px; top: -160px; }
.o2 { width: 460px; height: 460px; background: ${accent2}; right: -80px; bottom: -200px; opacity: .3; }
.wrap { position: absolute; inset: 0; padding: 84px 90px; display: flex; flex-direction: column; justify-content: space-between; }
.chip { font-family: JB; font-size: 22px; color: #9b9fb4; display: flex; align-items: center; gap: 14px; }
.dot { width: 12px; height: 12px; border-radius: 50%; background: ${accent2}; box-shadow: 0 0 18px ${accent2}; }
h1 { font-size: 150px; line-height: .86; letter-spacing: -6px; font-weight: 700; }
h1 span { background: linear-gradient(100deg, ${accent}, ${accent2}); -webkit-background-clip: text; color: transparent; }
.foot { display: flex; justify-content: space-between; align-items: end; font-family: JB; font-size: 24px; color: #9b9fb4; }
.foot b { color: #eef0f6; font-weight: 500; font-size: 21px; white-space: nowrap; }
</style></head><body><div class="grid"></div><div class="o o1"></div><div class="o o2"></div>
<div class="wrap"><div class="chip"><span class="dot"></span>${role}</div>
<h1>${first}<br><span>${rest.join(' ')}</span></h1>
<div class="foot"><b>${(site.heroStack ?? []).join(' · ')}</b><span>${new URL(site.seo.siteUrl).host}</span></div></div></body></html>`;

const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.setContent(html, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: 'public/og-image.png' });
await browser.close();
console.log('public/og-image.png written');

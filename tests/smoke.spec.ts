import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

// Read what the site should show from the content files, so this test follows your edits.
const site = parse(readFileSync('src/content/site.yaml', 'utf8'));
const ui = parse(readFileSync('src/content/ui.yaml', 'utf8'));
const pick = (v: string | { fr: string; en?: string }, lang: 'fr' | 'en') => (typeof v === 'string' ? v : (lang === 'en' ? v.en : v.fr) ?? v.fr);
const enabled = site.sections.filter((s: { id: string; enabled: boolean }) => s.enabled && s.id !== 'hero');

for (const [lang, path] of [['fr', '/'], ['en', '/en/']] as const) {
  test(`${lang} page loads with every enabled section and no console errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', (e) => errors.push(e.message));
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', lang);
    for (const word of site.name.split(' ')) await expect(page.locator('h1')).toContainText(word);
    for (const s of enabled) {
      await expect(page.locator(`section#${s.id} h2`)).toBeVisible();
      if (ui.sectionTitles[s.id] && !s.title && s.id !== 'contact') {
        await expect(page.locator(`section#${s.id} h2`)).toHaveText(pick(ui.sectionTitles[s.id], lang));
      }
    }
    expect(errors).toEqual([]);
  });
}

test('CV link returns the PDF', async ({ request }) => {
  const res = await request.get(site.cv.file);
  expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
});

test('theme toggle persists after reload', async ({ page }) => {
  await page.goto('/');
  const before = await page.evaluate(() => document.documentElement.classList.contains('dark'));
  await page.click('#theme-toggle');
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.classList.contains('dark'))).toBe(!before);
});

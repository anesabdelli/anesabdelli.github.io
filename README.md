# Anes Abdelli · Portfolio

Source of [anesabdelli.github.io](https://anesabdelli.github.io/) (French) and [anesabdelli.github.io/en/](https://anesabdelli.github.io/en/) (English).

Built with [Astro](https://astro.build), TypeScript and Tailwind CSS. Static site, deployed to GitHub Pages by GitHub Actions on every push to `main`.

## How to edit the content

Everything lives in `src/content/`. Edit on github.com (open the file, click the pencil, "Commit changes") or locally, then push to `main`. The site rebuilds and goes live in about two minutes. If you make a typo in a file, the build fails, the old site stays online, and the Actions tab tells you which field is wrong.

- **Change a link (GitHub, LinkedIn, email):** `site.yaml` → `links` (and `email`).
- **Change title, hero sentence (`aboutLead`), about text, colours (`theme`):** `site.yaml`.
- **Hide or show a whole section:** `site.yaml` → `sections` → `enabled: false/true`.
- **Reorder sections:** move the lines in `site.yaml` → `sections`.
- **Add a project:** copy a block in `projects.yaml`, give it a new `id`, fill the fields. `featured: true` puts it in the big cards (the first featured project gets the wide card). `flow` lists the boxes of the architecture diagram drawn on the card, left to right. To show a picture instead, put it in `public/images/projects/` and its path in `image`.
- **Hide a project without deleting it:** `visible: false`. **Delete it:** remove its block.
- **Add a job / degree:** copy a block in `experience.yaml` / `education.yaml`. Dates are `"YYYY-MM"` (experience) or `"YYYY"` (education), and `end: present` for a current job.
- **Add skills:** `skills.yaml`, add to `items` or add a new group.
- **Add a brand-new section (e.g. Certifications):** create `src/content/sections/certifications.md` (see `_example.md`), then add `- { id: certifications, enabled: true }` to `sections` in `site.yaml`.
- **Replace the CV:** overwrite `public/cv/Anes_ABDELLI_CV.pdf` with the new PDF (keep the same name, or update `cv.file`).
- **French/English:** each text has `fr:` and `en:`. If you only write `fr:`, the English page shows the French text until you add `en:`.
- **Run locally:** `npm install`, then `npm run dev` and open `http://localhost:4321`.

## Run locally

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # production build in dist/
npm run check      # type and content checks
npx playwright test   # smoke tests (run `npx playwright install chromium` once first)
node scripts/og-image.mjs   # regenerate the social preview image from site.yaml
```

## Project structure

```
src/content/          # ALL the text and links of the site (YAML + Markdown)
src/content.config.ts # schema of each content file, checked at build time
src/components/       # one component per section, no hard-coded content
src/lib/              # i18n helper (FR/EN fallback) and content loaders
src/pages/            # / (French), /en/ (English), 404
public/               # CV PDF, images, favicon, social preview image
.github/workflows/    # build + deploy to GitHub Pages
```

## Custom domain (optional)

Add a `public/CNAME` file containing the domain, change `site` in `astro.config.mjs` and `seo.siteUrl` in `src/content/site.yaml`, then create the DNS records at your registrar: four `A` records to `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153` and a `CNAME` for `www` pointing to `anesabdelli.github.io`. Finally enable "Enforce HTTPS" in Settings → Pages.

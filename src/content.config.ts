import { defineCollection } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

/** Localized string: plain string (same in every language) or { fr, en? }. */
const L = z.union([z.string(), z.object({ fr: z.string(), en: z.string().optional() })]);
/** Localized list of strings. */
const LList = z.union([
  z.array(z.string()),
  z.object({ fr: z.array(z.string()), en: z.array(z.string()).optional() }),
]);
/** Diagram: boxes placed in % of the drawing, joined by arrows. */
const Diagram = z.object({
  title: L.optional(),
  nodes: z.array(z.object({ id: z.string(), label: L, sub: L.optional(), x: z.number().min(0).max(100), y: z.number().min(0).max(100) })).min(1),
  edges: z.array(z.object({ from: z.string(), to: z.string(), label: L.optional() })).default([]),
}).superRefine((d, ctx) => {
  const ids = new Set(d.nodes.map((n) => n.id));
  d.edges.forEach((e, i) => {
    for (const end of [e.from, e.to]) if (!ids.has(end)) ctx.addIssue({ code: 'custom', path: ['edges', i], message: `unknown node id "${end}"` });
  });
});

const Link = z.object({
  label: L,
  url: z.string().refine((u) => /^(https?:\/\/|mailto:|\/)/.test(u), 'must start with https://, mailto: or /'),
  icon: z.enum(['github', 'linkedin', 'mail', 'external', 'demo', 'download']).optional(),
});

/** Parse a YAML file holding a single object into one entry with id "main". */
const single = (text: string) => [{ id: 'main', ...(parse(text) as Record<string, unknown>) }];
/** Parse a YAML list, keeping the order of the file in an `order` field. */
const list = (text: string) => {
  const data = parse(text);
  if (!Array.isArray(data)) throw new Error('expected a YAML list (lines starting with "- ")');
  return data.map((item: Record<string, unknown>, order: number) => ({ ...item, order }));
};

const site = defineCollection({
  loader: file('src/content/site.yaml', { parser: single }),
  schema: z.object({
    name: z.string(),
    title: L,
    tagline: L,
    location: L,
    availability: L.optional(),
    heroStack: z.array(z.string()).default([]),
    heroDiagram: Diagram.optional(),
    aboutLead: L.optional(),
    aboutStatement: L.optional(),
    about: L,
    email: z.email(),
    photo: z.string().optional(),
    links: z.array(Link),
    cv: z.object({ file: z.string(), label: L, showInHero: z.boolean() }),
    contactForm: z.object({ endpoint: z.string() }),
    seo: z.object({
      siteUrl: z.url(),
      description: L,
      ogImage: z.string(),
      keywords: z.array(z.string()),
    }),
    theme: z.object({
      accent: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a hex colour like "#7C5CFF"'),
      accent2: z.string().regex(/^#[0-9a-fA-F]{6}$/, 'must be a hex colour like "#22D3EE"').default('#22D3EE'),
    }),
    sections: z.array(z.object({ id: z.string(), enabled: z.boolean(), nav: z.boolean().default(true), title: L.optional() })),
  }),
});

const experience = defineCollection({
  loader: file('src/content/experience.yaml', { parser: list }),
  schema: z.object({
    order: z.number(),
    company: z.string(),
    role: L,
    type: L.optional(),
    start: z.string().regex(/^\d{4}-\d{2}$/, 'start must be "YYYY-MM"'),
    end: z.union([z.literal('present'), z.string().regex(/^\d{4}-\d{2}$/, 'end must be "YYYY-MM" or present')]),
    location: L.optional(),
    summary: L.optional(),
    highlights: LList,
    stack: z.array(z.string()),
    visible: z.boolean().default(true),
  }),
});

const projects = defineCollection({
  loader: file('src/content/projects.yaml', { parser: list }),
  schema: z.object({
    order: z.number(),
    name: z.string(),
    subtitle: L,
    description: L,
    diagram: Diagram.optional(),
    highlights: LList,
    stack: z.array(L),
    links: z.array(Link).default([]),
    image: z.string().optional(),
    imageAlt: L.optional(),
    featured: z.boolean(),
    visible: z.boolean().default(true),
    badge: L.optional(),
    note: L.optional(),
  }),
});

const skills = defineCollection({
  loader: file('src/content/skills.yaml', { parser: list }),
  schema: z.object({ order: z.number(), label: L, items: z.array(L) }),
});

const education = defineCollection({
  loader: file('src/content/education.yaml', { parser: list }),
  schema: z.object({
    order: z.number(),
    school: z.string(),
    degree: L,
    start: z.string().regex(/^\d{4}$/, 'start must be "YYYY"'),
    end: z.string().regex(/^\d{4}$/, 'end must be "YYYY"'),
    location: L.optional(),
    details: L.optional(),
    visible: z.boolean().default(true),
  }),
});

const languages = defineCollection({
  loader: file('src/content/languages.yaml', { parser: list }),
  schema: z.object({ order: z.number(), name: L, level: L }),
});

const volunteering = defineCollection({
  loader: file('src/content/volunteering.yaml', { parser: list }),
  schema: z.object({
    order: z.number(),
    organisation: z.string(),
    location: L.optional(),
    since: z.string().optional(),
    description: L,
    visible: z.boolean().default(true),
  }),
});

const ui = defineCollection({
  loader: file('src/content/ui.yaml', { parser: single }),
  schema: z.object({
    nav: z.object({ menu: L, close: L }),
    buttons: z.object({
      viewProjects: L, downloadCv: L, contact: L, sourceCode: L, liveDemo: L, copyEmail: L, copied: L, send: L,
    }),
    sectionTitles: z.record(z.string(), L),
    contact: z.object({ heading: L, intro: L, formName: L, formEmail: L, formMessage: L }),
    present: L,
    since: L,
    skipToContent: L,
    switchLanguage: L,
    toggleTheme: L,
    newTab: L,
    notFound: L,
    backHome: L,
    privateCode: L,
    scroll: L,
    featured: L,
  }),
});

const sections = defineCollection({
  // <id>.md = French body (and the settings), optional <id>.en.md = English body.
  // Files starting with "_" are ignored (see lib/content.ts).
  loader: glob({
    pattern: '**/*.md',
    base: './src/content/sections',
    generateId: ({ entry }) => entry.replace(/\.md$/, ''),
  }),
  schema: z.object({
    id: z.string().optional(),
    title: z.object({ fr: z.string(), en: z.string().optional() }).optional(),
    enabled: z.boolean().default(true),
  }),
});

export const collections = { site, experience, projects, skills, education, languages, volunteering, ui, sections };

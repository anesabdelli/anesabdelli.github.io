import { getCollection, getEntry, render } from 'astro:content';

const byOrder = <T extends { data: { order: number } }>(a: T, b: T) => a.data.order - b.data.order;
const visibleOnly = <T extends { data: { visible?: boolean } }>(e: T) => e.data.visible !== false;

export async function getSite() {
  const entry = await getEntry('site', 'main');
  if (!entry) throw new Error('src/content/site.yaml is missing or empty');
  return entry.data;
}

export async function getUi() {
  const entry = await getEntry('ui', 'main');
  if (!entry) throw new Error('src/content/ui.yaml is missing or empty');
  return entry.data;
}

export const getExperience = async () => (await getCollection('experience')).filter(visibleOnly).sort(byOrder).map((e) => e.data);
export const getProjects = async () => (await getCollection('projects')).filter(visibleOnly).sort(byOrder).map((e) => e.data);
export const getSkills = async () => (await getCollection('skills')).sort(byOrder).map((e) => e.data);
export const getEducation = async () => (await getCollection('education')).filter(visibleOnly).sort(byOrder).map((e) => e.data);
export const getLanguages = async () => (await getCollection('languages')).sort(byOrder).map((e) => e.data);
export const getVolunteering = async () => (await getCollection('volunteering')).filter(visibleOnly).sort(byOrder).map((e) => e.data);

export const BUILT_IN = ['hero', 'about', 'experience', 'projects', 'skills', 'journey', 'education', 'languages', 'volunteering', 'contact'] as const;
export type BuiltIn = (typeof BUILT_IN)[number];

/** Custom Markdown sections from src/content/sections, keyed by id (file name). */
export async function getCustomSections() {
  const all = (await getCollection('sections')).filter((e) => !e.id.split('/').pop()!.startsWith('_'));
  const map = new Map<string, { title: { fr: string; en?: string }; enabled: boolean; fr: (typeof all)[number]; en?: (typeof all)[number] }>();
  for (const entry of all.filter((e) => !e.id.endsWith('.en'))) {
    const id = entry.data.id ?? entry.id;
    if (!entry.data.title) throw new Error(`src/content/sections/${entry.id}.md: "title" is required (e.g. title: { fr: ..., en: ... })`);
    map.set(id, { title: entry.data.title, enabled: entry.data.enabled, fr: entry, en: all.find((e) => e.id === `${entry.id}.en`) });
  }
  return map;
}

export async function renderSection(entry: Parameters<typeof render>[0]) {
  return render(entry);
}

/** Enabled sections in site.yaml order. Unknown ids fail the build. */
export async function getSections() {
  const site = await getSite();
  const custom = await getCustomSections();
  const seen = new Set<string>();
  return site.sections
    .filter((s) => s.enabled)
    .map((s) => {
      if (seen.has(s.id)) throw new Error(`site.yaml → sections: "${s.id}" is listed twice`);
      seen.add(s.id);
      if ((BUILT_IN as readonly string[]).includes(s.id)) return { ...s, kind: 'builtin' as const };
      const c = custom.get(s.id);
      if (!c) {
        throw new Error(
          `site.yaml → sections: unknown section id "${s.id}". Use one of ${BUILT_IN.join(', ')} or create src/content/sections/${s.id}.md`,
        );
      }
      return { ...s, kind: 'custom' as const, custom: c };
    })
    .filter((s) => s.kind !== 'custom' || s.custom.enabled);
}

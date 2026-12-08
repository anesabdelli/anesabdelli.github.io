export const LANGS = ['fr', 'en'] as const;
export type Lang = (typeof LANGS)[number];

export type Localized = string | { fr: string; en?: string };
export type LocalizedList = string[] | { fr: string[]; en?: string[] };

/** Pick the text for `lang`, falling back to French when English is missing. */
export function t(value: Localized | undefined, lang: Lang): string {
  if (value === undefined) return '';
  if (typeof value === 'string') return value;
  return (lang === 'en' ? value.en : value.fr) ?? value.fr;
}

export function tl(value: LocalizedList | undefined, lang: Lang): string[] {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  return (lang === 'en' ? value.en : value.fr) ?? value.fr;
}

export const otherLang = (lang: Lang): Lang => (lang === 'fr' ? 'en' : 'fr');
export const homePath = (lang: Lang) => (lang === 'fr' ? '/' : '/en/');

const MONTHS: Record<Lang, string[]> = {
  fr: ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

/** "2025-09" -> "sept. 2025" / "Sep 2025". */
export function formatMonth(ym: string, lang: Lang): string {
  const [y, m] = ym.split('-').map(Number);
  return `${MONTHS[lang][m - 1]} ${y}`;
}

export function formatRange(start: string, end: string, lang: Lang, presentLabel: string): string {
  return `${formatMonth(start, lang)} – ${end === 'present' ? presentLabel : formatMonth(end, lang)}`;
}

// Shared rules for an invitation's public link (tap2invite.com/<slug>).

export const SLUG_MAX_LENGTH = 50;
export const SLUG_MIN_LENGTH = 3;

// Top-level app routes; an invitation using one of these would be unreachable.
export const RESERVED_SLUGS = new Set([
  'contact', 'dashboard', 'how-it-works', 'pricing', 'templates', 'editor', 'api', 'auth', 'rsvp',
  'invite', 'print', 'sitemap.xml', 'robots.txt', 'viewer', 'preview', 'public', '_next', 'favicon.ico',
  'icon.png', 'sw.js', 'admin', 'terms', 'privacy',
]);

// Turns any text ("La Boda de Ana & José") into a URL-safe slug ("la-boda-de-ana-jose").
export function sanitizeSlug(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/[^a-z0-9-]/g, '')
    .replace(/-{2,}/g, '-')
    .replace(/^-+/, '')
    .slice(0, SLUG_MAX_LENGTH);
}

// While typing we keep a trailing hyphen so the next word can be added.
export function finalizeSlug(value: string): string {
  return sanitizeSlug(value).replace(/-+$/, '');
}

export type SlugProblem = 'too-short' | 'reserved' | null;

export function getSlugProblem(slug: string): SlugProblem {
  if (slug.length < SLUG_MIN_LENGTH) return 'too-short';
  if (RESERVED_SLUGS.has(slug)) return 'reserved';
  return null;
}

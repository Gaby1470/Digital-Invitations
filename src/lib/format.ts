// Shared date/time formatting for invitations. Guests read invitations in Spanish,
// so every template should format dates through these helpers.

export const INVITATION_LOCALE = 'es-MX';

// Date-only strings ("2026-11-07") are parsed by `new Date` as UTC midnight, which shows
// the previous day for guests in the Americas. Parse them as local dates instead.
export function parseEventDate(value?: string | Date | null): Date | null {
  if (!value) return null;
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  const trimmed = value.trim();
  if (!trimmed) return null;
  const dateOnly = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  const date = dateOnly
    ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
    : new Date(trimmed);
  return isNaN(date.getTime()) ? null : date;
}

export function formatEventDate(
  value: string | Date | null | undefined,
  options: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
): string {
  const date = parseEventDate(value);
  return date ? date.toLocaleDateString(INVITATION_LOCALE, options) : '';
}

export function formatEventTime(value: string | Date | null | undefined): string {
  const date = parseEventDate(value);
  return date ? date.toLocaleTimeString(INVITATION_LOCALE, { hour: 'numeric', minute: '2-digit', hour12: true }) : '';
}

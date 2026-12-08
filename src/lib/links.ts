// Link helpers for guest-facing buttons. They return '' when there is no usable link so
// templates can hide the button instead of sending guests to a dead or placeholder URL.

export function isUrl(value?: string | null): boolean {
  if (!value) return false;
  const trimmed = value.trim();
  return /^https?:\/\//i.test(trimmed) || /^www\./i.test(trimmed);
}

export function toExternalUrl(value?: string | null): string {
  const trimmed = value?.trim();
  if (!trimmed || trimmed === '#') return '';
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const { hostname } = new URL(withProtocol);
    // Rejects placeholder values like "Regalos" that would become https://Regalos
    return hostname.includes('.') ? withProtocol : '';
  } catch {
    return '';
  }
}

export function mapsSearchUrl(query?: string | null): string {
  const trimmed = query?.trim();
  return trimmed ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(trimmed)}` : '';
}

export function mapsEmbedUrl(query?: string | null): string {
  const trimmed = query?.trim();
  return trimmed
    ? `https://maps.google.com/maps?q=${encodeURIComponent(trimmed)}&z=15&ie=UTF8&iwloc=&output=embed`
    : '';
}

// A per-item location that may be either a link or a plain address.
export function toMapLink(value?: string | null): string {
  if (!value?.trim()) return '';
  return isUrl(value) ? toExternalUrl(value) : mapsSearchUrl(value);
}

type VenueInput = {
  address?: string | null;
  mapUrl?: string | null;
  name?: string | null;
  city?: string | null;
};

export type VenueMap = {
  /** Human-readable address, never a URL. */
  address: string;
  /** Iframe src for an embedded map, or '' when there is nothing to locate. */
  embedSrc: string;
  /** Link for the "Abrir en Maps" button, or '' to hide it. */
  openUrl: string;
};

// `address` used to hold either a street address or a pasted Google Maps link, so a URL
// there is treated as the map link and the embed falls back to the venue name and city.
export function getVenueMap({ address, mapUrl, name, city }: VenueInput): VenueMap {
  const legacyLink = isUrl(address) ? address : '';
  const addressText = legacyLink ? '' : address?.trim() || '';
  const query = addressText || [name, city].map((part) => part?.trim()).filter(Boolean).join(', ');

  return {
    address: addressText,
    embedSrc: mapsEmbedUrl(query),
    openUrl: toExternalUrl(mapUrl) || toExternalUrl(legacyLink) || mapsSearchUrl(query),
  };
}

import 'server-only';

/**
 * Lightweight same-origin check for the state-changing BFF routes (the
 * WhatsApp order endpoints). No auth/session cookies are in play on this
 * storefront, so classic CSRF impact is low, but this still blocks naive
 * cross-site form/fetch abuse.
 *
 * The browser's Origin is compared against the host the visitor actually
 * used — the Host / X-Forwarded-Host headers — not against `request.url`.
 * Behind a reverse proxy or hosting platform, and when the dev server is
 * opened from another device via the machine's LAN IP, `request.url` holds
 * the server's internal address (e.g. localhost:3004), which never matches
 * the public one and wrongly rejected every order. A page on another site
 * cannot forge these headers from a browser, so the check is just as strong.
 *
 * NEXT_PUBLIC_SITE_URL (optional, comma-separated for several) is accepted
 * as well, for setups where a proxy rewrites the Host header.
 */
function hostOf(value: string | null | undefined): string | null {
  if (!value) return null;
  const first = value.split(',')[0]?.trim();
  if (!first) return null;
  try {
    return new URL(first.includes('://') ? first : `http://${first}`).host.toLowerCase();
  } catch {
    return null;
  }
}

export function isTrustedOrigin(request: Request): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true; // same-origin navigations/tools may omit Origin

  const originHost = hostOf(origin);
  if (!originHost) return false;

  const allowed = new Set<string>();
  for (const candidate of [
    request.headers.get('x-forwarded-host'),
    request.headers.get('host'),
    request.url,
    ...(process.env.NEXT_PUBLIC_SITE_URL ?? '').split(','),
  ]) {
    const host = hostOf(candidate);
    if (host) allowed.add(host);
  }
  return allowed.has(originHost);
}

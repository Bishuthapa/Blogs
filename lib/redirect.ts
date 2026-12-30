const BASE = "http://localhost";

/**
 * Returns the address if it is a path on this site, otherwise the fallback.
 * Parsed the way browsers do, because they drop tabs and line breaks and
 * treat "\" as "/", so "/<tab>/evil.example" would leave the site.
 */
export function localPath(address: unknown, fallback: string): string {
  if (typeof address !== "string" || !address.startsWith("/") || !URL.canParse(address, BASE)) return fallback;

  const url = new URL(address, BASE);
  const path = url.pathname + url.search + url.hash;
  // "/.//evil.example" stays on this host but its path would be read as another host.
  return url.origin === BASE && !path.startsWith("//") ? path : fallback;
}

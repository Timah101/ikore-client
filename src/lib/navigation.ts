export function safeNextPath(value: string | null, fallback: string): string {
  if (!value?.startsWith("/")) return fallback;
  try {
    const url = new URL(value, window.location.origin);
    return url.origin === window.location.origin ? `${url.pathname}${url.search}${url.hash}` : fallback;
  } catch {
    return fallback;
  }
}

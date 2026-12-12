/**
 * Validates URLs and internal asset paths, allowing only single-slash relative
 * paths (/...), https://, http://, and optionally mailto:.
 * Rejects javascript:, data:, vbscript:, and protocol-relative // URLs.
 */
export function safeHref(rawUrl, { allowMailto = false } = {}) {
  if (typeof rawUrl !== 'string') return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) {
    return trimmed;
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.href;
    }
    if (allowMailto && parsed.protocol === 'mailto:') {
      return trimmed;
    }
  } catch {
    return null;
  }

  return null;
}

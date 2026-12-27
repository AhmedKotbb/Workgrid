export function getSafeNextPath(value: string | null) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) {
    return null;
  }

  return value;
}

export function withNextPath(path: string, next: string | null, extra?: Record<string, string>) {
  const params = new URLSearchParams();
  if (next) {
    params.set('next', next);
  }
  if (extra) {
    for (const [key, value] of Object.entries(extra)) {
      params.set(key, value);
    }
  }

  const query = params.toString();
  return query ? `${path}?${query}` : path;
}

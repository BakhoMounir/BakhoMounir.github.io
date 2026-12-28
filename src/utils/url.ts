export function withBase(path: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  if (!path || path === '/') {
    return normalizedBase;
  }
  if (/^https?:\/\//i.test(path) || path.startsWith('mailto:') || path.startsWith('#')) {
    return path;
  }
  const cleanPath = path.startsWith('/') ? path.slice(1) : path;
  return `${normalizedBase}${cleanPath}`;
}

export function isActivePath(currentPath: string, targetPath: string): boolean {
  const normalize = (p: string) => {
    const stripped = p.replace(/\/+$/, '') || '/';
    return stripped;
  };
  const base = (import.meta.env.BASE_URL || '/').replace(/\/+$/, '');
  const cur = normalize(currentPath.startsWith(base) ? currentPath.slice(base.length) || '/' : currentPath);
  const tgt = normalize(targetPath);
  if (tgt === '/') {
    return cur === '/';
  }
  return cur === tgt || cur.startsWith(`${tgt}/`);
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

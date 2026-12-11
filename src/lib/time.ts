// "3h ago" style relative time.
export function timeAgo(iso: string, now = Date.now()): string {
  const s = Math.max(0, (now - new Date(iso).getTime()) / 1000);
  const steps: [number, string][] = [[60, 's'], [60, 'm'], [24, 'h'], [30, 'd'], [12, 'mo'], [Infinity, 'y']];
  let v = s;
  for (const [size, unit] of steps) {
    if (v < size) return unit === 's' ? 'just now' : `${Math.floor(v)}${unit} ago`;
    v /= size;
  }
  return '';
}

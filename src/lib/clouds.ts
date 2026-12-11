// Browser-side helpers that rasterise low-poly clouds (see lowpoly.ts) into reusable sprites.
import { cloud } from './lowpoly';

export const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
const hex = (s: string) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16));
export const tone = (stops: string[], t: number) => {
  const x = Math.min(0.999, Math.max(0, t)) * (stops.length - 1), i = Math.floor(x), f = x - i;
  const [a, b] = [hex(stops[i]), hex(stops[i + 1])];
  return `rgb(${a.map((v, k) => Math.round(v + (b[k] - v) * f)).join(',')})`;
};

// Rasterise one cloud once; frames only blit sprites. The base dissolves so heaps rise out of the mist.
export function cloudSprite(seed: number, tall: number, scale: number, stops: string[], dpr: number) {
  const r = rng(seed);
  const { faces, w, h } = cloud(r, tall);
  const k = scale * dpr;
  const cv = document.createElement('canvas');
  cv.width = Math.ceil((w + 8) * k); cv.height = Math.ceil((h + 4) * k);
  const g = cv.getContext('2d')!;
  g.setTransform(k, 0, 0, k, 4 * k, 2 * k);
  g.lineJoin = 'round';
  g.lineWidth = 0.8 / scale; // same-colour stroke hides hairline seams between faces
  for (const f of faces) {
    g.fillStyle = g.strokeStyle = tone(stops, (f.shade + 0.3) / 1.25 + (r() - 0.5) * 0.05);
    g.beginPath(); g.moveTo(...f.pts[0]); g.lineTo(...f.pts[1]); g.lineTo(...f.pts[2]); g.closePath();
    g.fill(); g.stroke();
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.globalCompositeOperation = 'destination-out';
  const fade = g.createLinearGradient(0, cv.height * 0.55, 0, cv.height);
  fade.addColorStop(0, 'rgba(0,0,0,0)');
  fade.addColorStop(1, 'rgba(0,0,0,0.9)');
  g.fillStyle = fade;
  g.fillRect(0, 0, cv.width, cv.height);
  return { cv, w: cv.width / dpr, h: cv.height / dpr };
}

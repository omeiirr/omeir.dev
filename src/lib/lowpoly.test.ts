import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cloud, delaunay, type Pt } from './lowpoly.ts';

const rng = (seed: number) => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);

test('delaunay: square splits into two triangles', () => {
  assert.equal(delaunay([[0, 0], [1, 0], [1, 1.02], [0, 1]]).length, 2);
});

test('delaunay: no point inside any circumcircle', () => {
  const r = rng(5);
  const pts: Pt[] = Array.from({ length: 60 }, () => [r() * 100, r() * 100]);
  const tris = delaunay(pts);
  assert.ok(tris.length > 60);
  for (const [a, b, c] of tris) {
    const [[ax, ay], [bx, by], [cx, cy]] = [pts[a], pts[b], pts[c]];
    const D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const ux = ((ax * ax + ay * ay) * (by - cy) + (bx * bx + by * by) * (cy - ay) + (cx * cx + cy * cy) * (ay - by)) / D;
    const uy = ((ax * ax + ay * ay) * (cx - bx) + (bx * bx + by * by) * (ax - cx) + (cx * cx + cy * cy) * (bx - ax)) / D;
    const r2 = (ax - ux) ** 2 + (ay - uy) ** 2;
    for (const [px, py] of pts) assert.ok((px - ux) ** 2 + (py - uy) ** 2 >= r2 - 1e-6);
  }
});

for (const tall of [0, 1.2]) test(`cloud(tall=${tall}): faces stay inside its box and tops are lit more than the underside`, () => {
  const { faces, w, h } = cloud(rng(9), tall);
  assert.ok(faces.length > 30);
  for (const f of faces) for (const [x, y] of f.pts) assert.ok(x >= -4 && x <= w + 4 && y >= -1 && y <= h + 1);
  const cy = (f: (typeof faces)[0]) => (f.pts[0][1] + f.pts[1][1] + f.pts[2][1]) / 3;
  const avg = (fs: typeof faces) => fs.reduce((s, f) => s + f.shade, 0) / fs.length;
  const sorted = [...faces].sort((a, b) => cy(a) - cy(b));
  const third = Math.floor(sorted.length / 3);
  assert.ok(avg(sorted.slice(0, third)) > avg(sorted.slice(-third)));
});

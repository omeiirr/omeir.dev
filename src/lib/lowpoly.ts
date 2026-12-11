export type Pt = [number, number];
export type Face = { pts: [Pt, Pt, Pt]; shade: number }; // shade: light·normal, -1..1

// Bowyer–Watson Delaunay triangulation; returns index triples into `pts`.
export function delaunay(pts: Pt[]): [number, number, number][] {
  const n = pts.length;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const [x, y] of pts) { minX = Math.min(minX, x); minY = Math.min(minY, y); maxX = Math.max(maxX, x); maxY = Math.max(maxY, y); }
  const d = Math.max(maxX - minX, maxY - minY) * 20 + 1, mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
  const P: Pt[] = [...pts, [mx - d, my - d], [mx + d, my - d], [mx, my + d]];
  const circ = (a: number, b: number, c: number) => {
    const [ax, ay] = P[a], [bx, by] = P[b], [cx, cy] = P[c];
    const D = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const a2 = ax * ax + ay * ay, b2 = bx * bx + by * by, c2 = cx * cx + cy * cy;
    const x = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / D;
    const y = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / D;
    return { a, b, c, x, y, r2: (ax - x) ** 2 + (ay - y) ** 2 };
  };
  let tris = [circ(n, n + 1, n + 2)];
  for (let i = 0; i < n; i++) {
    const [px, py] = P[i];
    const edges: Pt[] = [];
    tris = tris.filter((t) => {
      if ((px - t.x) ** 2 + (py - t.y) ** 2 > t.r2) return true;
      edges.push([t.a, t.b], [t.b, t.c], [t.c, t.a]);
      return false;
    });
    // the cavity's boundary edges appear exactly once
    const key = ([u, v]: Pt) => (u < v ? `${u},${v}` : `${v},${u}`);
    const seen = new Map<string, number>();
    for (const e of edges) seen.set(key(e), (seen.get(key(e)) ?? 0) + 1);
    for (const e of edges) if (seen.get(key(e)) === 1) tris.push(circ(e[0], e[1], i));
  }
  return tris.filter((t) => t.a < n && t.b < n && t.c < n).map((t) => [t.a, t.b, t.c]);
}

// sun from the upper right, slightly in front
const LIGHT = (() => { const v = [0.5, -0.7, 0.5], m = Math.hypot(...v); return v.map((x) => x / m); })();

// One low-poly cloud: overlapping half-ellipsoid domes on a flat base, faceted and lit from the upper right.
// `tall` (0..~1.5) stretches the middle domes upward into towering heaps; 0 gives flat drifting clouds.
// Coordinates are in cloud units; the box is [0, w] x [0, h].
export function cloud(rand: () => number, tall = 0): { faces: Face[]; w: number; h: number } {
  const k = 3 + Math.floor(rand() * 3);
  const puffs: { x: number; r: number; H: number }[] = [];
  for (let i = 0; i < k; i++) {
    const mid = 1 - Math.abs((i + 0.5) / k - 0.5) * 1.4; // bigger, taller domes toward the middle
    const r = 30 + 45 * mid * (0.7 + rand() * 0.5);
    const prev = puffs[i - 1];
    puffs.push({ x: prev ? prev.x + (prev.r + r) * (0.5 + rand() * 0.2) : r, r, H: r * (1 + tall * mid * (0.6 + rand() * 0.6)) });
  }
  // shoulder domes on the flanks of tall heaps give the lumpy, stacked cumulus outline
  for (const p of puffs.slice()) {
    if (p.H < p.r * 1.25) continue;
    for (const side of [-1, 1]) {
      const r = p.r * (0.5 + rand() * 0.15);
      puffs.push({ x: Math.max(r, p.x + side * p.r * (0.45 + rand() * 0.15)), r, H: p.H * (0.62 + rand() * 0.15) });
    }
  }
  const base = Math.max(...puffs.map((p) => p.H)) + 2;
  const xmax = Math.max(...puffs.map((p) => p.x + p.r));
  const bulge = 10 + rand() * 6;
  const top = (x: number) => {
    let y = base;
    for (const p of puffs) { const u = (x - p.x) / p.r; if (Math.abs(u) < 1) y = Math.min(y, base - p.H * Math.sqrt(1 - u * u)); }
    return y;
  };
  const bottom = (x: number) => base + bulge * Math.sin((Math.PI * x) / xmax);
  const height = (x: number, y: number) => {
    let z = 0;
    for (const p of puffs) z = Math.max(z, p.r * Math.sqrt(Math.max(0, 1 - ((x - p.x) / p.r) ** 2 - ((y - base) / p.H) ** 2)));
    return y > base ? z * Math.max(0, 1 - (y - base) / (bottom(x) - base)) : z;
  };

  const pts: Pt[] = [], zs: number[] = [];
  const add = (x: number, y: number, z: number) => { pts.push([x, y]); zs.push(z); };
  const nTop = 26, nBot = 9;
  for (let j = 0; j <= nTop; j++) { const x = (xmax * j) / nTop + (j % nTop ? (rand() - 0.5) * 6 : 0); add(x, top(x), 0); }
  for (let j = 1; j < nBot; j++) { const x = (xmax * j) / nBot + (rand() - 0.5) * 8; add(x, bottom(x), 0); }
  for (let tries = 0, got = 0; got < 34 + 30 * Math.min(1, tall) && tries < 800; tries++) {
    const x = rand() * xmax, y = rand() * (base + bulge);
    if (y < top(x) + 5 || y > bottom(x) - 4) continue;
    add(x, y, height(x, y) * 0.85);
    got++;
  }

  const faces: Face[] = [];
  for (const [a, b, c] of delaunay(pts)) {
    const cx = (pts[a][0] + pts[b][0] + pts[c][0]) / 3, cy = (pts[a][1] + pts[b][1] + pts[c][1]) / 3;
    if (cy < top(cx) || cy > bottom(cx)) continue; // drop triangles bridging the notches between puffs
    const [ax, ay] = pts[a], [bx, by] = pts[b], [qx, qy] = pts[c];
    const u = [bx - ax, by - ay, zs[b] - zs[a]], v = [qx - ax, qy - ay, zs[c] - zs[a]];
    let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0];
    if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }
    const m = Math.hypot(nx, ny, nz) || 1;
    faces.push({ pts: [pts[a], pts[b], pts[c]], shade: (nx * LIGHT[0] + ny * LIGHT[1] + nz * LIGHT[2]) / m });
  }
  return { faces, w: xmax, h: base + bulge };
}

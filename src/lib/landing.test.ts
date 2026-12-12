import { test } from 'node:test';
import assert from 'node:assert/strict';
import { flightAt, ROLLOUT, TOUCHDOWN } from './landing.ts';

test('flightAt: descends on the glidepath, flares, touches down, rolls out', () => {
  assert.deepEqual(flightAt(0), { d: 1, alt: 1, roll: 0, pitch: 2 });
  assert.equal(flightAt(TOUCHDOWN).alt, 0);
  assert.equal(flightAt(1).roll, 1);
  assert.equal(flightAt(1).pitch, 0);
  assert.deepEqual(flightAt(-1), flightAt(0)); // clamped
  let prev = flightAt(0);
  for (let i = 1; i <= 200; i++) {
    const f = flightAt(i / 200);
    assert.ok(f.alt <= prev.alt + 1e-12, 'never climbs');
    assert.ok(f.roll >= prev.roll, 'never rolls backwards');
    prev = f;
  }
  // sink rate in the last moments before touchdown is far gentler than on the glidepath
  const sink = (a: number, b: number) => (flightAt(a).alt - flightAt(b).alt) / (b - a);
  assert.ok(sink(TOUCHDOWN - 0.01, TOUCHDOWN) < sink(0.2, 0.21) * 0.3);
  // the last 100 ft (of 1200) takes a good share of the approach, not one wheel notch
  let at100 = 0;
  while (flightAt(at100).alt > 100 / 1200) at100 += 0.001;
  assert.ok(TOUCHDOWN - at100 > TOUCHDOWN * 0.18);
  // no speed jump at touchdown, rollout never much faster than the top of the approach, parked before the end
  const e = 1e-5;
  const approach = (p: number) => (flightAt(p).d - flightAt(p + e).d) / e;
  const rollSpeed = (p: number) => ((flightAt(p + e).roll - flightAt(p).roll) / e) * ROLLOUT;
  assert.ok(Math.abs(rollSpeed(TOUCHDOWN) / approach(TOUCHDOWN - e) - 1) < 0.01);
  for (let p = TOUCHDOWN; p < 1; p += 0.01) assert.ok(rollSpeed(p) < approach(0) * 1.2);
  assert.equal(flightAt(0.98).roll, 1);
  // nose highest in the flare
  assert.ok(flightAt(TOUCHDOWN - 0.001).pitch > 5.5);
});

// Scroll progress (0..1) -> aircraft state for the closing landing scene.
// Approach until TOUCHDOWN, then rollout.
//   d:     remaining distance to the touchdown point (1 at the start, 0 at touchdown)
//   alt:   height as a fraction of the starting height
//   roll:  rollout progress after touchdown (0..1, decelerating)
//   pitch: nose-up degrees (2° on approach, up to 6° in the flare, back to 0 after the nose wheel lands)
export const TOUCHDOWN = 0.72;
const FLARE = 0.18; // flare starts with 18% of the distance left
const SLOW = 0.6; // ground speed eases from 1.6x at the top to 0.4x over the threshold, so the last 100 ft lasts several wheel notches

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (u: number) => u * u * (3 - 2 * u);
// cubic with f(0)=0, f(1)=1, f'(1)=1 (joins the straight glidepath), f'(0)=0.15 (gentle sink at touchdown)
const flare = (u: number) => -0.85 * u ** 3 + 1.7 * u ** 2 + 0.15 * u;

export function flightAt(progress: number) {
  const p = clamp01(progress);
  if (p < TOUCHDOWN) {
    const u = p / TOUCHDOWN, d = 1 - u - SLOW * u * (1 - u);
    const alt = d > FLARE ? d : FLARE * flare(d / FLARE);
    return { d, alt, roll: 0, pitch: 2 + 4 * smooth(1 - Math.min(1, d / FLARE)) };
  }
  const s = (p - TOUCHDOWN) / (1 - TOUCHDOWN);
  return { d: 0, alt: 0, roll: 1 - (1 - s) ** 2, pitch: 6 * Math.max(0, 1 - s / 0.3) };
}

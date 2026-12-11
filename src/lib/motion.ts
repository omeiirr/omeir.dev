type Frame = Keyframe;

// Animate an element out, swap its text, animate it back in. Resolves when the new word has landed.
export async function swap(
  el: HTMLElement,
  text: string,
  o: { out: Frame[]; in: Frame[]; outMs: number; inMs: number; onSwap?: () => void },
) {
  const rest = { opacity: 1, transform: 'none', filter: 'none' };
  const base = Object.fromEntries(Object.keys(o.out[0]).map((k) => [k, (rest as any)[k]]));
  await el.animate([base, ...o.out], { duration: o.outMs, easing: 'ease-in', fill: 'forwards' }).finished;
  el.textContent = text;
  o.onSwap?.();
  await el.animate([...o.in, base], { duration: o.inMs, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', fill: 'forwards' }).finished;
  el.getAnimations().forEach((a) => a.cancel());
}

// Toggle .is-on once when each element scrolls into view.
export function popIn(selector: string) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) { e.target.classList.add('is-on'); io.unobserve(e.target); }
  }, { rootMargin: '0px 0px -10% 0px' });
  document.querySelectorAll(selector).forEach((n) => io.observe(n));
}

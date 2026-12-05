/**
 * Tiny mutable stores shared between the DOM layer and the WebGL layer.
 * They are intentionally NOT React state so the render loop never causes re-renders.
 */
export const pointer = { x: 0, y: 0, nx: 0, ny: 0 };
export const scrollState = { y: 0, progress: 0, velocity: 0, vh: 800, max: 1, quiet0: -1, quiet1: -1 };

/** Height (world units) of the vertical corridor the camera travels through. */
export const WORLD_H = 62;

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const damp = (a: number, b: number, lambda: number, dt: number) =>
  lerp(a, b, 1 - Math.exp(-lambda * dt));

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
export const isCoarsePointer = () =>
  typeof window !== "undefined" && window.matchMedia("(pointer: coarse)").matches;
export const isSmallScreen = () => typeof window !== "undefined" && window.innerWidth < 768;

export function trackGlobals() {
  const onMove = (e: PointerEvent) => {
    pointer.x = e.clientX;
    pointer.y = e.clientY;
    pointer.nx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ny = -((e.clientY / window.innerHeight) * 2 - 1);
  };
  const onScroll = () => {
    const y = window.scrollY;
    scrollState.velocity = y - scrollState.y;
    scrollState.y = y;
    scrollState.vh = window.innerHeight;
    scrollState.max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    scrollState.progress = clamp(y / scrollState.max, 0, 1);
  };
  /** Progress range in which the 3D shapes should dim so text-heavy slides stay crisp. */
  const measure = () => {
    onScroll();
    const el = document.getElementById("dimensions");
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollState.quiet0 = (top - window.innerHeight * 0.4) / scrollState.max;
    scrollState.quiet1 = (top + el.offsetHeight - window.innerHeight * 0.6) / scrollState.max;
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", measure);
  measure();
  const timers = [800, 2500, 6000].map((ms) => window.setTimeout(measure, ms));
  return () => {
    timers.forEach(clearTimeout);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", measure);
  };
}

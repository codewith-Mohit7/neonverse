import Lenis from "lenis";
import { prefersReducedMotion } from "./store";

let lenis: Lenis | null = null;

export function createLenis() {
  if (lenis || prefersReducedMotion()) return lenis;
  lenis = new Lenis({
    lerp: 0.085,
    wheelMultiplier: 0.95,
    smoothWheel: true,
    autoRaf: true,
  });
  return lenis;
}

export function destroyLenis() {
  lenis?.destroy();
  lenis = null;
}

export function lockScroll() {
  if (lenis) lenis.stop();
  else document.documentElement.style.overflow = "hidden";
}

export function unlockScroll() {
  if (lenis) lenis.start();
  else document.documentElement.style.overflow = "";
}

export function scrollToY(y: number, immediate = false, duration = 1.6) {
  if (lenis) lenis.scrollTo(y, { immediate, duration, force: true });
  else window.scrollTo({ top: y, behavior: immediate ? "auto" : "smooth" });
}

export function scrollToId(id: string, immediate = false) {
  const el = document.getElementById(id);
  if (!el) return;
  const y = el.getBoundingClientRect().top + window.scrollY;
  scrollToY(y, immediate, 1.6);
}

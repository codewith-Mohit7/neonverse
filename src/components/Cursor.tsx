import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useMotionValue, useSpring } from "framer-motion";
import { useIsFinePointer } from "../hooks/useMediaQuery";
import { uiSound } from "../lib/audio";

type Mode = { kind: "idle" | "link" | "label"; label: string };

const INTERACTIVE = '[data-cursor], a, button, [role="button"], input, textarea, label, summary';

/** Dot + lagging ring. Grows on interactive elements and shows contextual labels. */
export default function Cursor() {
  const fine = useIsFinePointer();
  const x = useMotionValue(-200);
  const y = useMotionValue(-200);
  const dotX = useSpring(x, { stiffness: 1200, damping: 50, mass: 0.2 });
  const dotY = useSpring(y, { stiffness: 1200, damping: 50, mass: 0.2 });
  const ringX = useSpring(x, { stiffness: 210, damping: 20, mass: 0.55 });
  const ringY = useSpring(y, { stiffness: 210, damping: 20, mass: 0.55 });

  const [mode, setMode] = useState<Mode>({ kind: "idle", label: "" });
  const [down, setDown] = useState(false);
  const [hidden, setHidden] = useState(true);
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  const last = useRef<Element | null>(null);
  const burstId = useRef(0);

  useEffect(() => {
    if (!fine) return;
    const root = document.documentElement;
    root.classList.add("has-cursor");

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      x.set(e.clientX);
      y.set(e.clientY);
      setHidden(false);
      const t = (e.target as Element | null)?.closest?.(INTERACTIVE) ?? null;
      if (t !== last.current) {
        last.current = t;
        if (!t) setMode({ kind: "idle", label: "" });
        else {
          const label = t.getAttribute("data-cursor");
          setMode(label ? { kind: "label", label } : { kind: "link", label: "" });
          uiSound("hover");
        }
      }
    };
    const onDown = () => setDown(true);
    const onUp = () => setDown(false);
    const onClick = (e: MouseEvent) => {
      // the element under the pointer may have changed (menu toggles, modals) — re-evaluate shortly after
      window.setTimeout(() => {
        const under = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(INTERACTIVE) ?? null;
        last.current = under;
        if (!under) setMode({ kind: "idle", label: "" });
        else {
          const label = under.getAttribute("data-cursor");
          setMode(label ? { kind: "label", label } : { kind: "link", label: "" });
        }
      }, 120);
      const id = ++burstId.current;
      setBursts((b) => [...b, { id, x: e.clientX, y: e.clientY }]);
      setTimeout(() => setBursts((b) => b.filter((i) => i.id !== id)), 700);
    };
    const onLeave = () => setHidden(true);

    // when the page scrolls under a still pointer, re-evaluate what is beneath it
    let scrollTimer = 0;
    const onScrollEnd = () => {
      window.clearTimeout(scrollTimer);
      scrollTimer = window.setTimeout(() => {
        const px = x.get();
        const py = y.get();
        if (px < 0 || py < 0) return;
        const under = document.elementFromPoint(px, py)?.closest?.(INTERACTIVE) ?? null;
        if (under === last.current) return;
        last.current = under;
        if (!under) setMode({ kind: "idle", label: "" });
        else {
          const label = under.getAttribute("data-cursor");
          setMode(label ? { kind: "label", label } : { kind: "link", label: "" });
        }
      }, 140);
    };
    window.addEventListener("scroll", onScrollEnd, { passive: true });

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("click", onClick);
    root.addEventListener("mouseleave", onLeave);
    return () => {
      window.clearTimeout(scrollTimer);
      window.removeEventListener("scroll", onScrollEnd);
      root.classList.remove("has-cursor");
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("click", onClick);
      root.removeEventListener("mouseleave", onLeave);
    };
  }, [fine, x, y]);

  if (!fine) return null;

  const isLabel = mode.kind === "label";
  const isLink = mode.kind === "link";
  const size = isLabel ? 78 : isLink ? 56 : 38;

  return (
    <div className="pointer-events-none fixed inset-0 z-[300]" aria-hidden>
      {/* ring */}
      <motion.div style={{ x: ringX, y: ringY }} className="absolute left-0 top-0">
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2 grid place-items-center rounded-full border"
          animate={{
            width: size,
            height: size,
            opacity: hidden ? 0 : 1,
            scale: down ? 0.82 : 1,
            backgroundColor: isLabel ? "rgba(198,255,43,1)" : isLink ? "rgba(198,255,43,0.08)" : "rgba(255,255,255,0)",
            borderColor: isLabel
              ? "rgba(198,255,43,1)"
              : isLink
                ? "rgba(198,255,43,0.9)"
                : "rgba(255,255,255,0.45)",
          }}
          transition={{ type: "spring", stiffness: 300, damping: 24 }}
        >
          <AnimatePresence>
            {isLabel && (
              <motion.span
                key={mode.label}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.6 }}
                className="font-mono text-[10px] font-bold tracking-[0.18em] text-black"
              >
                {mode.label}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>
      </motion.div>

      {/* dot */}
      <motion.div style={{ x: dotX, y: dotY }} className="absolute left-0 top-0">
        <motion.div
          className="-translate-x-1/2 -translate-y-1/2 size-1.5 rounded-full bg-acid shadow-[0_0_14px_3px_rgba(198,255,43,0.7)]"
          animate={{ opacity: hidden ? 0 : 1, scale: isLabel ? 0 : down ? 2.2 : 1 }}
          transition={{ type: "spring", stiffness: 400, damping: 25 }}
        />
      </motion.div>

      {/* click bursts */}
      {bursts.map((b) => (
        <motion.span
          key={b.id}
          className="absolute size-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-plasma"
          style={{ left: b.x, top: b.y }}
          initial={{ scale: 0.2, opacity: 1 }}
          animate={{ scale: 3.2, opacity: 0 }}
          transition={{ duration: 0.65, ease: "easeOut" }}
        />
      ))}
    </div>
  );
}

import { useEffect, useRef, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { useIsFinePointer } from "../../hooks/useMediaQuery";
import { cn } from "../../utils/cn";

interface Props {
  children: ReactNode;
  /** how far the element chases the pointer (0..1) */
  strength?: number;
  /** extra pull radius around the element, px */
  radius?: number;
  className?: string;
}

/** Wraps any element so it is gently pulled toward the pointer when it gets close. */
export default function Magnetic({ children, strength = 0.35, radius = 80, className }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 220, damping: 15, mass: 0.35 });
  const sy = useSpring(y, { stiffness: 220, damping: 15, mass: 0.35 });
  const fine = useIsFinePointer();

  useEffect(() => {
    if (!fine) return;
    const onMove = (e: PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const cx = r.left + r.width / 2 - sx.get();
      const cy = r.top + r.height / 2 - sy.get();
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;
      const reach = Math.max(r.width, r.height) / 2 + radius;
      if (Math.hypot(dx, dy) < reach) {
        x.set(dx * strength);
        y.set(dy * strength);
      } else {
        x.set(0);
        y.set(0);
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [fine, radius, strength, sx, sy, x, y]);

  return (
    <motion.div ref={ref} style={{ x: sx, y: sy }} className={cn("inline-block", className)}>
      {children}
    </motion.div>
  );
}

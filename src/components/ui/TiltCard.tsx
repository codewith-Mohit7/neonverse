import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { motion, useMotionValue, useSpring } from "framer-motion";
import { cn } from "../../utils/cn";

interface Props {
  children: ReactNode;
  className?: string;
  outerClassName?: string;
  max?: number;
  glare?: boolean;
  cursorLabel?: string;
  onClick?: () => void;
  style?: CSSProperties;
  ariaLabel?: string;
}

/** 3D tilt card with a moving specular glare. Children can use translateZ for depth. */
export default function TiltCard({
  children,
  className,
  outerClassName,
  max = 12,
  glare = true,
  cursorLabel,
  onClick,
  style,
  ariaLabel,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const rx = useMotionValue(0);
  const ry = useMotionValue(0);
  const srx = useSpring(rx, { stiffness: 170, damping: 16, mass: 0.5 });
  const sry = useSpring(ry, { stiffness: 170, damping: 16, mass: 0.5 });

  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== "mouse") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    ry.set((px - 0.5) * max * 2);
    rx.set(-(py - 0.5) * max * 2);
    el.style.setProperty("--mx", `${px * 100}%`);
    el.style.setProperty("--my", `${py * 100}%`);
  };
  const reset = () => {
    rx.set(0);
    ry.set(0);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (onClick && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      onClick();
    }
  };

  return (
    <div style={{ perspective: 1100 }} className={outerClassName}>
      <motion.div
        ref={ref}
        data-cursor={cursorLabel}
        role={onClick ? "button" : undefined}
        tabIndex={onClick ? 0 : undefined}
        aria-label={ariaLabel}
        onKeyDown={onKey}
        onClick={onClick}
        onPointerMove={onMove}
        onPointerLeave={reset}
        style={{ rotateX: srx, rotateY: sry, transformStyle: "preserve-3d", ...style }}
        className={cn("group/tilt relative h-full", className)}
      >
        {children}
        {glare && (
          <div
            className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 transition-opacity duration-300 group-hover/tilt:opacity-100"
            style={{
              background:
                "radial-gradient(420px circle at var(--mx,50%) var(--my,50%), rgba(255,255,255,0.16), transparent 45%)",
            }}
          />
        )}
      </motion.div>
    </div>
  );
}

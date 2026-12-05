import { useCallback, useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import { cn } from "../../utils/cn";

const GLYPHS = "!<>-_\\/[]{}—=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

export function useScramble(text: string, duration = 800) {
  const [out, setOut] = useState(text);
  const raf = useRef(0);

  const run = useCallback(() => {
    cancelAnimationFrame(raf.current);
    const start = performance.now();
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / duration);
      const reveal = Math.floor(k * text.length);
      setOut(
        text
          .split("")
          .map((c, i) =>
            c === " " || i < reveal ? c : GLYPHS[Math.floor(Math.random() * GLYPHS.length)],
          )
          .join(""),
      );
      if (k < 1) raf.current = requestAnimationFrame(tick);
      else setOut(text);
    };
    raf.current = requestAnimationFrame(tick);
  }, [text, duration]);

  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  return [out, run] as const;
}

interface Props {
  text: string;
  className?: string;
  /** scramble once when scrolled into view */
  auto?: boolean;
  duration?: number;
}

/** Text that decodes itself — on view and on hover. */
export default function ScrambleText({ text, className, auto = true, duration = 900 }: Props) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [out, run] = useScramble(text, duration);

  useEffect(() => {
    if (auto && inView) run();
  }, [auto, inView, run]);

  return (
    <span ref={ref} onMouseEnter={run} className={cn("inline-block", className)} aria-label={text}>
      <span aria-hidden>{out}</span>
    </span>
  );
}

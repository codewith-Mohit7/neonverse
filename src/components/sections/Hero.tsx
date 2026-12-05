import { useEffect, useRef, type ReactNode } from "react";
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ChevronsDown } from "lucide-react";
import { useXP } from "../../context/Experience";
import { cn } from "../../utils/cn";
import NeonButton from "../ui/NeonButton";
import SplitText from "../ui/SplitText";

const SYSTEM_COLORS = ["#9d4dff", "#7a7dff", "#4aa9ff", "#24d8ff", "#7fe9b0", "#a6f55a", "#c6ff2b"];

interface LineProps {
  children: ReactNode;
  depth: number;
  speed: number;
  progress: MotionValue<number>;
  mx: MotionValue<number>;
  className?: string;
}

/** One headline line: reacts to the mouse horizontally, and to scroll vertically at its own speed. */
function Line({ children, depth, speed, progress, mx, className }: LineProps) {
  const x = useTransform(mx, (v) => v * depth);
  const y = useTransform(progress, [0, 1], [0, speed]);
  return (
    <motion.span style={{ x, y }} className={cn("block", className)}>
      {children}
    </motion.span>
  );
}

export default function Hero() {
  const { ready, goTo } = useXP();
  const ref = useRef<HTMLElement>(null);
  const coordRef = useRef<HTMLSpanElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const smx = useSpring(mx, { stiffness: 60, damping: 18 });
  const smy = useSpring(my, { stiffness: 60, damping: 18 });

  const opacity = useTransform(scrollYProgress, [0, 0.75], [1, 0]);
  const scale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const rotY = useTransform(smx, (v) => v * 4);
  const rotX = useTransform(smy, (v) => v * -3);
  const subY = useTransform(scrollYProgress, [0, 1], [0, -90]);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = (e.clientY / window.innerHeight) * 2 - 1;
      mx.set(nx);
      my.set(ny);
      if (coordRef.current) {
        coordRef.current.textContent = `X ${nx >= 0 ? "+" : ""}${nx.toFixed(2)}  Y ${ny >= 0 ? "+" : ""}${(-ny).toFixed(2)}`;
      }
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [mx, my]);

  return (
    <section
      id="hero"
      ref={ref}
      className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden px-5 pb-7 pt-24 md:px-10 md:pb-9 md:pt-28"
    >
      {/* fade into the next section */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[35vh] bg-gradient-to-t from-void/90 to-transparent" />

      {/* vertical side caption */}
      <div className="pointer-events-none absolute left-3 top-1/2 hidden -translate-y-1/2 font-mono text-[10px] uppercase tracking-[0.5em] text-white/30 [writing-mode:vertical-rl] md:block">
        Neonverse ◦ Enter another reality ◦ 2035
      </div>

      {/* top HUD row */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={ready ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="relative z-10 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.3em] text-white/55 md:text-[11px]"
      >
        <span className="flex items-center gap-2.5">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-acid opacity-70" />
            <span className="relative inline-flex size-2 rounded-full bg-acid" />
          </span>
          Transmission 35.0 — Signal live
        </span>
        <span className="hidden md:block">Lat 35.6762° N / Lon 139.6503° E</span>
      </motion.div>

      {/* headline */}
      <motion.h1
        style={{ opacity, scale, rotateY: rotY, rotateX: rotX, transformPerspective: 1400 }}
        className="relative z-10 my-auto select-none py-6 font-display text-[clamp(2rem,min(10.3vw,14vh),9rem)] font-black uppercase leading-[0.94] tracking-[-0.025em] text-white [text-shadow:0_0_60px_rgba(157,77,255,0.35)] md:py-0 md:text-[clamp(2rem,min(9.1vw,14vh),9rem)]"
      >
        <Line depth={14} speed={-90} progress={scrollYProgress} mx={smx}>
          <SplitText text="REALITY IS" play={ready} delay={0.1} />
        </Line>

        <Line depth={-26} speed={-170} progress={scrollYProgress} mx={smx} className="md:pl-[11vw]">
          <span className="relative inline-block">
            <SplitText text="BORING." play={ready} delay={0.55} className="text-outline [text-shadow:none]" />
            <motion.span
              initial={{ scaleX: 0 }}
              animate={ready ? { scaleX: 1 } : { scaleX: 0 }}
              transition={{ duration: 0.7, delay: 2.1, ease: [0.76, 0, 0.24, 1] }}
              className="absolute -left-[2%] top-[52%] block h-[0.075em] w-[104%] origin-left -rotate-[2deg] rounded-full bg-acid shadow-[0_0_30px_6px_rgba(198,255,43,0.55)]"
            />
          </span>
        </Line>

        <Line depth={32} speed={-250} progress={scrollYProgress} mx={smx} className="flex flex-wrap items-center gap-x-[0.3em]">
          <SplitText text="BREAK THE" play={ready} delay={1.0} />
          <motion.span
            initial={{ opacity: 0, scale: 0.6 }}
            animate={ready ? { opacity: 1, scale: 1 } : {}}
            transition={{ delay: 2.0, duration: 0.7 }}
            className="glass hidden items-center gap-2 rounded-full px-4 py-2 font-mono text-[10px] font-medium tracking-[0.25em] text-plasma [text-shadow:none] md:inline-flex"
          >
            <span className="size-1.5 animate-[blink_1s_infinite] rounded-full bg-plasma" /> v35.0 // UNLOCKED
          </motion.span>
        </Line>

        <Line depth={-40} speed={-330} progress={scrollYProgress} mx={smx} className="md:pl-[5vw]">
          <span className="glitch" data-text="SYSTEM.">
            <SplitText
              text="SYSTEM."
              play={ready}
              delay={1.4}
              charStyle={(i) => ({
                color: SYSTEM_COLORS[i % SYSTEM_COLORS.length],
                textShadow: `0 0 40px ${SYSTEM_COLORS[i % SYSTEM_COLORS.length]}99, 0 0 90px ${SYSTEM_COLORS[i % SYSTEM_COLORS.length]}55`,
              })}
            />
          </span>
        </Line>
      </motion.h1>

      {/* bottom row */}
      <motion.div
        style={{ y: subY }}
        className="relative z-10 grid items-end gap-8 md:grid-cols-[minmax(0,34rem)_1fr]"
      >
        <div>
          <motion.p
            initial={{ opacity: 0, y: 24 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 2.0, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-md text-[15px] leading-relaxed text-white/65 md:text-base"
          >
            A living, multi-dimensional universe built to dissolve everything you thought was real. Step through the
            glass — and never come back the same.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={ready ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.9, delay: 2.2, ease: [0.16, 1, 0.3, 1] }}
            className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-4"
          >
            <NeonButton onClick={() => goTo("explore")} cursorLabel="ENTER">
              Enter the experience
            </NeonButton>
            <NeonButton variant="ghost" onClick={() => goTo("dimensions")}>
              Skip to dimensions
            </NeonButton>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={ready ? { opacity: 1 } : {}}
          transition={{ duration: 1, delay: 2.5 }}
          className="hidden items-end justify-end gap-8 md:flex"
        >
          <div className="text-right font-mono text-[10px] uppercase leading-6 tracking-[0.28em] text-white/45">
            <div>
              Pointer <span ref={coordRef} className="text-plasma">X +0.00  Y +0.00</span>
            </div>
            <div>
              Dimensions <span className="text-white">340</span>
            </div>
            <div>
              Explorers <span className="text-acid">12.4M</span>
            </div>
          </div>
          <button
            onClick={() => goTo("explore")}
            data-cursor="SCROLL"
            aria-label="Scroll to explore"
            className="group relative grid size-28 place-items-center"
          >
            <svg viewBox="0 0 120 120" className="spin-slow absolute inset-0 size-full">
              <defs>
                <path id="hero-circle" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0" />
              </defs>
              <text className="fill-white/70 font-mono text-[9.5px] uppercase tracking-[0.32em]">
                <textPath href="#hero-circle">Scroll to dissolve ✦ Scroll to dissolve ✦</textPath>
              </text>
            </svg>
            <span className="grid size-12 place-items-center rounded-full border border-white/20 bg-white/5 text-acid transition-all duration-500 group-hover:scale-110 group-hover:bg-acid group-hover:text-black">
              <ChevronsDown className="size-5 animate-bounce" />
            </span>
          </button>
        </motion.div>
      </motion.div>
    </section>
  );
}

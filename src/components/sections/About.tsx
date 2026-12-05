import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useInView,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useXP } from "../../context/Experience";
import { ACCENT_HEX, STATS, TIMELINE } from "../../lib/content";
import NeonButton from "../ui/NeonButton";
import SplitText, { gradientChars } from "../ui/SplitText";
import TiltCard from "../ui/TiltCard";
import SectionLabel from "./SectionLabel";

/* ───────────── 1. Scroll-scrubbed manifesto ───────────── */
type Tone = "volt" | "plasma" | "acid";
const MANIFESTO: { w: string; tone?: Tone }[] = [
  { w: "We" },
  { w: "didn’t" },
  { w: "build" },
  { w: "a" },
  { w: "website." },
  { w: "We" },
  { w: "opened" },
  { w: "a" },
  { w: "door.", tone: "plasma" },
  { w: "Behind" },
  { w: "it" },
  { w: "waits" },
  { w: "a" },
  { w: "world" },
  { w: "where" },
  { w: "pixels", tone: "volt" },
  { w: "dream,", tone: "volt" },
  { w: "light", tone: "volt" },
  { w: "has", tone: "volt" },
  { w: "weight,", tone: "volt" },
  { w: "and" },
  { w: "you" },
  { w: "are" },
  { w: "not" },
  { w: "a" },
  { w: "visitor" },
  { w: "—" },
  { w: "you" },
  { w: "are" },
  { w: "the" },
  { w: "signal.", tone: "acid" },
];

function Word({ w, tone, range, progress }: { w: string; tone?: Tone; range: [number, number]; progress: MotionValue<number> }) {
  const opacity = useTransform(progress, range, [0.1, 1]);
  const y = useTransform(progress, range, [14, 0]);
  const color = tone ? ACCENT_HEX[tone] : "#f3efff";
  return (
    <motion.span
      style={{
        opacity,
        y,
        color,
        textShadow: tone === "acid" ? "0 0 40px rgba(198,255,43,.7)" : tone ? `0 0 30px ${color}66` : undefined,
      }}
      className="mr-[0.26em] inline-block"
    >
      {w}
    </motion.span>
  );
}

function Statement() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 28, mass: 0.3 });
  const n = MANIFESTO.length;
  const barW = useTransform(progress, [0, 1], ["0%", "100%"]);

  return (
    <div ref={ref} className="relative h-[280vh]">
      <div className="sticky top-0 flex h-[100svh] flex-col justify-center px-5 md:px-10">
        <div className="mx-auto w-full max-w-[88rem]">
          <SectionLabel index="04" title="About" />
          <p className="mt-8 font-display text-[clamp(1.55rem,4.5vw,4.4rem)] font-bold leading-[1.18] tracking-[-0.02em] md:mt-12">
            {MANIFESTO.map((m, i) => (
              <Word
                key={i}
                w={m.w}
                tone={m.tone}
                progress={progress}
                range={[(i / n) * 0.82, (i / n) * 0.82 + 0.1]}
              />
            ))}
          </p>
          <div className="mt-10 h-px w-full max-w-sm bg-white/10 md:mt-14">
            <motion.div style={{ width: barW }} className="h-full bg-gradient-to-r from-volt via-plasma to-acid" />
          </div>
        </div>
      </div>
    </div>
  );
}

/* ───────────── 2. Scroll-driven typographic slabs ───────────── */
function Slabs() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const a = useTransform(scrollYProgress, [0, 1], ["22%", "-42%"]);
  const b = useTransform(scrollYProgress, [0, 1], ["-52%", "14%"]);
  const c = useTransform(scrollYProgress, [0, 1], ["18%", "-34%"]);
  const common =
    "block whitespace-nowrap font-display text-[clamp(3.4rem,14vw,14rem)] font-black uppercase leading-[0.98] tracking-[-0.04em]";

  return (
    <div ref={ref} className="relative overflow-hidden py-20 md:py-36">
      <motion.span style={{ x: a }} className={`${common} text-white`}>
        Not a place. Not a place.
      </motion.span>
      <motion.span style={{ x: b }} className={`${common} text-outline [--outline:#c6ff2b]`}>
        A frequency. A frequency.
      </motion.span>
      <motion.span style={{ x: c }} className={`${common} text-gradient`}>
        Tune in. Tune in. Tune in.
      </motion.span>
    </div>
  );
}

/* ───────────── 3. Timeline ───────────── */
function YearCounter({ year }: { year: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [n, setN] = useState(year - 60);
  useEffect(() => {
    if (!inView) return;
    const c = animate(year - 60, year, { duration: 1.8, ease: [0.16, 1, 0.3, 1], onUpdate: (v) => setN(Math.round(v)) });
    return () => c.stop();
  }, [inView, year]);
  return <span ref={ref}>{n}</span>;
}

function Timeline() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 100, damping: 24 });

  return (
    <div ref={ref} className="relative mx-auto max-w-6xl px-5 py-20 md:px-10 md:py-32">
      <SectionLabel index="04.1" title="Transmissions" />
      <h3 className="mt-8 font-display text-[clamp(2rem,5vw,4.5rem)] font-black uppercase leading-[0.98] tracking-[-0.03em]">
        <SplitText text="HOW THE WORLD" stagger={0.022} />
        <span className="block text-outline">
          <SplitText text="GOT BROKEN." stagger={0.022} delay={0.2} />
        </span>
      </h3>

      <div className="relative mt-16 md:mt-24">
        <div className="absolute bottom-0 left-[11px] top-0 w-px bg-white/10 md:left-1/2" />
        <motion.div
          style={{ scaleY }}
          className="absolute bottom-0 left-[10px] top-0 w-[3px] origin-top rounded-full bg-gradient-to-b from-volt via-plasma to-acid shadow-[0_0_14px_#24d8ff] md:left-[calc(50%-1px)]"
        />

        <div className="space-y-16 md:space-y-28">
          {TIMELINE.map((t, i) => {
            const color = ACCENT_HEX[t.accent];
            const left = i % 2 === 0;
            return (
              <div key={t.year} className="relative grid items-center gap-5 pl-10 md:grid-cols-2 md:gap-24 md:pl-0">
                <span
                  className="absolute left-0 top-3 size-6 rounded-full border-2 bg-void md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2"
                  style={{ borderColor: color, boxShadow: `0 0 24px ${color}` }}
                />
                <motion.div
                  initial={{ opacity: 0, x: left ? -60 : 60 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
                  className={`font-display text-[clamp(4.2rem,15vw,11rem)] font-black leading-none tracking-[-0.05em] ${
                    left ? "md:order-1 md:text-right" : "md:order-2"
                  }`}
                  style={{
                    WebkitTextStroke: `4px ${color}`,
                    paintOrder: "stroke fill",
                    color: "#030007",
                    textShadow: `0 0 60px ${color}44`,
                  }}
                >
                  <YearCounter year={t.year} />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, x: left ? 60 : -60 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.5 }}
                  transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
                  className={left ? "md:order-2" : "md:order-1"}
                >
                  <div className="glass rounded-3xl p-6 md:p-8">
                    <div className="font-mono text-[11px] uppercase tracking-[0.3em]" style={{ color }}>
                      Transmission 0{i + 1}
                    </div>
                    <h4 className="mt-3 font-display text-2xl font-black tracking-tight text-white md:text-3xl">{t.title}</h4>
                    <p className="mt-3 text-base leading-relaxed text-white/60">{t.text}</p>
                  </div>
                </motion.div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* ───────────── 4. Stats ───────────── */
function CountUp({ value, decimals, suffix }: { value: number; decimals: number; suffix: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.8 });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const c = animate(0, value, { duration: 2.2, ease: [0.16, 1, 0.3, 1], onUpdate: setN });
    return () => c.stop();
  }, [inView, value]);
  return (
    <span ref={ref}>
      {n.toFixed(decimals)}
      {suffix}
    </span>
  );
}

function Stats() {
  const { goTo } = useXP();
  const colors = ["#9d4dff", "#24d8ff", "#c6ff2b", "#ffffff"];
  return (
    <div className="mx-auto max-w-[88rem] px-5 pb-28 pt-8 md:px-10 md:pb-44">
      <div className="grid grid-cols-2 gap-3 md:gap-6 lg:grid-cols-4">
        {STATS.map((s, i) => (
          <motion.div
            key={s.label}
            initial={{ opacity: 0, y: 50 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: i * 0.08 }}
          >
            <TiltCard max={10} className="glass overflow-hidden rounded-3xl p-5 md:p-7">
              <div className="font-display text-[clamp(1.9rem,4.6vw,4rem)] font-black leading-none tracking-tight" style={{ color: colors[i], textShadow: `0 0 40px ${colors[i]}55` }}>
                <CountUp value={s.value} decimals={s.decimals} suffix={s.suffix} />
              </div>
              <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.22em] text-white/50 md:text-[11px]">{s.label}</div>
            </TiltCard>
          </motion.div>
        ))}
      </div>

      <div className="mt-24 flex flex-col items-center text-center md:mt-40">
        <h3 className="font-display text-[clamp(2.4rem,9vw,9rem)] font-black uppercase leading-[0.92] tracking-[-0.04em]">
          <SplitText text="THE DOOR" stagger={0.03} />
          <span className="block">
            <SplitText text="IS OPEN." stagger={0.03} delay={0.2} charStyle={gradientChars()} />
          </span>
        </h3>
        <p className="mt-6 max-w-md text-white/55">One step and the old world buffers forever.</p>
        <div className="mt-10">
          <NeonButton onClick={() => goTo("footer")} cursorLabel="STEP IN">
            Step through
          </NeonButton>
        </div>
      </div>
    </div>
  );
}

export default function About() {
  return (
    <section id="about" className="relative z-10">
      <Statement />
      <Slabs />
      <Timeline />
      <Stats />
    </section>
  );
}

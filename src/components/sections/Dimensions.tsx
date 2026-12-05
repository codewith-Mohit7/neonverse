import { useRef, useState, type ReactNode } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useXP } from "../../context/Experience";
import { useIsMobile } from "../../hooks/useMediaQuery";
import { ACCENT_HEX, WORLDS, type World } from "../../lib/content";
import { scrollToY } from "../../lib/scroll";
import NeonButton from "../ui/NeonButton";
import SplitText from "../ui/SplitText";
import SectionLabel from "./SectionLabel";
import { CrystalArt, HeliosArt, VerdantArt } from "./WorldArt";

/* ───────── Gateway (intro) slide ───────── */
function IntroSlide({ onPick }: { onPick: (k: number) => void }) {
  const orbs = [
    { k: 1, bg: "radial-gradient(circle at 30% 30%, #f5e9ff, #9d4dff 45%, #2a0b5e)", glow: "#9d4dff", size: "size-24 md:size-36" },
    { k: 2, bg: "radial-gradient(circle at 30% 30%, #f4ffd0, #c6ff2b 45%, #1c3a00)", glow: "#c6ff2b", size: "size-20 md:size-28" },
    { k: 3, bg: "radial-gradient(circle at 30% 30%, #e3fbff, #24d8ff 45%, #022a40)", glow: "#24d8ff", size: "size-28 md:size-44" },
  ];
  return (
    <div className="relative flex h-full w-screen shrink-0 items-center px-5 pb-24 pt-20 md:px-16 md:pb-28">
      <div className="mx-auto grid w-full max-w-[88rem] items-center gap-8 lg:grid-cols-[1.35fr_1fr] lg:gap-12">
        <div>
          <SectionLabel index="02" title="Dimensions" />
          <h2 className="mt-6 font-display text-[clamp(2.3rem,min(8vw,12.5vh),8rem)] font-black uppercase leading-[0.94] tracking-[-0.03em] md:mt-10">
            <SplitText text="THREE WORLDS." stagger={0.03} />
            <span className="block [--outline:#24d8ff]">
              <SplitText text="ZERO RULES." stagger={0.03} delay={0.25} charClassName="text-outline" />
            </span>
          </h2>
          <p className="mt-6 max-w-md text-sm leading-relaxed text-white/60 md:mt-8 md:text-base">
            Keep scrolling — the page turns sideways. Each dimension runs on its own physics, its own palette and its own
            idea of what a day is.
          </p>
          <div className="mt-6 flex items-center gap-4 font-mono text-[11px] uppercase tracking-[0.3em] text-acid md:mt-8">
            <span>Scroll to travel</span>
            <motion.span animate={{ x: [0, 18, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: "easeInOut" }}>
              <ArrowRight className="size-5" />
            </motion.span>
          </div>
        </div>

        <div className="flex items-end justify-center gap-4 md:gap-8">
          {orbs.map((o, i) => (
            <motion.button
              key={o.k}
              onClick={() => onPick(o.k)}
              data-cursor="JUMP"
              aria-label={`Travel to ${WORLDS[o.k - 1].name}`}
              animate={{ y: [0, i % 2 ? 16 : -16, 0] }}
              transition={{ repeat: Infinity, duration: 5 + i, ease: "easeInOut" }}
              whileHover={{ scale: 1.12 }}
              className="group relative flex flex-col items-center gap-3"
            >
              <span
                className={`${o.size} rounded-full`}
                style={{ background: o.bg, boxShadow: `0 0 60px 6px ${o.glow}66, inset -10px -14px 30px rgba(0,0,0,.55)` }}
              />
              <span className="font-mono text-[9px] uppercase tracking-[0.25em] text-white/50 transition group-hover:text-white md:text-[10px]">
                {WORLDS[o.k - 1].name}
              </span>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ───────── World slide ───────── */
interface SlideProps {
  world: World;
  k: number;
  progress: MotionValue<number>;
  mobile: boolean;
  onOpen: () => void;
}

function Portal({ k, children, color }: { k: number; children: ReactNode; color: string }) {
  const aspect =
    k === 1
      ? "aspect-[3/4] md:h-[64svh]"
      : k === 2
        ? "aspect-square md:h-[62svh]"
        : "aspect-[1.12/1] md:h-[56svh]";
  const radius = k === 1 ? "rounded-t-[999px] rounded-b-[2rem]" : k === 2 ? "rounded-full" : "";
  const clip = k === 3 ? { clipPath: "polygon(25% 0, 75% 0, 100% 50%, 75% 100%, 25% 100%, 0 50%)" } : undefined;

  return (
    <div className={`relative h-[25svh] md:max-h-[640px] ${aspect}`}>
      <div className="absolute -inset-6 rounded-full opacity-40 blur-3xl" style={{ background: color }} />
      <div
        className={`absolute inset-0 overflow-hidden ${radius}`}
        style={{ ...clip, boxShadow: k === 3 ? undefined : `0 0 0 1px ${color}77, 0 0 80px -10px ${color}` }}
      >
        {children}
      </div>
      {k === 3 && (
        <svg viewBox="0 0 112 100" className="pointer-events-none absolute inset-0 size-full" preserveAspectRatio="none" fill="none">
          <polygon points="28,1 84,1 111,50 84,99 28,99 1,50" stroke={color} strokeWidth="1.2" vectorEffect="non-scaling-stroke" />
        </svg>
      )}
    </div>
  );
}

function WorldSlide({ world, k, progress, mobile, onOpen }: SlideProps) {
  const color = ACCENT_HEX[world.accent];
  const a = (k - 1) / 3;
  const b = k / 3;
  const c = (k + 1) / 3;
  const numX = useTransform(progress, [a, b, c], [360, 0, -360]);
  const portalX = useTransform(progress, [a, b, c], [150, 0, -150]);
  const portalR = useTransform(progress, [a, b, c], [k % 2 ? 7 : -7, 0, k % 2 ? -7 : 7]);
  const textX = useTransform(progress, [a, b, c], [70, 0, -70]);

  return (
    <div className="relative flex h-full w-screen shrink-0 items-center overflow-hidden px-5 pb-24 pt-20 md:px-16 md:pb-28 md:pt-24">
      {/* world tint */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: `radial-gradient(70% 70% at ${k === 2 ? 30 : 72}% 50%, ${color}2e, transparent 70%)` }}
      />
      {/* giant parallax numeral */}
      <motion.span
        style={{ x: numX, ["--outline" as string]: color }}
        className="text-outline-thin pointer-events-none absolute -bottom-[6vw] left-[-2vw] select-none font-display text-[44vw] font-black leading-none opacity-40 md:text-[34vw]"
        aria-hidden
      >
        {world.n}
      </motion.span>

      <div className="relative mx-auto grid w-full max-w-[88rem] items-center gap-5 md:grid-cols-[1.05fr_0.95fr] md:gap-12">
        <motion.div style={{ x: textX }} className="relative z-10 md:order-1">
          <div
            className="flex flex-wrap items-center gap-x-3 font-mono text-[10px] uppercase tracking-[0.3em] md:text-[11px]"
            style={{ color }}
          >
            <span>World {world.n}</span>
            <span className="h-px w-8" style={{ background: color }} />
            <span className="text-white/45">{world.coords}</span>
          </div>
          <h3 className="mt-2 font-display text-[clamp(2.1rem,5.3vw,5.6rem)] font-black uppercase leading-[0.92] tracking-[-0.03em] text-white md:mt-4">
            {world.name}
          </h3>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.4em] text-white/50 md:text-xs">{world.sub}</p>
          <p className="mt-3 line-clamp-3 max-w-md text-[13px] leading-relaxed text-white/65 md:mt-6 md:line-clamp-none md:text-base">
            {world.blurb}
          </p>

          <div className="mt-4 grid max-w-md grid-cols-3 gap-3 md:mt-8 md:gap-5">
            {world.stats.map((s) => (
              <div key={s.label}>
                <div className="font-mono text-[8px] uppercase tracking-[0.18em] text-white/40 md:text-[10px]">{s.label}</div>
                <div className="mt-1 font-display text-sm font-bold text-white md:text-lg">{s.value}</div>
                <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/10">
                  <motion.div
                    className="h-full origin-left rounded-full"
                    style={{ background: color, boxShadow: `0 0 10px ${color}` }}
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: s.pct / 100 }}
                    viewport={{ amount: 0.8 }}
                    transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 md:mt-9">
            <NeonButton variant="solid" color={color} onClick={onOpen} cursorLabel="JUMP">
              Jump in
            </NeonButton>
          </div>
        </motion.div>

        <motion.div
          style={{ x: portalX, rotate: portalR }}
          className="relative z-10 flex justify-center md:order-2"
        >
          <Portal k={k} color={color}>
            {k === 1 && <HeliosArt />}
            {k === 2 && <VerdantArt mobile={mobile} />}
            {k === 3 && <CrystalArt />}
            <div className="pointer-events-none absolute inset-x-0 top-[7%] z-10 text-center font-mono text-[8px] uppercase tracking-[0.35em] text-white/60 md:text-[10px]">
              ◉ Live feed · {world.id}
            </div>
          </Portal>
        </motion.div>
      </div>
    </div>
  );
}

/* ───────── Section ───────── */
export default function Dimensions() {
  const { openDossier } = useXP();
  const mobile = useIsMobile();
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const progress = useSpring(scrollYProgress, { stiffness: 110, damping: 26, mass: 0.35 });
  const x = useTransform(progress, [0, 1], ["0%", "-75%"]);
  const [active, setActive] = useState(0);

  useMotionValueEvent(progress, "change", (v) => setActive(Math.min(3, Math.max(0, Math.round(v * 3)))));

  const jump = (k: number) => {
    const el = ref.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const total = el.offsetHeight - window.innerHeight;
    scrollToY(top + (k / 3) * total + 2, false, 1.8);
  };

  const labels = ["Gateway", ...WORLDS.map((w) => w.name)];

  return (
    <section id="dimensions" ref={ref} className="relative z-10" style={{ height: "400vh" }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <motion.div style={{ x }} className="flex h-full w-[400vw] will-change-transform">
          <IntroSlide onPick={jump} />
          {WORLDS.map((w, i) => (
            <WorldSlide
              key={w.id}
              world={w}
              k={i + 1}
              progress={progress}
              mobile={mobile}
              onOpen={() =>
                openDossier({
                  kicker: `World ${w.n} // ${w.coords}`,
                  title: w.name,
                  subtitle: w.sub,
                  body: w.body,
                  accent: w.accent,
                  stats: w.stats,
                  action: { label: "Initiate jump", kind: "jump" },
                })
              }
            />
          ))}
        </motion.div>

        {/* HUD */}
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center md:bottom-7">
          <div className="glass pointer-events-auto flex items-center gap-1 rounded-full p-1.5 md:gap-2 md:p-2">
            {labels.map((label, k) => {
              const on = active === k;
              return (
                <button
                  key={label}
                  onClick={() => jump(k)}
                  aria-label={`Go to ${label}`}
                  aria-current={on}
                  className={`flex items-center gap-2 rounded-full px-3 py-2 font-mono text-[10px] uppercase tracking-[0.18em] transition-all duration-500 md:px-4 md:text-[11px] ${
                    on ? "bg-white/12 text-white" : "text-white/45 hover:text-white"
                  }`}
                >
                  <span
                    className="size-1.5 rounded-full transition-all"
                    style={{
                      background: on ? (k === 0 ? "#fff" : ACCENT_HEX[WORLDS[k - 1].accent]) : "rgba(255,255,255,.35)",
                      boxShadow: on && k > 0 ? `0 0 10px ${ACCENT_HEX[WORLDS[k - 1].accent]}` : "none",
                    }}
                  />
                  <span className={on ? "inline" : "hidden md:inline"}>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
        <motion.div
          className="absolute inset-x-0 bottom-0 z-20 h-[3px] origin-left bg-gradient-to-r from-volt via-plasma to-acid"
          style={{ scaleX: progress }}
        />
      </div>
    </section>
  );
}

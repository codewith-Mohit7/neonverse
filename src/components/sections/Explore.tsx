import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useXP } from "../../context/Experience";
import { ACCENT_HEX, EXPLORE_CARDS, type ExploreCard } from "../../lib/content";
import ScrambleText, { useScramble } from "../ui/ScrambleText";
import SplitText, { gradientChars } from "../ui/SplitText";
import TiltCard from "../ui/TiltCard";
import CardArt from "./CardArt";
import SectionLabel from "./SectionLabel";

const expo = [0.16, 1, 0.3, 1] as const;

function Card({ card, i }: { card: ExploreCard; i: number }) {
  const { openDossier } = useXP();
  const color = ACCENT_HEX[card.accent];
  const [title, run] = useScramble(card.title, 600);

  const open = () =>
    openDossier({
      kicker: `${card.n} // ${card.tag}`,
      title: card.title,
      body: card.body,
      accent: card.accent,
      stats: card.stats,
      action: { label: "Request access", kind: "access" },
    });

  const col = i % 3;
  return (
    <motion.div
      initial={{ opacity: 0, y: 90, rotateX: -16 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 1.1, ease: expo, delay: (col % 3) * 0.12 }}
      style={{ transformPerspective: 1000 }}
      className={col === 1 ? "lg:translate-y-14" : col === 2 ? "lg:translate-y-28" : ""}
      onPointerEnter={run}
    >
      <TiltCard
        onClick={open}
        cursorLabel="OPEN"
        ariaLabel={`Open ${card.title}`}
        max={9}
        className="rounded-[2rem]"
      >
        {/* glass body + clipped ambient glow */}
        <div className="glass absolute inset-0 overflow-hidden rounded-[inherit] transition-shadow duration-500 group-hover/tilt:shadow-[0_0_60px_-10px_var(--c)]" style={{ ["--c" as string]: color }}>
          <div
            className="absolute -right-24 -top-24 size-64 rounded-full opacity-25 blur-3xl transition-opacity duration-500 group-hover/tilt:opacity-60"
            style={{ background: color }}
          />
          <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/40 to-transparent" />
        </div>

        <div className="relative flex h-full flex-col p-5 md:p-6" style={{ transformStyle: "preserve-3d" }}>
          <div className="flex items-center justify-between" style={{ transform: "translateZ(20px)" }}>
            <span className="font-mono text-xs tracking-[0.2em]" style={{ color }}>
              {card.n}
            </span>
            <span className="rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.25em] text-white/70">
              {card.tag}
            </span>
          </div>

          <div
            className="relative my-5 h-44 overflow-hidden rounded-2xl border border-white/10 bg-black/40 md:h-52"
            style={{ transform: "translateZ(45px)" }}
          >
            <div className="absolute inset-0 opacity-60" style={{ background: `radial-gradient(circle at 50% 50%, ${color}26, transparent 65%)` }} />
            <CardArt variant={card.art} color={color} />
            <div className="pointer-events-none absolute inset-x-0 top-0 h-1/3 -translate-y-full bg-gradient-to-b from-transparent via-white/10 to-transparent opacity-0 transition-all duration-1000 group-hover/tilt:translate-y-[300%] group-hover/tilt:opacity-100" />
          </div>

          <h3
            className="font-display text-xl font-black leading-tight tracking-tight text-white md:text-[1.65rem]"
            style={{ transform: "translateZ(60px)" }}
          >
            {title}
          </h3>
          <p className="mt-3 text-sm leading-relaxed text-white/60" style={{ transform: "translateZ(30px)" }}>
            {card.blurb}
          </p>

          <div className="mt-auto flex items-end justify-between pt-6" style={{ transform: "translateZ(40px)" }}>
            <div className="flex gap-1.5">
              {card.stats.map((s) => (
                <span key={s.label} className="h-1 rounded-full" style={{ width: 8 + s.pct * 0.22, background: color, opacity: 0.35 + s.pct / 160 }} />
              ))}
            </div>
            <span
              className="relative isolate grid size-11 place-items-center overflow-hidden rounded-full border border-white/15 bg-white/5 text-white transition-all duration-500 group-hover/tilt:rotate-45 group-hover/tilt:border-transparent group-hover/tilt:text-black"
              style={{ ["--c" as string]: color }}
            >
              <ArrowUpRight className="size-5" />
              <span className="absolute inset-0 -z-10 scale-0 rounded-full bg-[var(--c)] transition-transform duration-500 group-hover/tilt:scale-100" />
            </span>
          </div>
        </div>
      </TiltCard>
    </motion.div>
  );
}

export default function Explore() {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const x1 = useTransform(scrollYProgress, [0, 1], ["0%", "-7%"]);
  const x2 = useTransform(scrollYProgress, [0, 1], ["0%", "7%"]);

  return (
    <section id="explore" ref={ref} className="relative z-10 px-5 pb-28 pt-24 md:px-10 md:pb-52 md:pt-36">
      <div className="mx-auto max-w-[88rem]">
        <SectionLabel index="01" title="Explore" />

        <div className="mt-10 grid items-end gap-10 lg:grid-cols-[1fr_20rem]">
          <h2 className="font-display text-[clamp(2.2rem,6.4vw,6.8rem)] font-black uppercase leading-[0.95] tracking-[-0.03em]">
            <motion.span style={{ x: x1 }} className="block">
              <SplitText text="CHOOSE YOUR" stagger={0.025} />
            </motion.span>
            <motion.span style={{ x: x2 }} className="block">
              <SplitText text="OWN GRAVITY." stagger={0.025} delay={0.2} charStyle={gradientChars()} />
            </motion.span>
          </h2>
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 1, ease: expo, delay: 0.3 }}
            className="text-base leading-relaxed text-white/60 lg:pb-3"
          >
            Six signals are broadcasting right now. Each one is a doorway, a discipline and a dare.
            <span className="mt-4 block font-mono text-[11px] uppercase tracking-[0.25em] text-acid">
              <ScrambleText text="Tap a card to open its dossier →" />
            </span>
          </motion.p>
        </div>

        <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7 lg:pb-28">
          {EXPLORE_CARDS.map((card, i) => (
            <Card key={card.id} card={card} i={i} />
          ))}
        </div>
      </div>
    </section>
  );
}

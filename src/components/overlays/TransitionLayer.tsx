import { AnimatePresence, motion, type useAnimationControls, type Variants } from "framer-motion";

type AnimationControls = ReturnType<typeof useAnimationControls>;

const COLS = 6;
const ease = [0.76, 0, 0.24, 1] as const;

const lead: Variants = {
  idle: { clipPath: "inset(100% 0% 0% 0%)" },
  cover: (i: number) => ({
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.55, ease, delay: i * 0.045 },
  }),
  reveal: (i: number) => ({
    clipPath: "inset(0% 0% 100% 0%)",
    transition: { duration: 0.65, ease, delay: 0.1 + i * 0.045 },
  }),
};

const follow: Variants = {
  idle: { clipPath: "inset(100% 0% 0% 0%)" },
  cover: (i: number) => ({
    clipPath: "inset(0% 0% 0% 0%)",
    transition: { duration: 0.55, ease, delay: 0.12 + i * 0.045 },
  }),
  reveal: (i: number) => ({
    clipPath: "inset(0% 0% 100% 0%)",
    transition: { duration: 0.65, ease, delay: i * 0.045 },
  }),
};

const LEAD_BG = [
  "linear-gradient(180deg,#9d4dff,#5b19ff)",
  "linear-gradient(180deg,#24d8ff,#1f6bff)",
  "linear-gradient(180deg,#c6ff2b,#6bd400)",
  "linear-gradient(180deg,#9d4dff,#24d8ff)",
  "linear-gradient(180deg,#24d8ff,#c6ff2b)",
  "linear-gradient(180deg,#c6ff2b,#9d4dff)",
];

interface Props {
  controls: AnimationControls;
  label: string;
  covered: boolean;
}

export default function TransitionLayer({ controls, label, covered }: Props) {
  return (
    <div className="pointer-events-none fixed inset-0 z-[170]" aria-hidden>
      {Array.from({ length: COLS }).map((_, i) => (
        <motion.div
          key={`l${i}`}
          custom={i}
          variants={lead}
          initial="idle"
          animate={controls}
          className="absolute inset-y-0"
          style={{ left: `${(i * 100) / COLS}%`, width: `${100 / COLS + 0.2}%`, background: LEAD_BG[i] }}
        />
      ))}
      {Array.from({ length: COLS }).map((_, i) => (
        <motion.div
          key={`f${i}`}
          custom={i}
          variants={follow}
          initial="idle"
          animate={controls}
          className="absolute inset-y-0 bg-void"
          style={{ left: `${(i * 100) / COLS}%`, width: `${100 / COLS + 0.2}%` }}
        />
      ))}
      <AnimatePresence>
        {covered && (
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center gap-3"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.08 }}
            transition={{ duration: 0.25 }}
          >
            <span className="font-mono text-[11px] tracking-[0.5em] text-acid">▶ ENTERING SECTOR</span>
            <span
              className="glitch font-display text-[clamp(2rem,9vw,6rem)] font-black uppercase leading-none text-white"
              data-text={label}
            >
              {label}
            </span>
            <span className="h-px w-40 bg-gradient-to-r from-transparent via-plasma to-transparent" />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

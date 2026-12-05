import { motion, useScroll, useSpring } from "framer-motion";
import { useXP } from "../context/Experience";
import { useActiveSection } from "../hooks/useActiveSection";
import { SECTIONS } from "../lib/content";

/** Top progress bar + right-edge section index. */
export default function ScrollHud() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, mass: 0.3 });
  const active = useActiveSection();
  const { goTo, ready } = useXP();
  const idx = SECTIONS.findIndex((s) => s.id === active);

  return (
    <>
      <motion.div
        className="fixed inset-x-0 top-0 z-[90] h-[3px] origin-left bg-gradient-to-r from-volt via-plasma to-acid shadow-[0_0_14px_rgba(36,216,255,0.8)]"
        style={{ scaleX }}
        aria-hidden
      />

      <motion.aside
        initial={{ opacity: 0, x: 20 }}
        animate={ready ? { opacity: 1, x: 0 } : { opacity: 0, x: 20 }}
        transition={{ delay: 0.8, duration: 0.8 }}
        className="fixed right-6 top-1/2 z-[60] hidden -translate-y-1/2 flex-col items-end gap-3 xl:flex"
        aria-label="Section index"
      >
        <div className="mb-2 font-mono text-[10px] tracking-[0.3em] text-white/40">
          <span className="text-white">{String(idx + 1).padStart(2, "0")}</span> / {String(SECTIONS.length).padStart(2, "0")}
        </div>
        {SECTIONS.map((s) => {
          const on = s.id === active;
          return (
            <button
              key={s.id}
              onClick={() => goTo(s.id)}
              aria-label={`Go to ${s.label}`}
              aria-current={on}
              className="group flex items-center gap-3"
            >
              <span
                className={`font-mono text-[10px] uppercase tracking-[0.25em] transition-all duration-300 translate-x-2 opacity-0 group-hover:translate-x-0 group-hover:opacity-100 ${
                  on ? "text-acid" : "text-white/70"
                }`}
              >
                {s.label}
              </span>
              <span
                className={`block rounded-full transition-all duration-500 ${
                  on ? "h-6 w-[3px] bg-acid shadow-[0_0_12px_#c6ff2b]" : "h-[3px] w-[3px] bg-white/35 group-hover:bg-white"
                }`}
              />
            </button>
          );
        })}
      </motion.aside>
    </>
  );
}

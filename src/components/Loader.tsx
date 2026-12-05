import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Logo from "./ui/Logo";

const LOGS: [number, string][] = [
  [0, "BOOTING NEONVERSE KERNEL v35.0"],
  [14, "MOUNTING SHADER CORES ........ OK"],
  [34, "SYNCING PARTICLE FIELD ....... OK"],
  [56, "CALIBRATING GRAVITY .......... OK"],
  [78, "BREAKING REALITY.EXE ......... OK"],
  [96, "WELCOME, TRAVELER."],
];

const ease = [0.76, 0, 0.24, 1] as const;

interface Props {
  /** fired when the exit animation begins (page can start revealing) */
  onReveal: () => void;
  /** fired when the loader can be unmounted */
  onDone: () => void;
}

export default function Loader({ onReveal, onDone }: Props) {
  const [p, setP] = useState(0);
  const [exit, setExit] = useState(false);
  const cb = useRef({ onReveal, onDone });
  cb.current = { onReveal, onDone };

  useEffect(() => {
    const DUR = 3000;
    const start = performance.now();
    const timers: number[] = [];
    let raf = 0;
    const tick = (now: number) => {
      const k = Math.min(1, (now - start) / DUR);
      const eased = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      setP(Math.round(eased * 100));
      if (k < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        timers.push(
          window.setTimeout(() => {
            setExit(true);
            cb.current.onReveal();
            timers.push(window.setTimeout(() => cb.current.onDone(), 1500));
          }, 350),
        );
      }
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      timers.forEach(clearTimeout);
    };
  }, []);

  const shown = LOGS.filter(([t]) => p >= t);

  return (
    <div className="fixed inset-0 z-[200] overflow-hidden" role="status" aria-label="Loading NEONVERSE">
      {/* two shutters that split open */}
      <motion.div
        className="absolute inset-x-0 top-0 h-1/2 bg-void"
        animate={{ y: exit ? "-101%" : 0 }}
        transition={{ duration: 1, ease, delay: exit ? 0.45 : 0 }}
      >
        <div
          className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-plasma to-transparent transition-opacity duration-300"
          style={{ opacity: exit ? 1 : 0 }}
        />
      </motion.div>
      <motion.div
        className="absolute inset-x-0 bottom-0 h-1/2 bg-void"
        animate={{ y: exit ? "101%" : 0 }}
        transition={{ duration: 1, ease, delay: exit ? 0.45 : 0 }}
      >
        <div
          className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-volt to-transparent transition-opacity duration-300"
          style={{ opacity: exit ? 1 : 0 }}
        />
      </motion.div>

      {/* backdrop details */}
      <motion.div className="absolute inset-0" animate={{ opacity: exit ? 0 : 1 }} transition={{ duration: 0.5 }}>
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(rgba(157,77,255,.18) 1px, transparent 1px), linear-gradient(90deg, rgba(157,77,255,.18) 1px, transparent 1px)",
            backgroundSize: "56px 56px",
            maskImage: "radial-gradient(circle at center, #000 0%, transparent 65%)",
            WebkitMaskImage: "radial-gradient(circle at center, #000 0%, transparent 65%)",
          }}
        />
        <div className="absolute inset-x-0 top-0 h-24 animate-[scan-y_3s_linear_infinite] bg-gradient-to-b from-transparent via-plasma/15 to-transparent" />

        <div className="absolute left-5 top-5 font-mono text-[10px] tracking-[0.3em] text-white/40 md:left-10 md:top-8">
          SYS//NEONVERSE
        </div>
        <div className="absolute right-5 top-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.3em] text-white/40 md:right-10 md:top-8">
          <span className="size-1.5 animate-[blink_1s_infinite] rounded-full bg-acid" /> SECURE LINK
        </div>

        {/* center logo */}
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <div className="relative grid size-52 place-items-center md:size-64">
            <svg viewBox="0 0 200 200" className="spin-slow absolute inset-0 size-full" fill="none">
              <circle cx="100" cy="100" r="96" stroke="#24d8ff" strokeOpacity=".5" strokeDasharray="2 10" strokeLinecap="round" />
              <circle cx="100" cy="100" r="84" stroke="#9d4dff" strokeOpacity=".6" strokeDasharray="60 120" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <svg viewBox="0 0 200 200" className="spin-rev absolute inset-0 size-full" fill="none">
              <circle cx="100" cy="100" r="72" stroke="#c6ff2b" strokeOpacity=".7" strokeDasharray="20 200" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <div className="absolute size-24 rounded-full bg-volt/40 blur-3xl" />
            <Logo size={120} draw gid="lg-loader" className="relative drop-shadow-[0_0_24px_rgba(36,216,255,0.6)]" />
          </div>
          <div className="mt-8 flex gap-[0.45em] font-display text-xs font-black tracking-[0.2em] text-white md:text-sm">
            {"NEONVERSE".split("").map((c, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 + i * 0.07, duration: 0.6 }}
              >
                {c}
              </motion.span>
            ))}
          </div>
        </div>

        {/* boot log */}
        <div className="absolute bottom-6 left-5 max-w-[60%] font-mono text-[10px] leading-5 tracking-wider text-white/45 md:bottom-10 md:left-10 md:text-xs">
          {shown.slice(-4).map(([t, line], i, arr) => (
            <div key={t} className={i === arr.length - 1 ? "text-acid" : ""}>
              <span className="text-white/25">&gt; </span>
              {line}
            </div>
          ))}
        </div>

        {/* counter */}
        <div className="absolute bottom-3 right-5 font-display text-[22vw] font-black leading-none tabular-nums md:bottom-4 md:right-10 md:text-[11vw]">
          <span className="text-outline-thin [--outline:rgba(255,255,255,0.55)]">{String(p).padStart(3, "0")}</span>
        </div>

        {/* progress bar */}
        <div className="absolute inset-x-0 bottom-0 h-[3px] bg-white/5">
          <div
            className="h-full bg-gradient-to-r from-volt via-plasma to-acid shadow-[0_0_20px_#24d8ff]"
            style={{ width: `${p}%` }}
          />
        </div>
      </motion.div>

      {/* shutter flash line */}
      <motion.div
        className="absolute left-0 top-1/2 h-[3px] w-full -translate-y-1/2 bg-white shadow-[0_0_40px_10px_rgba(36,216,255,0.9)]"
        initial={{ scaleX: 0, opacity: 0 }}
        animate={exit ? { scaleX: [0, 1, 1], opacity: [0, 1, 0] } : { scaleX: 0, opacity: 0 }}
        transition={{ duration: 0.9, times: [0, 0.4, 1], ease: "easeOut" }}
      />
    </div>
  );
}

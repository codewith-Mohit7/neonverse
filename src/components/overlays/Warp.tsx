import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";

const COLORS = ["#9d4dff", "#24d8ff", "#c6ff2b", "#ffffff", "#24d8ff", "#9d4dff"];

function WarpCanvas() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const resize = () => {
      w = canvas.width = Math.floor(window.innerWidth * dpr);
      h = canvas.height = Math.floor(window.innerHeight * dpr);
    };
    resize();
    window.addEventListener("resize", resize);

    const N = window.innerWidth < 768 ? 220 : 420;
    const stars = Array.from({ length: N }, () => ({
      a: Math.random() * Math.PI * 2,
      r: Math.random() * 0.9,
      s: 0.4 + Math.random() * 0.9,
      c: COLORS[Math.floor(Math.random() * COLORS.length)],
    }));

    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = (now - start) / 1000;
      const speed = 0.004 + Math.pow(Math.min(t / 1.5, 1), 3) * 0.06;
      ctx.fillStyle = "rgba(3,0,7,0.3)";
      ctx.fillRect(0, 0, w, h);
      const cx = w / 2;
      const cy = h / 2;
      const maxR = Math.hypot(w, h) / 2;
      for (const s of stars) {
        const prev = s.r;
        s.r += speed * s.s * (0.6 + s.r * 3);
        if (s.r > 1.05) {
          s.r = 0.01 + Math.random() * 0.05;
          s.a = Math.random() * Math.PI * 2;
          continue;
        }
        const cos = Math.cos(s.a);
        const sin = Math.sin(s.a);
        ctx.strokeStyle = s.c;
        ctx.lineWidth = (0.6 + s.r * 3.2) * dpr;
        ctx.beginPath();
        ctx.moveTo(cx + cos * prev * maxR, cy + sin * prev * maxR);
        ctx.lineTo(cx + cos * s.r * maxR, cy + sin * s.r * maxR);
        ctx.stroke();
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export default function Warp({ active, label }: { active: boolean; label: string }) {
  return (
    <AnimatePresence>
      {active && (
        <motion.div
          key="warp"
          className="fixed inset-0 z-[180] bg-void"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.35 }}
          aria-hidden
        >
          <WarpCanvas />
          <motion.div
            className="absolute inset-0 flex flex-col items-center justify-center gap-4 text-center"
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: [0, 1, 1, 0], scale: [0.8, 1, 1.05, 1.6] }}
            transition={{ duration: 2, times: [0, 0.2, 0.7, 1] }}
          >
            <span className="font-mono text-[11px] tracking-[0.55em] text-plasma">HYPERSPACE JUMP ENGAGED</span>
            <span className="font-display text-[clamp(2.2rem,10vw,7rem)] font-black leading-none text-white [text-shadow:0_0_40px_rgba(157,77,255,0.9)]">
              {label}
            </span>
          </motion.div>
          <motion.div
            className="absolute inset-0 bg-[radial-gradient(circle_at_center,#fff,#9d4dff_30%,transparent_70%)]"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 0.95, 0] }}
            transition={{ duration: 2, times: [0, 0.7, 0.88, 1] }}
          />
        </motion.div>
      )}
    </AnimatePresence>
  );
}

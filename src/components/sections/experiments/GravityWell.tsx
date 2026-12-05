import { useEffect, useRef, useState } from "react";
import { Orbit } from "lucide-react";
import { useIsMobile } from "../../../hooks/useMediaQuery";
import ExperimentShell from "./ExperimentShell";

type Mode = "attract" | "repel" | "orbit";
const MODES: Mode[] = ["attract", "repel", "orbit"];

interface P {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

export default function GravityWell({ className }: { className?: string }) {
  const mobile = useIsMobile();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const modeRef = useRef<Mode>("attract");
  const [mode, setMode] = useState<Mode>("attract");
  const count = mobile ? 150 : 320;

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;
    const ps: P[] = Array.from({ length: count }, () => ({ x: 0, y: 0, vx: 0, vy: 0 }));
    const ptr = { x: 0, y: 0, active: false, down: false };

    const scatter = () => {
      for (const p of ps) {
        p.x = Math.random() * w;
        p.y = Math.random() * h;
        p.vx = (Math.random() - 0.5) * 2;
        p.vy = (Math.random() - 0.5) * 2;
      }
    };
    const resize = () => {
      const r = cv.getBoundingClientRect();
      w = cv.width = Math.max(2, Math.floor(r.width * dpr));
      h = cv.height = Math.max(2, Math.floor(r.height * dpr));
      ctx.fillStyle = "#030007";
      ctx.fillRect(0, 0, w, h);
      scatter();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(cv);

    const toLocal = (e: PointerEvent) => {
      const r = cv.getBoundingClientRect();
      ptr.x = (e.clientX - r.left) * dpr;
      ptr.y = (e.clientY - r.top) * dpr;
    };
    const onMove = (e: PointerEvent) => {
      toLocal(e);
      ptr.active = true;
    };
    const onDown = (e: PointerEvent) => {
      toLocal(e);
      ptr.active = true;
      ptr.down = true;
      // shockwave
      for (const p of ps) {
        const dx = p.x - ptr.x;
        const dy = p.y - ptr.y;
        const d = Math.hypot(dx, dy) + 20;
        const f = Math.min(14, (4200 * dpr) / d);
        p.vx += (dx / d) * f;
        p.vy += (dy / d) * f;
      }
    };
    const onUp = () => (ptr.down = false);
    const onLeave = () => {
      ptr.active = false;
      ptr.down = false;
    };
    cv.addEventListener("pointermove", onMove);
    cv.addEventListener("pointerdown", onDown);
    window.addEventListener("pointerup", onUp);
    cv.addEventListener("pointerleave", onLeave);

    let t = 0;
    let visible = false;
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (!visible) return;
      t += 0.016;
      const m = modeRef.current;
      let tx: number;
      let ty: number;
      if (ptr.active) {
        tx = ptr.x;
        ty = ptr.y;
      } else {
        tx = w / 2 + Math.cos(t * 0.7) * w * 0.28;
        ty = h / 2 + Math.sin(t * 1.1) * h * 0.22;
      }
      ctx.fillStyle = "rgba(3,0,7,0.2)";
      ctx.fillRect(0, 0, w, h);

      const maxV = 9 * dpr;
      for (const p of ps) {
        const dx = tx - p.x;
        const dy = ty - p.y;
        const d = Math.hypot(dx, dy) + 14 * dpr;
        let a = Math.min(0.9, (70 * dpr) / d);
        const sign = ptr.down ? -1.5 : 1;
        const nx = dx / d;
        const ny = dy / d;
        if (m === "attract") {
          p.vx += nx * a * sign;
          p.vy += ny * a * sign;
        } else if (m === "repel") {
          a *= 0.7;
          p.vx -= nx * a * sign;
          p.vy -= ny * a * sign;
        } else {
          p.vx += (-ny * a * 1.25 + nx * a * 0.35) * sign;
          p.vy += (nx * a * 1.25 + ny * a * 0.35) * sign;
        }
        p.vx *= 0.985;
        p.vy *= 0.985;
        const sp = Math.hypot(p.vx, p.vy);
        if (sp > maxV) {
          p.vx = (p.vx / sp) * maxV;
          p.vy = (p.vy / sp) * maxV;
        }
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) { p.x = 0; p.vx *= -0.8; }
        else if (p.x > w) { p.x = w; p.vx *= -0.8; }
        if (p.y < 0) { p.y = 0; p.vy *= -0.8; }
        else if (p.y > h) { p.y = h; p.vy *= -0.8; }

        const s = Math.min(1, sp / (6 * dpr));
        ctx.fillStyle = `hsl(${268 - s * 190} 100% ${55 + s * 15}%)`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, (1 + s * 1.9) * dpr, 0, Math.PI * 2);
        ctx.fill();
      }

      // attractor marker
      ctx.strokeStyle = ptr.down ? "rgba(36,216,255,.9)" : "rgba(198,255,43,.6)";
      ctx.lineWidth = 1.5 * dpr;
      ctx.beginPath();
      ctx.arc(tx, ty, (12 + Math.sin(t * 4) * 3 + (ptr.down ? 14 : 0)) * dpr, 0, Math.PI * 2);
      ctx.stroke();

      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(cv);

    return () => {
      io.disconnect();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
      cv.removeEventListener("pointermove", onMove);
      cv.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      cv.removeEventListener("pointerleave", onLeave);
    };
  }, [count]);

  return (
    <ExperimentShell
      n="01"
      title="Gravity Well"
      hint="Move to bend space · click to detonate"
      icon={<Orbit className="size-4" />}
      className={className}
      right={
        <span className="hidden font-mono text-[10px] uppercase tracking-[0.25em] text-white/45 sm:block">
          {count} bodies
        </span>
      }
    >
      <canvas
        ref={canvasRef}
        data-cursor="PLAY"
        className="absolute inset-0 h-full w-full"
        style={{ touchAction: "pan-y" }}
      />
      <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center">
        <div className="glass flex gap-1 rounded-full p-1">
          {MODES.map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              aria-pressed={mode === m}
              className={`rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] transition ${
                mode === m ? "bg-acid text-black" : "text-white/60 hover:text-white"
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>
    </ExperimentShell>
  );
}

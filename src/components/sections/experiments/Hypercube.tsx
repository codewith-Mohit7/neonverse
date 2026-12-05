import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Box, Maximize2, RotateCcw } from "lucide-react";
import ExperimentShell from "./ExperimentShell";

const FACES = [
  { t: "rotateY(0deg)", label: "N", c: "#9d4dff" },
  { t: "rotateY(90deg)", label: "E", c: "#24d8ff" },
  { t: "rotateY(180deg)", label: "O", c: "#c6ff2b" },
  { t: "rotateY(270deg)", label: "N", c: "#9d4dff" },
  { t: "rotateX(90deg)", label: "V", c: "#24d8ff" },
  { t: "rotateX(-90deg)", label: "∞", c: "#c6ff2b" },
];

export default function Hypercube({ className }: { className?: string }) {
  const stage = useRef<HTMLDivElement>(null);
  const cube = useRef<HTMLDivElement>(null);
  const [exploded, setExploded] = useState(false);
  const rot = useRef({ x: -24, y: 30, vx: 0, vy: 0.4, dragging: false, lx: 0, ly: 0 });

  useEffect(() => {
    const el = stage.current;
    if (!el) return;
    let raf = 0;
    let visible = false;
    const tick = () => {
      raf = 0;
      if (!visible) return;
      const r = rot.current;
      if (!r.dragging) {
        r.vy += (0.4 - r.vy) * 0.02;
        r.vx *= 0.95;
        r.x += r.vx;
        r.y += r.vy;
      }
      if (cube.current) cube.current.style.transform = `rotateX(${r.x}deg) rotateY(${r.y}deg)`;
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(el);
    return () => {
      io.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    const r = rot.current;
    r.dragging = true;
    r.lx = e.clientX;
    r.ly = e.clientY;
    e.currentTarget.setPointerCapture(e.pointerId);
  };
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    const r = rot.current;
    if (!r.dragging) return;
    const dx = e.clientX - r.lx;
    const dy = e.clientY - r.ly;
    r.lx = e.clientX;
    r.ly = e.clientY;
    r.y += dx * 0.55;
    r.x -= dy * 0.55;
    r.vy = dx * 0.55;
    r.vx = -dy * 0.55;
  };
  const onUp = () => {
    rot.current.dragging = false;
  };
  const reset = () => {
    Object.assign(rot.current, { x: -24, y: 30, vx: 0, vy: 0.4 });
    setExploded(false);
  };

  const d = exploded ? 150 : 62;

  return (
    <ExperimentShell
      n="03"
      title="Hypercube"
      hint="Drag to spin · throw it"
      icon={<Box className="size-4" />}
      className={className}
      delay={0.05}
    >
      <div
        ref={stage}
        data-cursor="DRAG"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        className="absolute inset-0 grid cursor-grab place-items-center active:cursor-grabbing"
        style={{ perspective: 760, touchAction: "pan-y" }}
      >
        <div
          className="absolute size-44 rounded-full opacity-40 blur-3xl"
          style={{ background: "radial-gradient(circle,#9d4dff,#24d8ff 60%,transparent)" }}
        />
        <div ref={cube} className="relative size-[124px]" style={{ transformStyle: "preserve-3d" }}>
          {FACES.map((f, i) => (
            <div
              key={i}
              className="absolute inset-0 grid select-none place-items-center border font-display text-4xl font-black"
              style={{
                transform: `${f.t} translateZ(${d}px)`,
                transition: "transform 1s cubic-bezier(.16,1,.3,1)",
                borderColor: `${f.c}aa`,
                background: `linear-gradient(135deg, ${f.c}2e, ${f.c}08)`,
                boxShadow: `inset 0 0 30px ${f.c}40, 0 0 20px ${f.c}22`,
                color: f.c,
                textShadow: `0 0 20px ${f.c}`,
              }}
            >
              {f.label}
            </div>
          ))}
          <div
            className="absolute left-1/2 top-1/2 size-10 -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              background: "radial-gradient(circle at 35% 35%, #fff, #c6ff2b 45%, #4a7a00)",
              boxShadow: "0 0 50px 12px rgba(198,255,43,.55)",
              transform: `scale(${exploded ? 1.7 : 1})`,
              transition: "transform 1s cubic-bezier(.16,1,.3,1)",
            }}
          />
        </div>
      </div>

      <div className="absolute inset-x-0 bottom-2 z-10 flex justify-center gap-2">
        <button
          onClick={() => setExploded((v) => !v)}
          aria-pressed={exploded}
          className="glass flex items-center gap-2 rounded-full px-4 py-2 font-mono text-[10px] uppercase tracking-[0.2em] text-white transition hover:bg-white/15"
        >
          <Maximize2 className="size-3.5 text-acid" /> {exploded ? "Assemble" : "Explode"}
        </button>
        <button
          onClick={reset}
          aria-label="Reset cube"
          className="glass grid size-9 place-items-center rounded-full text-white/70 transition hover:bg-white/15 hover:text-white"
        >
          <RotateCcw className="size-3.5" />
        </button>
      </div>
    </ExperimentShell>
  );
}

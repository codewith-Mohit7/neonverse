import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { animate, useInView } from "framer-motion";
import { ChevronsLeftRight, Layers } from "lucide-react";
import { clamp } from "../../../lib/store";
import ExperimentShell from "./ExperimentShell";

const BUILDINGS = [
  { l: 3, w: 11, h: 46 },
  { l: 14.5, w: 9, h: 66 },
  { l: 24, w: 13, h: 38 },
  { l: 37.5, w: 10, h: 76 },
  { l: 48, w: 12, h: 52 },
  { l: 60.5, w: 9, h: 68 },
  { l: 69.5, w: 13, h: 44 },
  { l: 82.5, w: 10, h: 60 },
  { l: 92.5, w: 8, h: 40 },
];
const NEON = ["#9d4dff", "#24d8ff", "#c6ff2b"];

function City({ neon }: { neon: boolean }) {
  return (
    <>
      {/* sun / moon */}
      <div
        className="absolute left-1/2 top-[14%] aspect-square w-[26%] -translate-x-1/2 rounded-full"
        style={
          neon
            ? {
                background: "linear-gradient(180deg,#f5e9ff,#9d4dff 55%,#24d8ff)",
                boxShadow: "0 0 80px 14px rgba(157,77,255,.6)",
              }
            : { background: "#3c3c42" }
        }
      />
      {/* ground */}
      <div
        className="absolute inset-x-0 bottom-0 h-[18%]"
        style={
          neon
            ? {
                background:
                  "linear-gradient(rgba(36,216,255,.55) 1px, transparent 1px) 0 0/100% 14px, linear-gradient(90deg, rgba(157,77,255,.55) 1px, transparent 1px) 0 0/34px 100%, #0a0118",
                borderTop: "2px solid #24d8ff",
                boxShadow: "0 -10px 40px rgba(36,216,255,.45)",
              }
            : { background: "#202024", borderTop: "2px solid #34343a" }
        }
      />
      {BUILDINGS.map((b, i) => {
        const c = NEON[i % 3];
        return (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${b.l}%`,
              width: `${b.w}%`,
              height: `${b.h * 0.62}%`,
              bottom: "18%",
              background: neon ? "linear-gradient(180deg,#14072b,#07030f)" : "#2c2c32",
              border: neon ? `1.5px solid ${c}` : "1px solid #3a3a40",
              boxShadow: neon ? `0 0 24px ${c}66, inset 0 0 20px ${c}22` : "none",
            }}
          >
            <div
              className="absolute inset-1.5"
              style={{
                backgroundImage: `linear-gradient(90deg, transparent 0 28%, ${neon ? c : "#4a4a52"} 28% 72%, transparent 72% 100%)`,
                backgroundSize: "11px 100%",
                WebkitMaskImage: "linear-gradient(180deg, transparent 0 35%, #000 35% 75%, transparent 75% 100%)",
                maskImage: "linear-gradient(180deg, transparent 0 35%, #000 35% 75%, transparent 75% 100%)",
                WebkitMaskSize: "100% 15px",
                maskSize: "100% 15px",
                animation: neon ? `window-flicker ${2 + (i % 4)}s ease-in-out ${i * 0.3}s infinite` : undefined,
                opacity: neon ? 1 : 0.45,
              }}
            />
          </div>
        );
      })}
    </>
  );
}

export default function RealitySlider({ className }: { className?: string }) {
  const box = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const [pos, setPos] = useState(100);
  const inView = useInView(box, { once: true, amount: 0.5 });
  const touched = useRef(false);

  useEffect(() => {
    if (!inView) return;
    const c = animate(100, 52, {
      duration: 2,
      ease: [0.65, 0, 0.35, 1],
      delay: 0.3,
      onUpdate: (v) => {
        if (!touched.current) setPos(v);
      },
    });
    return () => c.stop();
  }, [inView]);

  const set = (e: PointerEvent<HTMLDivElement>) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    setPos(clamp(((e.clientX - r.left) / r.width) * 100, 0, 100));
  };
  const onDown = (e: PointerEvent<HTMLDivElement>) => {
    touched.current = true;
    dragging.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    set(e);
  };
  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") setPos((p) => clamp(p - 5, 0, 100));
    if (e.key === "ArrowRight") setPos((p) => clamp(p + 5, 0, 100));
    touched.current = true;
  };

  const dissolved = Math.round(100 - pos);

  return (
    <ExperimentShell
      n="04"
      title="Reality Slider"
      hint="Drag the seam between worlds"
      icon={<Layers className="size-4" />}
      className={className}
      delay={0.12}
      right={
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-acid">{dissolved}% dissolved</span>
      }
    >
      <div
        ref={box}
        role="slider"
        tabIndex={0}
        aria-label="Reality dissolve amount"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={dissolved}
        data-cursor="DRAG"
        onKeyDown={onKey}
        onPointerDown={onDown}
        onPointerMove={(e) => dragging.current && set(e)}
        onPointerUp={() => (dragging.current = false)}
        onPointerCancel={() => (dragging.current = false)}
        className="absolute inset-x-5 bottom-0 top-3 cursor-ew-resize touch-pan-y overflow-hidden rounded-2xl border border-white/10 outline-none md:inset-x-6"
      >
        {/* boring reality (bottom layer) */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#26262b] to-[#38383e]">
          <City neon={false} />
          <div className="absolute inset-x-0 top-[40%] text-center font-display text-[clamp(1.6rem,6vw,3.2rem)] font-black leading-none tracking-tight text-[#55555d]">
            WAKE UP
          </div>
          <div className="absolute left-3 top-3 rounded bg-[#3c3c42] px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-[#8a8a92]">
            Reality · Tue 09:00
          </div>
          <div className="absolute bottom-[20%] left-3 max-w-[40%] font-mono text-[10px] uppercase leading-4 tracking-[0.15em] text-[#6d6d75]">
            Meeting that could’ve been an email.
          </div>
        </div>

        {/* neon layer, revealed from the divider rightwards */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#07010f] via-[#1c0644] to-[#4c1397]"
          style={{ clipPath: `inset(0 0 0 ${pos}%)` }}
        >
          <City neon />
          <div className="text-gradient absolute inset-x-0 top-[40%] text-center font-display text-[clamp(1.6rem,6vw,3.2rem)] font-black leading-none tracking-tight [filter:drop-shadow(0_0_18px_rgba(157,77,255,.9))]">
            WAKE UP
          </div>
          <div className="absolute right-3 top-3 rounded border border-acid/50 bg-acid/10 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.2em] text-acid shadow-[0_0_20px_rgba(198,255,43,.35)]">
            Neonverse · ∞
          </div>
          <div className="absolute bottom-[20%] right-3 max-w-[40%] text-right font-mono text-[10px] uppercase leading-4 tracking-[0.15em] text-plasma">
            Every Tuesday is a portal.
          </div>
        </div>

        {/* seam + handle */}
        <div
          className="pointer-events-none absolute inset-y-0 w-[2px] -translate-x-1/2 bg-white shadow-[0_0_20px_4px_rgba(255,255,255,.7)]"
          style={{ left: `${pos}%` }}
        >
          <div className="glass absolute left-1/2 top-1/2 grid size-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow-[0_0_30px_rgba(36,216,255,.6)]">
            <ChevronsLeftRight className="size-5" />
          </div>
        </div>
      </div>
    </ExperimentShell>
  );
}

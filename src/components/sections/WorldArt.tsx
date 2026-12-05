import { useEffect, useRef } from "react";

/* ─────────────────────────────────────────────────────────────
   WORLD 01 — HELIOS-9 : synthwave dusk (pure CSS / SVG)
   ───────────────────────────────────────────────────────────── */
const STARS = Array.from({ length: 40 }, (_, i) => ({
  x: (i * 37) % 100,
  y: (i * 53) % 52,
  s: (i % 3) + 1,
  d: (i % 7) * 0.4,
}));

export function HeliosArt() {
  return (
    <div className="absolute inset-0 overflow-hidden bg-gradient-to-b from-[#080114] via-[#2a0b5e] to-[#6d28d9]">
      {STARS.map((s, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white"
          style={{
            left: `${s.x}%`,
            top: `${s.y}%`,
            width: s.s,
            height: s.s,
            animation: `blink ${2 + (i % 4)}s ease-in-out ${s.d}s infinite`,
          }}
        />
      ))}

      {/* sun with scan-slits */}
      <div
        className="absolute left-1/2 top-[14%] aspect-square w-[62%] -translate-x-1/2 rounded-full"
        style={{
          background: "linear-gradient(180deg,#f5e9ff 0%,#c18bff 30%,#9d4dff 55%,#24d8ff 100%)",
          boxShadow: "0 0 90px 20px rgba(157,77,255,.55)",
          animation: "sun-bob 6s ease-in-out infinite",
          WebkitMaskImage:
            "linear-gradient(to bottom,#000 0%,#000 52%,transparent 52%,transparent 55%,#000 55%,#000 63%,transparent 63%,transparent 68%,#000 68%,#000 75%,transparent 75%,transparent 81%,#000 81%,#000 87%,transparent 87%,transparent 94%,#000 94%)",
          maskImage:
            "linear-gradient(to bottom,#000 0%,#000 52%,transparent 52%,transparent 55%,#000 55%,#000 63%,transparent 63%,transparent 68%,#000 68%,#000 75%,transparent 75%,transparent 81%,#000 81%,#000 87%,transparent 87%,transparent 94%,#000 94%)",
        }}
      />

      {/* mountains */}
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" className="absolute bottom-[34%] h-[20%] w-full">
        <polygon
          points="0,100 0,62 36,34 70,66 120,18 170,64 226,32 290,76 342,40 400,70 400,100"
          fill="#0d0220"
          stroke="#24d8ff"
          strokeWidth="1.5"
          vectorEffect="non-scaling-stroke"
        />
      </svg>

      {/* horizon glow + perspective grid floor */}
      <div className="absolute bottom-[34%] h-[2px] w-full bg-white shadow-[0_0_24px_6px_#24d8ff]" />
      <div
        className="absolute bottom-0 h-[34%] w-full overflow-hidden bg-[#0a0118]"
        style={{ perspective: 420, perspectiveOrigin: "50% 0%" }}
      >
        <div
          className="absolute left-[-60%] top-0 h-[160%] w-[220%]"
          style={{
            transformOrigin: "50% 0%",
            transform: "rotateX(62deg)",
            backgroundImage:
              "linear-gradient(rgba(36,216,255,.9) 2px, transparent 2px), linear-gradient(90deg, rgba(157,77,255,.95) 2px, transparent 2px)",
            backgroundSize: "56px 56px",
            animation: "grid-move 1.2s linear infinite",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-[#0a0118]/70" />
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   WORLD 02 — VERDANT-0 : living flow-field (canvas)
   ───────────────────────────────────────────────────────────── */
export function VerdantArt({ mobile }: { mobile: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    let w = 0;
    let h = 0;
    const N = mobile ? 130 : 340;
    const parts: { x: number; y: number; life: number; hue: number }[] = [];

    const reset = (p: { x: number; y: number; life: number; hue: number }) => {
      p.x = Math.random() * w;
      p.y = Math.random() * h;
      p.life = 60 + Math.random() * 180;
      p.hue = Math.random();
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = canvas.width = Math.max(2, Math.floor(r.width * dpr));
      h = canvas.height = Math.max(2, Math.floor(r.height * dpr));
      ctx.fillStyle = "#020700";
      ctx.fillRect(0, 0, w, h);
      parts.length = 0;
      for (let i = 0; i < N; i++) {
        const p = { x: 0, y: 0, life: 0, hue: 0 };
        reset(p);
        parts.push(p);
      }
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    let t = 0;
    let visible = false;
    let raf = 0;
    const tick = () => {
      raf = 0;
      if (!visible) return;
      t += 0.0045;
      ctx.fillStyle = "rgba(2,7,0,0.065)";
      ctx.fillRect(0, 0, w, h);
      ctx.lineWidth = 1.3 * dpr;
      for (const p of parts) {
        const a = (Math.sin(p.x * 0.0032 / dpr + t * 2) + Math.cos(p.y * 0.0036 / dpr - t * 1.4)) * Math.PI;
        const nx = p.x + Math.cos(a) * 1.7 * dpr;
        const ny = p.y + Math.sin(a) * 1.7 * dpr;
        ctx.strokeStyle = p.hue > 0.88 ? "rgba(255,255,255,.9)" : p.hue > 0.35 ? "rgba(198,255,43,.85)" : "rgba(120,255,90,.6)";
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        p.x = nx;
        p.y = ny;
        p.life--;
        if (p.life <= 0 || p.x < 0 || p.y < 0 || p.x > w || p.y > h) reset(p);
      }
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible && !raf) raf = requestAnimationFrame(tick);
    });
    io.observe(canvas);
    return () => {
      io.disconnect();
      ro.disconnect();
      if (raf) cancelAnimationFrame(raf);
    };
  }, [mobile]);

  return (
    <div className="absolute inset-0 bg-[#020700]">
      <canvas ref={ref} className="absolute inset-0 h-full w-full" />
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_55%,transparent_30%,#020700_95%)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-[46%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-acid/25 blur-3xl" />
      <div
        className="pointer-events-none absolute left-1/2 top-1/2 size-[30%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-acid/70"
        style={{ boxShadow: "0 0 40px 4px rgba(198,255,43,.5), inset 0 0 40px rgba(198,255,43,.35)" }}
      />
    </div>
  );
}

/* ─────────────────────────────────────────────────────────────
   WORLD 03 — CRYO-PRISM : crystalline sonar (SVG)
   ───────────────────────────────────────────────────────────── */
const O = { transformOrigin: "200px 200px" } as const;

const SHARDS: { pts: string; x: number; y: number; d: number; s: number }[] = [
  { pts: "0,-30 14,0 0,36 -14,0", x: 70, y: 90, d: 0, s: 1 },
  { pts: "0,-22 10,0 0,26 -10,0", x: 320, y: 120, d: 1.2, s: 0.9 },
  { pts: "0,-40 18,0 0,46 -18,0", x: 330, y: 300, d: 0.6, s: 1.1 },
  { pts: "0,-18 8,0 0,22 -8,0", x: 90, y: 310, d: 1.8, s: 0.8 },
  { pts: "0,-26 12,0 0,30 -12,0", x: 200, y: 58, d: 2.4, s: 1 },
];

export function CrystalArt() {
  return (
    <div className="absolute inset-0 bg-[#00131f]">
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full" fill="none">
        <defs>
          <radialGradient id="cp-bg" cx="50%" cy="50%" r="60%">
            <stop offset="0" stopColor="#0a4a6e" />
            <stop offset="0.6" stopColor="#031a2b" />
            <stop offset="1" stopColor="#00080f" />
          </radialGradient>
          <linearGradient id="cp-shard" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#bff4ff" stopOpacity=".95" />
            <stop offset="1" stopColor="#24d8ff" stopOpacity=".25" />
          </linearGradient>
        </defs>
        <rect width="400" height="400" fill="url(#cp-bg)" />

        {/* radial rays */}
        {Array.from({ length: 16 }).map((_, i) => (
          <line
            key={i}
            x1="200"
            y1="200"
            x2={200 + Math.cos((i / 16) * Math.PI * 2) * 300}
            y2={200 + Math.sin((i / 16) * Math.PI * 2) * 300}
            stroke="#24d8ff"
            strokeOpacity=".07"
          />
        ))}

        {/* sonar pulses */}
        {[0, 1, 2].map((i) => (
          <circle
            key={i}
            cx="200"
            cy="200"
            r="170"
            stroke="#24d8ff"
            strokeWidth="1.5"
            style={{ ...O, animation: `pulse-out 4.5s ease-out ${i * 1.5}s infinite` }}
          />
        ))}

        {/* rotating polygons */}
        <g className="spin-slow" style={{ ...O, animationDuration: "40s" }}>
          <polygon points="200,45 334,122 334,278 200,355 66,278 66,122" stroke="#24d8ff" strokeOpacity=".8" strokeWidth="1.5" />
          <polygon points="200,75 308,137 308,263 200,325 92,263 92,137" stroke="#24d8ff" strokeOpacity=".3" strokeDasharray="3 8" />
        </g>
        <g className="spin-rev" style={{ ...O, animationDuration: "28s" }}>
          <polygon points="200,100 286,250 114,250" stroke="#fff" strokeOpacity=".6" strokeWidth="1.5" />
        </g>
        <g className="spin-slow" style={{ ...O, animationDuration: "18s" }}>
          <polygon points="200,140 260,200 200,260 140,200" stroke="#24d8ff" strokeWidth="2" fill="#24d8ff" fillOpacity=".12" />
        </g>
        <circle cx="200" cy="200" r="7" fill="#fff">
          <animate attributeName="r" values="5;10;5" dur="3s" repeatCount="indefinite" />
        </circle>
        <circle cx="200" cy="200" r="22" fill="#24d8ff" opacity=".2" />

        {/* floating shards */}
        {SHARDS.map((s, i) => (
          <g key={i} transform={`translate(${s.x} ${s.y}) scale(${s.s})`}>
            <g style={{ animation: `float-y ${5 + i}s ease-in-out ${s.d}s infinite` }}>
              <polygon points={s.pts} fill="url(#cp-shard)" stroke="#fff" strokeOpacity=".6" strokeWidth="1" />
              <line x1="0" y1={s.pts.split(" ")[0].split(",")[1]} x2="0" y2={s.pts.split(" ")[2].split(",")[1]} stroke="#fff" strokeOpacity=".35" />
            </g>
          </g>
        ))}
      </svg>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,transparent_40%,rgba(0,8,15,.8)_100%)]" />
    </div>
  );
}

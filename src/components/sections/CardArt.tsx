import { useId } from "react";
import type { ArtVariant } from "../../lib/content";

interface Props {
  variant: ArtVariant;
  color: string;
}

const O120_80 = { transformOrigin: "120px 80px" } as const;

function sine(amp: number, cycles: number, phase: number, width = 480) {
  let d = "";
  for (let x = 0; x <= width; x += 4) {
    const y = 80 + amp * Math.sin((x / 240) * cycles * Math.PI * 2 + phase);
    d += `${x === 0 ? "M" : "L"}${x},${y.toFixed(2)} `;
  }
  return d;
}

const BUILDINGS: [number, number, number][] = [
  [8, 18, 70],
  [28, 14, 100],
  [44, 20, 60],
  [66, 16, 120],
  [84, 22, 84],
  [108, 14, 104],
  [124, 20, 66],
  [146, 16, 92],
  [164, 22, 116],
  [188, 14, 76],
  [204, 20, 96],
  [226, 10, 56],
];

/** Small, self-contained animated illustrations for the Explore cards. */
export default function CardArt({ variant, color }: Props) {
  const uid = useId().replace(/:/g, "");
  const svgProps = {
    viewBox: "0 0 240 160",
    className: "h-full w-full",
    fill: "none",
    preserveAspectRatio: "xMidYMid slice" as const,
  };

  switch (variant) {
    case "rings":
      return (
        <svg {...svgProps}>
          <circle cx="120" cy="80" r="14" fill={color} opacity=".25" />
          <circle cx="120" cy="80" r="6" fill={color}>
            <animate attributeName="r" values="5;9;5" dur="2.4s" repeatCount="indefinite" />
          </circle>
          <g className="spin-slow" style={{ ...O120_80, animationDuration: "14s" }}>
            <circle cx="120" cy="80" r="30" stroke={color} strokeOpacity=".7" strokeDasharray="3 7" />
            <circle cx="150" cy="80" r="3" fill={color} />
          </g>
          <g className="spin-rev" style={{ ...O120_80, animationDuration: "20s" }}>
            <circle cx="120" cy="80" r="48" stroke={color} strokeOpacity=".5" />
            <circle cx="120" cy="32" r="3.5" fill="#fff" />
            <circle cx="162" cy="104" r="2.5" fill={color} />
          </g>
          <g className="spin-slow" style={{ ...O120_80, animationDuration: "32s" }}>
            <circle cx="120" cy="80" r="68" stroke={color} strokeOpacity=".35" strokeDasharray="1 9" strokeWidth="2" strokeLinecap="round" />
            <circle cx="52" cy="80" r="3" fill={color} />
          </g>
        </svg>
      );

    case "cube": {
      const faces = [
        "rotateY(0deg)",
        "rotateY(90deg)",
        "rotateY(180deg)",
        "rotateY(270deg)",
        "rotateX(90deg)",
        "rotateX(-90deg)",
      ];
      return (
        <div className="grid h-full place-items-center" style={{ perspective: 520 }}>
          <div
            className="relative size-[76px]"
            style={{ transformStyle: "preserve-3d", animation: "cube-spin 10s linear infinite" }}
          >
            {faces.map((f) => (
              <div
                key={f}
                className="absolute inset-0 border"
                style={{
                  transform: `${f} translateZ(38px)`,
                  borderColor: color,
                  background: `${color}14`,
                  boxShadow: `inset 0 0 24px ${color}40`,
                }}
              />
            ))}
            <div
              className="absolute left-1/2 top-1/2 size-8 -translate-x-1/2 -translate-y-1/2 rounded-sm"
              style={{ background: color, boxShadow: `0 0 40px 10px ${color}`, transform: "translateZ(0)" }}
            />
          </div>
        </div>
      );
    }

    case "skyline":
      return (
        <svg {...svgProps}>
          <circle cx="196" cy="34" r="14" fill={color} opacity=".85" />
          <circle cx="196" cy="34" r="26" fill={color} opacity=".12" />
          {BUILDINGS.map(([x, w, h], i) => (
            <g key={i}>
              <rect
                x={x}
                y={150 - h}
                width={w}
                height={h}
                fill="#07040f"
                stroke={color}
                strokeOpacity=".75"
                strokeWidth="1"
                style={{
                  transformOrigin: `${x + w / 2}px 150px`,
                  animation: `bar-pulse ${2.4 + (i % 4) * 0.5}s ease-in-out ${i * 0.17}s infinite`,
                }}
              />
              {Array.from({ length: Math.floor(h / 14) }).map((_, j) =>
                Math.sin(i * 7.3 + j * 3.1) > -0.2 ? (
                  <rect
                    key={j}
                    x={x + 4 + ((j * 5) % Math.max(1, w - 8))}
                    y={150 - h + 6 + j * 12}
                    width="3"
                    height="3"
                    fill={color}
                    style={{ animation: `window-flicker ${2 + ((i + j) % 5)}s ease-in-out ${(i * j) % 3}s infinite` }}
                  />
                ) : null,
              )}
            </g>
          ))}
          <line x1="0" y1="150.5" x2="240" y2="150.5" stroke={color} strokeOpacity=".6" />
        </svg>
      );

    case "eye":
      return (
        <svg {...svgProps}>
          <defs>
            <clipPath id={`eye-${uid}`}>
              <path d="M18 80 Q120 8 222 80 Q120 152 18 80Z" />
            </clipPath>
          </defs>
          <path d="M18 80 Q120 8 222 80 Q120 152 18 80Z" stroke={color} strokeWidth="1.6" />
          <g clipPath={`url(#eye-${uid})`}>
            <g className="spin-slow" style={{ ...O120_80, animationDuration: "18s" }}>
              <circle cx="120" cy="80" r="34" stroke={color} strokeOpacity=".7" strokeDasharray="4 6" />
              <circle cx="120" cy="80" r="26" stroke={color} strokeOpacity=".3" />
            </g>
            <circle cx="120" cy="80" r="17" fill={color} opacity=".22" />
            <circle cx="120" cy="80" r="9" fill={color}>
              <animate attributeName="r" values="7;11;7" dur="3s" repeatCount="indefinite" />
            </circle>
            <rect x="0" y="0" width="240" height="2" fill={color} opacity=".85">
              <animate attributeName="y" values="20;140;20" dur="4s" repeatCount="indefinite" />
            </rect>
            <rect x="0" y="0" width="240" height="14" fill={color} opacity=".12">
              <animate attributeName="y" values="14;134;14" dur="4s" repeatCount="indefinite" />
            </rect>
          </g>
        </svg>
      );

    case "orbit":
      return (
        <svg {...svgProps}>
          <defs>
            <radialGradient id={`pl-${uid}`}>
              <stop offset="0" stopColor="#fff" />
              <stop offset="1" stopColor={color} />
            </radialGradient>
          </defs>
          {[-24, 36, 92].map((rot, i) => (
            <g key={rot} transform={`rotate(${rot} 120 80)`}>
              <ellipse cx="120" cy="80" rx={92 - i * 10} ry={30 + i * 6} stroke={color} strokeOpacity={0.55 - i * 0.1} strokeDasharray={i === 1 ? "2 6" : undefined} />
              <circle r={4 - i * 0.6} fill={i === 0 ? "#fff" : color}>
                <animateMotion
                  dur={`${5 + i * 2.2}s`}
                  repeatCount="indefinite"
                  path={`M ${120 - (92 - i * 10)} 80 a ${92 - i * 10} ${30 + i * 6} 0 1 0 ${(92 - i * 10) * 2} 0 a ${92 - i * 10} ${30 + i * 6} 0 1 0 ${-(92 - i * 10) * 2} 0`}
                />
              </circle>
            </g>
          ))}
          <circle cx="120" cy="80" r="11" fill={`url(#pl-${uid})`} />
          <circle cx="120" cy="80" r="20" fill={color} opacity=".14" />
        </svg>
      );

    case "wave":
      return (
        <svg {...svgProps}>
          <line x1="0" y1="80" x2="240" y2="80" stroke={color} strokeOpacity=".2" strokeDasharray="2 4" />
          {[
            { amp: 34, cycles: 2, phase: 0, dur: 5, op: 1, w: 2 },
            { amp: 22, cycles: 4, phase: 1.2, dur: 8, op: 0.6, w: 1.5 },
            { amp: 12, cycles: 6, phase: 2.4, dur: 11, op: 0.4, w: 1 },
          ].map((wv, i) => (
            <g key={i} style={{ animation: `wave-shift ${wv.dur}s linear infinite` }}>
              <path
                d={sine(wv.amp, wv.cycles, wv.phase)}
                stroke={i === 0 ? color : "#fff"}
                strokeOpacity={wv.op}
                strokeWidth={wv.w}
                strokeLinecap="round"
              />
            </g>
          ))}
        </svg>
      );
  }
}

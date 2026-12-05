import { useCallback, useEffect, useRef, useState } from "react";
import { AudioWaveform, Pause, Play, Shuffle, Trash2 } from "lucide-react";
import { tone } from "../../../lib/audio";
import ExperimentShell from "./ExperimentShell";

const COLS = 8;
const ROWS = [
  { freq: 932.33, color: "#c6ff2b", type: "triangle" as OscillatorType },
  { freq: 783.99, color: "#24d8ff", type: "triangle" as OscillatorType },
  { freq: 622.25, color: "#c7a0ff", type: "triangle" as OscillatorType },
  { freq: 523.25, color: "#9d4dff", type: "triangle" as OscillatorType },
  { freq: 196.0, color: "#ffffff", type: "sawtooth" as OscillatorType },
];

const initial = (): boolean[][] => {
  const g = ROWS.map(() => Array<boolean>(COLS).fill(false));
  [
    [0, 3],
    [0, 6],
    [1, 2],
    [1, 5],
    [2, 0],
    [2, 4],
    [3, 1],
    [3, 7],
    [4, 0],
    [4, 4],
  ].forEach(([r, c]) => (g[r][c] = true));
  return g;
};

export default function PulsePad({ className }: { className?: string }) {
  const [grid, setGrid] = useState<boolean[][]>(initial);
  const [playing, setPlaying] = useState(false);
  const [step, setStep] = useState(-1);
  const [bpm, setBpm] = useState(112);
  const gridRef = useRef(grid);
  gridRef.current = grid;

  const play = useCallback((r: number, vol = 0.1) => {
    const row = ROWS[r];
    tone(row.freq, { dur: r === 4 ? 0.45 : 0.28, type: row.type, vol: r === 4 ? vol * 0.9 : vol });
  }, []);

  useEffect(() => {
    if (!playing) return;
    let s = -1;
    const id = window.setInterval(
      () => {
        s = (s + 1) % COLS;
        setStep(s);
        gridRef.current.forEach((row, r) => row[s] && play(r));
      },
      60000 / bpm / 2,
    );
    return () => {
      clearInterval(id);
      setStep(-1);
    };
  }, [playing, bpm, play]);

  const toggle = (r: number, c: number) => {
    setGrid((g) => g.map((row, ri) => (ri === r ? row.map((v, ci) => (ci === c ? !v : v)) : row)));
    if (!grid[r][c]) play(r, 0.12);
  };
  const randomize = () =>
    setGrid(ROWS.map((_, r) => Array.from({ length: COLS }, () => Math.random() < (r === 4 ? 0.25 : 0.3))));
  const clear = () => setGrid(ROWS.map(() => Array<boolean>(COLS).fill(false)));

  return (
    <ExperimentShell
      n="02"
      title="Pulse Pad"
      hint="Tap cells · press play · make noise"
      icon={<AudioWaveform className="size-4" />}
      className={className}
      delay={0.1}
      right={
        <button
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? "Pause sequence" : "Play sequence"}
          data-cursor={playing ? "PAUSE" : "PLAY"}
          className="grid size-10 place-items-center rounded-full bg-acid text-black shadow-[0_0_24px_-2px_#c6ff2b] transition hover:scale-110"
        >
          {playing ? <Pause className="size-4 fill-current" /> : <Play className="ml-0.5 size-4 fill-current" />}
        </button>
      }
    >
      <div className="flex h-full flex-col justify-center gap-4 px-5 md:px-6">
        <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}>
          {ROWS.map((row, r) =>
            grid[r].map((on, c) => {
              const current = step === c;
              return (
                <button
                  key={`${r}-${c}`}
                  onClick={() => toggle(r, c)}
                  aria-pressed={on}
                  aria-label={`Row ${r + 1} step ${c + 1}`}
                  className="aspect-square rounded-lg border transition-all duration-150"
                  style={{
                    background: on ? row.color : current ? "rgba(255,255,255,.12)" : "rgba(255,255,255,.04)",
                    borderColor: on ? row.color : "rgba(255,255,255,.1)",
                    boxShadow: on ? `0 0 ${current ? 26 : 12}px ${row.color}${current ? "" : "88"}` : "none",
                    transform: on && current ? "scale(1.18)" : "scale(1)",
                  }}
                />
              );
            }),
          )}
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-white/45">BPM {bpm}</span>
          <input
            type="range"
            min={70}
            max={180}
            value={bpm}
            onChange={(e) => setBpm(Number(e.target.value))}
            aria-label="Tempo"
            className="neon-range min-w-0 flex-1"
          />
          <button
            onClick={randomize}
            aria-label="Randomize pattern"
            className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:bg-white/15 hover:text-white"
          >
            <Shuffle className="size-4" />
          </button>
          <button
            onClick={clear}
            aria-label="Clear pattern"
            className="grid size-9 place-items-center rounded-full border border-white/15 bg-white/5 text-white/70 transition hover:bg-white/15 hover:text-white"
          >
            <Trash2 className="size-4" />
          </button>
        </div>
      </div>
    </ExperimentShell>
  );
}

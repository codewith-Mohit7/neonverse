/**
 * Procedural WebAudio: a generative ambient drone + short synthesized blips.
 * No audio files — everything is synthesized, so the build stays a single file.
 */
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let ambient: GainNode | null = null;
let started = false;
let enabled = false;

function ensure(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    ctx = new Ctor();
    const comp = ctx.createDynamicsCompressor();
    master = ctx.createGain();
    master.gain.value = 0.9;
    master.connect(comp);
    comp.connect(ctx.destination);
    ambient = ctx.createGain();
    ambient.gain.value = 0;
    ambient.connect(master);
  }
  if (ctx.state === "suspended") void ctx.resume();
  return ctx;
}

function startAmbient(c: AudioContext) {
  if (started || !ambient) return;
  started = true;
  const lp = c.createBiquadFilter();
  lp.type = "lowpass";
  lp.frequency.value = 520;
  lp.Q.value = 5;
  lp.connect(ambient);

  const lfo = c.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = c.createGain();
  lfoGain.gain.value = 320;
  lfo.connect(lfoGain);
  lfoGain.connect(lp.frequency);
  lfo.start();

  [55, 82.41, 110, 164.81, 220.5].forEach((f, i) => {
    const o = c.createOscillator();
    o.type = i % 2 ? "sawtooth" : "triangle";
    o.frequency.value = f;
    o.detune.value = (i - 2) * 7;
    const g = c.createGain();
    g.gain.value = 0.05 / (1 + i * 0.3);
    o.connect(g);
    g.connect(lp);
    o.start();
  });
}

export function setSound(on: boolean) {
  enabled = on;
  const c = ensure();
  if (!c || !ambient) return;
  if (on) startAmbient(c);
  ambient.gain.cancelScheduledValues(c.currentTime);
  ambient.gain.setTargetAtTime(on ? 0.6 : 0, c.currentTime, 0.6);
}

export const isSoundOn = () => enabled;

interface ToneOpts {
  dur?: number;
  type?: OscillatorType;
  vol?: number;
  slide?: number;
}

/** Plays a note regardless of the ambient toggle (used by interactive instruments). */
export function tone(freq: number, { dur = 0.25, type = "sine", vol = 0.12, slide = 0 }: ToneOpts = {}) {
  const c = ensure();
  if (!c || !master) return;
  const t = c.currentTime;
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq + slide), t + dur);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g);
  g.connect(master);
  o.start(t);
  o.stop(t + dur + 0.05);
}

/** UI feedback: only audible when the user has switched sound on. */
export function uiSound(kind: "hover" | "click" | "open" | "whoosh") {
  if (!enabled) return;
  switch (kind) {
    case "hover":
      tone(1320, { dur: 0.05, vol: 0.025, type: "sine" });
      break;
    case "click":
      tone(520, { dur: 0.12, vol: 0.06, type: "triangle", slide: 400 });
      break;
    case "open":
      tone(220, { dur: 0.5, vol: 0.07, type: "sawtooth", slide: 660 });
      break;
    case "whoosh":
      tone(90, { dur: 0.9, vol: 0.09, type: "sawtooth", slide: 900 });
      break;
  }
}

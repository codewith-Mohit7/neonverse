export type Accent = "volt" | "plasma" | "acid";

export const ACCENT_HEX: Record<Accent, string> = {
  volt: "#9d4dff",
  plasma: "#24d8ff",
  acid: "#c6ff2b",
};

export const SECTIONS = [
  { id: "hero", label: "Origin", code: "00" },
  { id: "explore", label: "Explore", code: "01" },
  { id: "dimensions", label: "Dimensions", code: "02" },
  { id: "experiments", label: "Experiments", code: "03" },
  { id: "about", label: "About", code: "04" },
  { id: "footer", label: "Connect", code: "05" },
] as const;

export interface Stat {
  label: string;
  value: string;
  pct: number;
}

export type ArtVariant = "rings" | "cube" | "skyline" | "eye" | "orbit" | "wave";

export interface ExploreCard {
  id: string;
  n: string;
  title: string;
  tag: string;
  blurb: string;
  body: string;
  art: ArtVariant;
  accent: Accent;
  stats: Stat[];
}

export const EXPLORE_CARDS: ExploreCard[] = [
  {
    id: "neural",
    n: "01",
    title: "NEURAL DRIFT",
    tag: "CONSCIOUSNESS",
    blurb: "Steer by thought. The interface dissolves and you glide through dreamscapes on pure intent.",
    body: "Neural Drift removes the last layer between you and the machine. No controllers, no menus — just a living mesh that learns the shape of your intention and bends the world around it.",
    art: "rings",
    accent: "volt",
    stats: [
      { label: "LATENCY", value: "0.2 ms", pct: 96 },
      { label: "IMMERSION", value: "100 %", pct: 100 },
      { label: "SYNC RATE", value: "87 %", pct: 87 },
    ],
  },
  {
    id: "forge",
    n: "02",
    title: "QUANTUM FORGE",
    tag: "CREATION",
    blurb: "Sculpt matter out of probability. Every object exists in seven states until someone looks.",
    body: "Pull possibility out of the void and hammer it into form. Objects forged here remember every version of themselves — and can be asked to become any of them again.",
    art: "cube",
    accent: "plasma",
    stats: [
      { label: "STATES / OBJECT", value: "7", pct: 70 },
      { label: "STABILITY", value: "64 %", pct: 64 },
      { label: "CREATIVITY", value: "∞", pct: 100 },
    ],
  },
  {
    id: "cities",
    n: "03",
    title: "SYNTH CITIES",
    tag: "ARCHITECTURE",
    blurb: "Metropolises that breathe with your pulse. Towers rise when you're thriving, fold into fog when you're not.",
    body: "Each city is grown from a single heartbeat. Walk its avenues and the skyline answers — brighter when you laugh, quieter when you need a place to disappear.",
    art: "skyline",
    accent: "acid",
    stats: [
      { label: "POPULATION", value: "9.1 M", pct: 82 },
      { label: "ENERGY", value: "1.4 TW", pct: 74 },
      { label: "MOOD", value: "ELECTRIC", pct: 91 },
    ],
  },
  {
    id: "ghost",
    n: "04",
    title: "GHOST PROTOCOL",
    tag: "MEMORY",
    blurb: "Walk through other people's memories as a silent observer. Leave nothing but echoes.",
    body: "Step into the recorded warmth of a stranger's summer, a lost afternoon, a first goodbye. You may look. You may feel. You may never touch.",
    art: "eye",
    accent: "volt",
    stats: [
      { label: "MEMORIES", value: "48 B", pct: 88 },
      { label: "FIDELITY", value: "99.1 %", pct: 99 },
      { label: "TRACES LEFT", value: "0", pct: 4 },
    ],
  },
  {
    id: "arena",
    n: "05",
    title: "ZERO-G ARENA",
    tag: "COMPETITION",
    blurb: "Gravity is a setting. Duel across shifting planes where up is whatever you decide.",
    body: "Eight players, one rotating cathedral of glass. The floor is a suggestion. Win by owning the direction everyone else is falling in.",
    art: "orbit",
    accent: "plasma",
    stats: [
      { label: "GRAVITY", value: "OPTIONAL", pct: 30 },
      { label: "PLAYERS", value: "8", pct: 60 },
      { label: "ADRENALINE", value: "MAX", pct: 100 },
    ],
  },
  {
    id: "echo",
    n: "06",
    title: "ECHO CHAMBER",
    tag: "SOUND",
    blurb: "Sound becomes architecture. Hum a note and watch a cathedral rise from the frequency.",
    body: "The Echo Chamber listens. Whisper and it grows corridors; sing and it raises towers; scream and the whole thing blooms into light.",
    art: "wave",
    accent: "acid",
    stats: [
      { label: "FREQUENCY", value: "432 Hz", pct: 72 },
      { label: "RESONANCE", value: "HIGH", pct: 90 },
      { label: "ECHO", value: "1000 yr", pct: 100 },
    ],
  },
];

export interface World {
  id: string;
  n: string;
  name: string;
  sub: string;
  accent: Accent;
  coords: string;
  blurb: string;
  body: string;
  stats: Stat[];
}

export const WORLDS: World[] = [
  {
    id: "helios",
    n: "01",
    name: "HELIOS-9",
    sub: "THE ETERNAL DUSK",
    accent: "volt",
    coords: "34.05°N · 118.24°W",
    blurb: "A coastline where the sun forgot how to set. Mirror towers drink the light and hum it back as music.",
    body: "Helios-9 is the oldest of the dimensions — a synthetic shoreline stuck at the exact second before night. Rent a tower. Race the tide. Dance until the sun finally gives up.",
    stats: [
      { label: "GRAVITY", value: "0.7 G", pct: 70 },
      { label: "TIME FLOW", value: "1 : 12", pct: 45 },
      { label: "RESIDENTS", value: "4.2 M", pct: 62 },
    ],
  },
  {
    id: "verdant",
    n: "02",
    name: "VERDANT-0",
    sub: "THE LIVING CODE",
    accent: "acid",
    coords: "00.00°N · 00.00°E",
    blurb: "A bioluminescent jungle grown from source code. Every leaf compiles. Every root is a function.",
    body: "Nothing in Verdant-0 is built — it is grown. Plant a line of code at dawn and by noon you're sheltering under it. Be careful what you commit.",
    stats: [
      { label: "GRAVITY", value: "1.1 G", pct: 85 },
      { label: "BIO-LUMINANCE", value: "98 %", pct: 98 },
      { label: "RESIDENTS", value: "1.9 M", pct: 38 },
    ],
  },
  {
    id: "cryo",
    n: "03",
    name: "CRYO-PRISM",
    sub: "THE SILENT SIGNAL",
    accent: "plasma",
    coords: "89.99°S · 12.50°E",
    blurb: "A frozen ocean of crystalline data. Every sound you make echoes for a thousand years.",
    body: "Beneath the ice of Cryo-Prism, a single signal has been repeating since before the Neonverse existed. Nobody has decoded it. Nobody has stopped listening.",
    stats: [
      { label: "GRAVITY", value: "0.3 G", pct: 30 },
      { label: "ECHO DECAY", value: "1000 yr", pct: 100 },
      { label: "RESIDENTS", value: "0.4 M", pct: 14 },
    ],
  },
];

export const TIMELINE = [
  {
    year: 2029,
    title: "THE SPARK",
    text: "A rogue render appears on one forgotten server — a sunset that never existed, and never ended.",
    accent: "volt" as Accent,
  },
  {
    year: 2032,
    title: "THE BREAK",
    text: "One million minds cross over in eleven minutes. The old world buffers. Nobody notices.",
    accent: "plasma" as Accent,
  },
  {
    year: 2035,
    title: "THE NEONVERSE",
    text: "Reality loses its monopoly. Doors open in every direction. You are standing in one right now.",
    accent: "acid" as Accent,
  },
];

export const STATS = [
  { value: 12.4, decimals: 1, suffix: "M", label: "EXPLORERS CROSSED" },
  { value: 340, decimals: 0, suffix: "+", label: "LIVE DIMENSIONS" },
  { value: 99.9, decimals: 1, suffix: "%", label: "REALITY DISSOLVED" },
  { value: 0, decimals: 0, suffix: "", label: "RULES ENFORCED" },
];

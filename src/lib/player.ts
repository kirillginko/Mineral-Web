// Tiny shared store: the "now playing" track drives the header ticker and
// every device screen, and the palette drives the background shader.

export type Track = {
  title: string;
  artist: string;
  album: string;
  duration: number; // seconds
  colors: [string, string, string];
};

export const tracks: Track[] = [
  { title: "Quartz Light", artist: "Hana Ito", album: "Facets", duration: 214, colors: ["#7fb6ff", "#e7a8f0", "#f4fbff"] },
  { title: "Slow Mineral", artist: "Okada", album: "Strata", duration: 248, colors: ["#3a8ee0", "#9fd3ff", "#1b3a6b"] },
  { title: "Fluorite", artist: "Mira Vale", album: "Lattice", duration: 193, colors: ["#b69cff", "#62e0d0", "#f1e9ff"] },
  { title: "Basalt Drift", artist: "North Coast", album: "Columns", duration: 276, colors: ["#28334a", "#7fa7c9", "#e3a6e6"] },
  { title: "Opal Hours", artist: "Lune", album: "Iridescent", duration: 231, colors: ["#ffc9e6", "#9ee7ff", "#fff3d6"] },
  { title: "Kitten", artist: "Memphis", album: "Soft Rock", duration: 202, colors: ["#ff9fb8", "#6aa8ff", "#ffe9a8"] },
];

export const palettes = [
  // top, mid, deep, accent
  { name: "Ice", colors: ["#f2fcff", "#a9d4f5", "#3d8fe0", "#e2a3e8"] },
  { name: "Quartz", colors: ["#fff6fb", "#f3c1dc", "#b78cf0", "#7ec8ff"] },
  { name: "Slate", colors: ["#eef1f5", "#8fa3bf", "#22324f", "#76d3c9"] },
] as const;

const TRACK_MS = 18000;
type Listener = () => void;

const state = {
  index: 0,
  startedAt: 0,
  offset: 0,
  palette: 0,
  station: -1, // advances with every track change (the first start makes it 0); the UI wraps it over the station list
};
const listeners = new Set<Listener>();
let timer: ReturnType<typeof setInterval> | null = null;

const now = () => (typeof performance !== "undefined" ? performance.now() : 0);
const emit = () => listeners.forEach((l) => l());

function start(i: number) {
  state.index = (i + tracks.length) % tracks.length;
  state.station += 1;
  state.startedAt = now();
  state.offset = Math.round(tracks[state.index].duration * (0.18 + Math.random() * 0.25));
  emit();
}

export const player = {
  subscribe(l: Listener) {
    listeners.add(l);
    if (!timer && typeof window !== "undefined") {
      start(state.index);
      timer = setInterval(() => {
        if (now() - state.startedAt > TRACK_MS) start(state.index + 1);
      }, 500);
    }
    return () => {
      listeners.delete(l);
    };
  },
  getIndex: () => state.index,
  getServerIndex: () => 0,
  getStation: () => state.station,
  getServerStation: () => 0,
  track: () => tracks[state.index],
  peek: (n: number) => tracks[(state.index + n) % tracks.length],
  /** elapsed seconds into the current track */
  elapsed: () => state.offset + (now() - state.startedAt) / 1000,
  next: () => start(state.index + 1),
  prev: () => start(state.index - 1),

  getPalette: () => state.palette,
  getServerPalette: () => 0,
  setPalette: (p: number) => {
    state.palette = p;
    emit();
  },
};

export const fmt = (s: number) => {
  const m = Math.floor(s / 60);
  const r = Math.floor(s % 60);
  return `${m}:${r.toString().padStart(2, "0")}`;
};

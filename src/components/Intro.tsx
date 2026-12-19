"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { stations } from "@/content";

// Opening sequence in the spirit of the 9-5 / MAPP site. Text is tiled across
// the screen and moves through:
//
//   Mineral -> Music -> "Mineral is listening" -> the stations -> "Curated
//   musical experience" -> out
//
// Everything stays upright and readable. Sentences sit in a black label box
// like the navbar pills, which swipes in and out (or resizes between two
// boxed phases). The station section switches pattern entirely: the tiles
// clear and each row becomes a conveyor of yellow station labels, rows
// running in alternating directions at different speeds (see <Conveyor>).
// Elsewhere each change is one deliberate gesture per tile, cascading row by row:
//   - the tile glides sideways to a new spot (left / centre / right)
//   - the old text slides out while the new text slides in; alternate rows
//     roll in opposite directions (up / down)
//   - the new text's letters shuffle through random glyphs and settle in order
// Between changes the rows keep swaying sideways and drifting gently.
// Click to skip.

const ROWS = 7;
const COLS = 4;

type Phase = {
  text: (tile: number, row: number) => string;
  box?: boolean; // shown in a black label box
  enter: "roll" | "swipe"; // vertical roll, or horizontal swipe
  shift?: boolean; // tiles move to staggered heights during this phase
  conveyor?: boolean; // tiles clear; the station conveyor takes over
};

const PHASES: Phase[] = [
  { text: () => "Mineral", enter: "roll" },
  { text: () => "Music", enter: "roll" },
  { text: () => "Mineral is listening", box: true, enter: "roll" },
  { text: () => "", enter: "swipe", conveyor: true }, // the stations
  { text: () => "Curated musical experience", box: true, enter: "roll" },
  { text: () => "", enter: "swipe" }, // swipe out
];
const CONVEYOR = PHASES.findIndex((ph) => ph.conveyor);
// ms each phase stays before the next (one fewer than PHASES: the last is the roll-out)
const HOLDS = [1500, 1400, 2100, 3000, 3000];
const OUT_HOLD = 900; // time for the roll-out before fading
const FADE_MS = 500;

const ROW_DELAY = 70; // cascade, top to bottom
const COL_DELAY = 22;
const MOVE_MS = 750; // sideways glide + vertical roll
const SHUFFLE_FROM = 220; // ms after a tile starts moving that its letters begin settling
const LETTER_MS = 42; // stagger between letters settling (each keeps shuffling until then)
const GLYPH_MS = 55; // how often a shuffling letter changes glyph
const SWAY_PX = 30; // continuous sideways sway (alternate rows opposite)
const DRIFT_PX = 6; // continuous gentle vertical drift
const PAD_X = 5; // horizontal padding inside each label (px)
const WIPE_MS = 650; // black label swiping in / out
const SHIFT_PX = 22; // vertical offset of tiles in the "shift" phases

const FONT_PX = 15;
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789$#%&*+/";
const LINE = "1.15em";

/** Deterministic pseudo-random glyph, so rendering stays pure. */
function glyph(a: number, b: number, c: number) {
  const h = Math.sin(a * 127.1 + b * 311.7 + c * 74.7) * 43758.5453;
  return GLYPHS[Math.floor((h - Math.floor(h)) * GLYPHS.length)];
}

const easeInOut = (x: number) => {
  const t = Math.min(Math.max(x, 0), 1);
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
};

// Measured text widths let each label be positioned by its real width, so the
// sideways glide stays smooth even when the word length changes.
// The font is read once and widths are cached: calling getComputedStyle per
// tile per frame forced constant style recalculation and dropped frames.
let measureCtx: CanvasRenderingContext2D | null = null;
const widthCache = new Map<string, number>();
function resetTextWidths() {
  widthCache.clear();
  measureCtx = null;
}
function textWidth(s: string) {
  const hit = widthCache.get(s);
  if (hit !== undefined) return hit;
  if (typeof document === "undefined") return s.length * 8.4;
  if (!measureCtx) {
    measureCtx = document.createElement("canvas").getContext("2d");
    if (!measureCtx) return s.length * 8.4;
    const family = getComputedStyle(document.documentElement).getPropertyValue("--font-inter-tight") || "sans-serif";
    measureCtx.font = `600 ${FONT_PX}px ${family}`;
  }
  const w = measureCtx.measureText(s).width - s.length * FONT_PX * 0.01; // tracking -0.01em
  widthCache.set(s, w);
  return w;
}

function Tile({
  tile,
  row,
  col,
  phase,
  elapsed,
  total,
}: {
  tile: number;
  row: number;
  col: number;
  phase: number;
  elapsed: number; // ms since the current phase began
  total: number; // ms since the intro began
}) {
  // Each tile switches to the new phase exactly when its own move begins
  // (its place in the cascade); until then it keeps showing the settled
  // previous phase. Nothing changes early, so nothing snaps.
  let p = phase;
  const afterConveyor = phase > 0 && PHASES[phase - 1].conveyor ? AFTER_CONVEYOR_MS : 0;
  let t = elapsed - (row * ROW_DELAY + col * COL_DELAY) - afterConveyor;
  if (t < 0 && phase > 0) {
    p = phase - 1;
    t = Infinity;
  }
  const cur = PHASES[p];
  const before = p === 0 ? null : PHASES[p - 1];
  const next = cur.text(tile, row);
  const prev = before ? before.text(tile, row) : "";

  // letters settle in order out of shuffling glyphs
  const frame = Math.floor(elapsed / GLYPH_MS);
  const landing = Array.from(next, (ch, i) =>
    ch === " " || t > SHUFFLE_FROM + i * LETTER_MS ? ch : glyph(tile, i, frame),
  ).join("");
  const move = easeInOut(t / MOVE_MS);

  // Sideways: a new spot (left / centre / right) each phase. The label's left
  // edge is (cellWidth - labelWidth) * f; both f and the width are eased per
  // frame from the old spot to the new one, on the same clock as everything else.
  const boxW = (txt: string) => textWidth(txt) + PAD_X * 2;
  const fNext = ((row * 2 + col + p) % 3) / 2;
  const fPrev = before ? ((row * 2 + col + p - 1) % 3) / 2 : fNext;
  const F = fPrev + (fNext - fPrev) * move; // share of the cell width
  const G = boxW(prev) * fPrev + (boxW(next) * fNext - boxW(prev) * fPrev) * move; // px

  // vertical: staggered heights during the "shift" phases, eased between phases
  const offsetFor = (ph: Phase | null, k: number) =>
    ph?.shift ? (((col * 2 + row + k) % 3) - 1) * SHIFT_PX : 0;
  const shiftY = offsetFor(before, p - 1) + (offsetFor(cur, p) - offsetFor(before, p - 1)) * move;

  // continuous motion: sway sideways (alternate rows opposite) + gentle drift
  const sway = Math.sin(total / 1500 + row * 1.3) * SWAY_PX * (row % 2 ? -1 : 1);
  const drift = Math.sin(total / 1900 + col * 0.9 + row * 0.4) * DRIFT_PX;

  // Black label, computed per frame so it never jumps:
  //   unboxed -> boxed: swipes in left to right at the new text's width
  //   boxed -> boxed:   resizes smoothly from the old text's width to the new
  //   boxed -> unboxed: swipes out left to right
  const wipe = easeInOut(t / WIPE_MS);
  let x1 = 0;
  let x2 = 0;
  if (cur.box && before?.box) {
    x2 = boxW(prev) + (boxW(next) - boxW(prev)) * move;
  } else if (cur.box) {
    x2 = boxW(next) * wipe;
  } else if (before?.box) {
    x1 = boxW(prev) * wipe;
    x2 = boxW(prev);
  }
  const hasBox = x2 > x1 + 0.5;

  // the text, as a vertical roll or a horizontal swipe; pv / ld let a layer
  // draw only the outgoing or only the incoming text
  const makeContent = (pv: string, ld: string) => {
    if (cur.enter === "swipe") {
      return (
        <div className="grid" style={{ height: LINE }}>
          <div style={{ gridArea: "1 / 1", clipPath: `inset(0 0 0 ${(move * 100).toFixed(2)}%)` }}>{pv || "\u00a0"}</div>
          <div style={{ gridArea: "1 / 1", clipPath: `inset(0 ${((1 - move) * 100).toFixed(2)}% 0 0)` }}>
            {ld || "\u00a0"}
          </div>
        </div>
      );
    }
    // odd rows roll the other way (new text drops in from above)
    const down = row % 2 === 1;
    const lines = down ? [ld, pv] : [pv, ld];
    const reelY = down ? move - 1 : -move;
    return (
      <div style={{ transform: `translateY(calc(${reelY.toFixed(4)} * ${LINE}))` }}>
        {lines.map((l, i) => (
          <div key={i} style={{ height: LINE }}>
            {l || "\u00a0"}
          </div>
        ))}
      </div>
    );
  };

  // One text layer in ink, plus a white copy revealed only where the black
  // label is, so the swipe reveals white-on-black cleanly.
  const layer = (color: string, content: ReactNode, clip?: string) => (
    <div
      className="absolute inset-0 grid whitespace-pre"
      style={{ padding: `3px ${PAD_X}px`, color, clipPath: clip }}
      aria-hidden={color !== "var(--ink)"}
    >
      <div
        style={{
          gridArea: "1 / 1",
          height: LINE,
          contain: "inline-size",
          clipPath: "inset(0 -100vw)", // clip only vertically: the reel window
        }}
      >
        {content}
      </div>
    </div>
  );

  return (
    <div className="relative">
      <div className="absolute inset-y-0 left-8 right-8">
        <div
          className="absolute top-1/2"
          style={{
            left: `calc(${(F * 100).toFixed(3)}% - ${G.toFixed(2)}px)`,
            transform: `translate(${sway.toFixed(2)}px, calc(-50% + ${(drift + shiftY).toFixed(2)}px))`,
          }}
        >
          <div className="relative whitespace-pre" style={{ padding: `3px ${PAD_X}px` }}>
            {/* sizer: the label takes its width from the final text only */}
            <div className="invisible" style={{ height: LINE }} aria-hidden>
              {next || "\u00a0"}
            </div>
            {hasBox && (
              <div
                className="absolute inset-y-0 rounded-[2px] bg-ink"
                style={{ left: x1, width: x2 - x1 }}
              />
            )}
            {/* between two boxed phases the text lives only inside the box,
                so no tail of the outgoing text shows beside the resizing label */}
            {/* Ink text outside the box. Boxed text only ever shows inside the box
                (in white), so a box swiping in reveals its sentence and a box
                swiping out takes its sentence with it: no black-to-white flicker.
                  box swiping in:  ink shows only the outgoing plain word
                  box swiping out: nothing in ink (the incoming text is plain and
                                   rolls in normally once the box has gone)
                  box to box:      no ink at all */}
            {!before?.box && !cur.box && layer("var(--ink)", makeContent(prev, landing))}
            {cur.box && !before?.box && layer("var(--ink)", makeContent(prev, ""))}
            {!cur.box && before?.box && layer("var(--ink)", makeContent("", landing))}
            {hasBox &&
              layer(
                "#ffffff",
                makeContent(prev, landing),
                `inset(0 calc(100% - ${x2.toFixed(1)}px) 0 ${x1.toFixed(1)}px)`,
              )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- conveyor

const STATION_BG = "#ffe500";
const BACKDROP = "#f3f1ec"; // off-white intro background
const CONVEYOR_IN_MS = 950; // rows slide in from the side
const CONVEYOR_OUT_MS = 600; // rows slide out the other side
// Hand-offs are sequential, row by row:
// belts wait until that row's sentence boxes have fully swiped away...
const BEFORE_CONVEYOR_MS = WIPE_MS + COLS * COL_DELAY;
// ...and the closing sentence waits until that row's belt has fully left
const AFTER_CONVEYOR_MS = CONVEYOR_OUT_MS + 60;
const CONVEYOR_GAP = 8; // px between station labels

/**
 * The station section: each row is a belt of yellow station labels. Rows run
 * in alternating directions at slightly different speeds, slide in from the
 * side (cascading top to bottom) while the sentence labels swipe away, and
 * slide out the far side as the closing sentence swipes in.
 */
function Conveyor({ leaving, elapsed, total }: { leaving: boolean; elapsed: number; total: number }) {
  return (
    <div className="pointer-events-none absolute inset-0 grid" style={{ gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))` }}>
      {Array.from({ length: ROWS }, (_, row) => {
        const dir = row % 2 ? 1 : -1; // belt direction
        const speed = 38 + (row % 3) * 16; // px per second
        // this row's own run of stations, starting at a different name per row
        const names = Array.from({ length: stations.length }, (_, i) => stations[(i + row * 4) % stations.length]);
        const segment = names.reduce((w, n) => w + textWidth(n) + PAD_X * 2 + CONVEYOR_GAP, 0);
        const travel = ((total / 1000) * speed) % segment;
        // just enough copies of the run to always cover the screen while it scrolls
        const copies = Math.ceil((typeof window === "undefined" ? 1600 : window.innerWidth) / segment) + 1;
        const beltX = dir < 0 ? -travel : travel - segment;

        // slide in / out, cascading by row; enter from the side the belt comes from,
        // only once this row's sentence labels have swiped away
        const t = elapsed - row * ROW_DELAY - (leaving ? 0 : BEFORE_CONVEYOR_MS);
        // Off screen means the whole belt (wider than the viewport) is past
        // the edge. These offsets put the belt's leading edge exactly at
        // the screen edge on arrival, and its trailing edge just past the far
        // edge on departure: fully hidden, with no wasted travel.
        const vw = typeof window === "undefined" ? 1600 : window.innerWidth;
        const length = segment * copies;
        const arriveFrom = dir < 0 ? vw - beltX : -(beltX + length); // upstream side
        const leaveTo = dir < 0 ? -(beltX + length) : vw - beltX; // downstream side
        const offset = leaving
          ? leaveTo * easeInOut(t / CONVEYOR_OUT_MS)
          : arriveFrom * (1 - easeInOut(t / CONVEYOR_IN_MS));

        return (
          <div key={row} className="relative overflow-hidden">
            <div
              className="absolute left-0 top-1/2 flex whitespace-pre"
              style={{
                gap: CONVEYOR_GAP,
                // a thin backing strip in the backdrop colour, so the belt cleanly
                // covers the sentence labels it slides over (no black peeking
                // through the gaps) and reveals the next ones as it slides away
                padding: "6px 0",
                background: BACKDROP,
                transform: `translate(${(beltX + offset).toFixed(1)}px, -50%)`,
              }}
            >
              {Array.from({ length: copies }, (_, c) => c).flatMap((copy) =>
                names.map((n, i) => (
                  <span
                    key={`${copy}-${i}`}
                    className="rounded-[2px]"
                    style={{ background: STATION_BG, padding: `3px ${PAD_X}px`, lineHeight: LINE }}
                  >
                    {n}
                  </span>
                )),
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export default function Intro() {
  const [phase, setPhase] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [total, setTotal] = useState(0);
  const [fading, setFading] = useState(false);
  const [gone, setGone] = useState(false);
  const phaseStart = useRef(0);

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      timers.push(setTimeout(() => setGone(true), 0));
      return () => timers.forEach(clearTimeout);
    }
    const root = document.documentElement;
    root.style.overflow = "hidden";
    // widths measured before the web font finished loading would be wrong
    document.fonts?.ready.then(resetTextWidths);

    const introStart = performance.now();
    phaseStart.current = introStart;
    let at = 0;
    HOLDS.forEach((hold, i) => {
      at += hold;
      timers.push(
        setTimeout(() => {
          phaseStart.current = performance.now();
          // reset the phase clock in the same update as the phase: otherwise
          // one frame renders the new phase with the old (large) elapsed time,
          // so every tile flashes to "finished" before the cascade starts
          setElapsed(0);
          setPhase(i + 1);
        }, at),
      );
    });
    at += OUT_HOLD;
    timers.push(setTimeout(() => setFading(true), at));
    timers.push(setTimeout(() => setGone(true), at + FADE_MS));

    // one clock drives the reel, the shuffle and the continuous motion
    let raf = 0;
    const loop = () => {
      const now = performance.now();
      setElapsed(now - phaseStart.current);
      setTotal(Math.max(now - introStart, 0.001));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      timers.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      root.style.overflow = "";
    };
  }, []);

  useEffect(() => {
    if (gone) document.documentElement.style.overflow = "";
  }, [gone]);

  if (gone) return null;

  // Tiles appear from the first animation frame on: the server render (and the
  // matching first client render) is just the backdrop, so text measuring
  // only ever runs in the browser.
  const ready = total > 0;

  return (
    <div
      className={`fixed inset-0 z-50 grid cursor-pointer select-none font-semibold leading-none tracking-[-0.01em] text-ink transition-opacity ${
        fading ? "opacity-0" : "opacity-100"
      }`}
      style={{
        background: BACKDROP,
        fontSize: FONT_PX,
        gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))`,
        gridTemplateRows: `repeat(${ROWS}, minmax(0, 1fr))`,
        transitionDuration: `${FADE_MS}ms`,
      }}
      onClick={() => setGone(true)}
      role="presentation"
      aria-hidden
    >
      {ready &&
        Array.from({ length: ROWS * COLS }, (_, k) => (
          <Tile key={k} tile={k} row={Math.floor(k / COLS)} col={k % COLS} phase={phase} elapsed={elapsed} total={total} />
        ))}
      {ready &&
        (phase === CONVEYOR || (phase === CONVEYOR + 1 && elapsed < CONVEYOR_OUT_MS + ROWS * ROW_DELAY)) && (
        <Conveyor leaving={phase === CONVEYOR + 1} elapsed={elapsed} total={total} />
      )}
    </div>
  );
}

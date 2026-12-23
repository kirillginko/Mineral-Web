"use client";

import Link from "next/link";
import { useEffect, useState, useSyncExternalStore } from "react";
import { palettes, player } from "@/lib/player";
import { site, stationAt } from "@/content";

export const sections = [
  { id: "listen", label: "Listen", nav: true },
  { id: "desktop", label: "Desktop", nav: true },
  { id: "features", label: "Features", nav: true },
  { id: "about", label: "About", nav: true },
  { id: "outline", label: "Outline", nav: false },
  { id: "download", label: "Download", nav: false },
  { id: "support", label: "Support", nav: true },
];

function usePalette() {
  return useSyncExternalStore(player.subscribe, player.getPalette, player.getServerPalette);
}

function useActiveSection(rootMargin: string, initial: string | null) {
  const [active, setActive] = useState(initial);
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin },
    );
    // "hero" clears the highlight when scrolled back to the top
    ["hero", ...sections.map((s) => s.id)].forEach((id) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, [rootMargin]);
  return active;
}

/** Black label chip, the building block of the header. */
// No display utility here: each use sets its own (inline-flex / hidden lg:inline-flex)
// so responsive hiding isn't overridden.
const pill = "h-[18px] items-center rounded-[2px] px-[4px] text-[14px] font-medium leading-none tracking-[-0.01em] whitespace-nowrap";

// Live clock: "19:08:02 (PST) Friday December 18 2026"
function formatClock(d: Date) {
  const time = d.toLocaleTimeString("en-US", { hour12: false, hour: "2-digit", minute: "2-digit", second: "2-digit" });
  const zone =
    new Intl.DateTimeFormat("en-US", { timeZoneName: "short" }).formatToParts(d).find((p) => p.type === "timeZoneName")
      ?.value ?? "";
  const date = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  // "|" splits the time from the date so the date can hide on narrower screens
  return `${time} (${zone})|${date.replace(/,/g, "")}`;
}
// The text is cached and only refreshed by the interval, so repeated reads
// within one render always agree (React requires a stable snapshot).
let clockText = "";
const clock = {
  subscribe(cb: () => void) {
    const tick = () => {
      clockText = formatClock(new Date());
      cb();
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  },
  get: () => clockText,
  server: () => "",
};

function Clock() {
  const text = useSyncExternalStore(clock.subscribe, clock.get, clock.server);
  const [time, date] = text ? text.split("|") : ["\u00a0", ""];
  return (
    <span className={`${pill} hidden gap-[0.25em] bg-ink text-white tabular-nums lg:inline-flex`} suppressHydrationWarning>
      <span>{time}</span>
      {date && <span className="hidden 2xl:inline">{date}</span>}
    </span>
  );
}

/** Live radio station; it changes with the shared player, click to tune to the next one. */
function NowPlaying() {
  const i = useSyncExternalStore(player.subscribe, player.getStation, player.getServerStation);
  const station = stationAt(i);
  return (
    <button
      onClick={() => player.next()}
      className={`${pill} hidden gap-[5px] bg-white/75 text-ink backdrop-blur-sm xl:inline-flex`}
      aria-label={`Playing ${station}. Tune to next station`}
    >
      <span className="relative flex size-1.5" aria-hidden>
        <span className="absolute inset-0 animate-ping rounded-full bg-dot opacity-60" />
        <span className="relative size-1.5 rounded-full bg-dot" />
      </span>
      <span className="text-ink/45">Playing</span>
      <span key={i} className="np-in">
        {station}
      </span>
    </button>
  );
}

export function Header() {
  const active = useActiveSection("-45% 0px -50% 0px", null);
  const nav = sections.filter((s) => s.nav);
  return (
    <header className="fixed inset-x-0 top-0 z-40 grid grid-cols-[1fr_auto_1fr] items-center gap-[3px] p-[6px]">
      <div className="flex items-center gap-[3px]">
        <Link href="/" className={`${pill} inline-flex bg-ink font-display text-dot-bright`}>
          MINERAL™
        </Link>
        <Clock />
        <NowPlaying />
      </div>
      <nav className="hidden items-center gap-[3px] md:flex">
        {nav.map((s) => (
          <a
            key={s.id}
            href={`/#${s.id}`}
            className={`${pill} inline-flex w-[clamp(4.25rem,7.5vw,9.5rem)] transition-colors ${
              active === s.id ? "bg-[#e6e6e6] text-ink" : "bg-ink text-white hover:bg-[#2a2c31]"
            }`}
          >
            {s.label}
          </a>
        ))}
      </nav>
      <div className="flex items-center justify-end gap-[3px]">
        {site.social
          .filter((l) => l.label === "Instagram" && l.href !== "#")
          .map((l) => (
            <a key={l.label} href={l.href} className={`${pill} inline-flex bg-ink text-white hover:bg-[#2a2c31]`}>
              {l.label}
            </a>
          ))}
        <a href={`mailto:${site.supportEmail}`} className={`${pill} inline-flex bg-ink text-white hover:bg-[#2a2c31]`}>
          Email
        </a>
      </div>
    </header>
  );
}

/** Mirrors the reference's "Grd. 1 2 3" control: swaps the shader palette. */
export function PaletteSwitch() {
  const p = usePalette();
  return (
    <div className="flex items-baseline gap-2 text-[13px]">
      <span className="text-ink/45">Mood.</span>
      {palettes.map((pal, i) => (
        <button
          key={pal.name}
          onClick={() => player.setPalette(i)}
          title={pal.name}
          className={`font-display text-[15px] transition-colors ${p === i ? "text-dot" : "text-ink/35 hover:text-ink/70"}`}
        >
          {i + 1}
        </button>
      ))}
    </div>
  );
}

export function SectionIndex() {
  const active = useActiveSection("-40% 0px -55% 0px", "listen");
  return (
    <aside className="sticky top-24 hidden self-start text-[15px] font-medium leading-[1.4] lg:block">
      <div className="mb-3 h-px w-3 bg-ink" />
      <ul>
        {sections.map((s) => (
          <li key={s.id}>
            <a href={`#${s.id}`} className={`transition-colors ${active === s.id ? "text-ink" : "text-ink/40 hover:text-ink/70"}`}>
              {s.label}
            </a>
          </li>
        ))}
      </ul>
    </aside>
  );
}

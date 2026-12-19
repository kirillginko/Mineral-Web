import type { ReactNode } from "react";
import { Header, PaletteSwitch, SectionIndex } from "@/components/Chrome";
import { DuoScene, MacScene, PhoneScene } from "@/components/devices/Devices";
import Intro from "@/components/Intro";
import WaveBackground from "@/components/WaveBackground";
import { site } from "@/content";

function Section({ id, label, n, children }: { id: string; label: string; n: string; children: ReactNode }) {
  return (
    <section id={id} className="scroll-mt-16 border-t border-ink/15 pb-32 pt-6">
      <div className="flex justify-between font-mono text-[13px]">
        <span>({label})</span>
        <span>{n}</span>
      </div>
      {children}
    </section>
  );
}

function Hint({ children }: { children: ReactNode }) {
  return <p className="font-mono text-[12px] text-ink/50">{children}</p>;
}

const features = [
  { t: "Lossless, untouched", d: "Bit-perfect playback up to 24-bit/192kHz for FLAC, ALAC and WAV, with gapless transitions and no resampling unless you ask for it." },
  { t: "One library, two devices", d: "Your queue, ratings and playlists follow you between iPhone and Mac. Pick up on the desk exactly where you left off on the walk home." },
  { t: "Crates", d: "Smart collections that sort themselves by mood, tempo, key or the last time you listened, so the right record surfaces on its own." },
  { t: "Quiet interface", d: "Typography first, colour taken from the artwork, nothing animated that doesn't need to be. The music stays in front." },
  { t: "Visualizer", d: "A real-time spectrum drawn from the signal itself, on the lock screen, in the menu bar or full-screen on an external display." },
  { t: "Made for the platform", d: "Widgets, Live Activities, Shortcuts, AirPlay, media keys and the menu bar. Native Swift, no web views." },
];

const outline = [
  ["Platforms", "iPhone (iOS 18+) · Mac (macOS 15+, Apple silicon & Intel)"],
  ["Formats", "FLAC, ALAC, WAV, AIFF, MP3, AAC, Opus"],
  ["Playback", "Gapless · bit-perfect · ReplayGain · 10-band EQ"],
  ["Sync", "iCloud: library, queue, playlists, ratings"],
  ["Privacy", "No account, no tracking. Your music never leaves your devices."],
  ["Price", "Free to try · one purchase unlocks both apps"],
];

export default function Home() {
  return (
    <main id="top" className="relative">
      <Intro />
      <Header />

      {/* ------------------------------------------------------------ hero */}
      <section id="hero" className="relative flex min-h-[100svh] flex-col px-6 md:px-[var(--gutter)]">
        <div className="grid flex-1 items-center gap-16 pt-32 md:grid-cols-2 md:pt-24">
          <h1 className="reveal text-[clamp(2.6rem,4.4vw,4.6rem)] font-normal leading-[1.03] tracking-[-0.035em]">
            <span className="block">Designed for listening.</span>
            <span className="block">Built to last.</span>
            <span className="block">Clear as stone.</span>
          </h1>
          <div className="reveal self-end pb-24 md:self-auto md:pb-0 md:pt-56">
            <p className="font-display display-shape text-[clamp(1.2rem,1.7vw,1.6rem)] leading-[1.7] tracking-wide text-dot">
              Every sound, cut clean.
              <br />
              Every record, in its place.
              <br />
              One quiet player for iPhone and Mac.
            </p>
            <p className="mt-8 max-w-[34rem] text-[clamp(0.95rem,1vw,1.05rem)] leading-snug text-ink/55">
              Mineral is a music player for people who still own their music. It strips away everything that isn&apos;t
              the record, so each listen feels intentional, and the library you build holds its value over time.
            </p>
          </div>
        </div>
        <div className="absolute right-6 top-1/2 hidden md:block">
          <PaletteSwitch />
        </div>
        <div className="flex justify-between border-t border-ink/15 py-4 font-mono text-[13px]">
          <span>(Scroll)</span>
          <span>iOS · macOS</span>
        </div>
      </section>

      {/* -------------------------------------------------------- sections */}
      <div className="grid gap-x-10 px-6 lg:grid-cols-[calc(var(--gutter)-4.5rem)_1fr]">
        <SectionIndex />
        <div>
          <Section id="listen" label="Listen" n="01">
            <div className="grid items-center gap-10 md:grid-cols-[1.05fr_1fr]">
              <PhoneScene className="h-[min(78vh,720px)]" />
              <div className="max-w-xl">
                <h2 className="font-display display-shape text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.1] text-dot">
                  Your library, held in the hand.
                </h2>
                <p className="mt-6 text-[17px] leading-relaxed text-ink/75">
                  Now Playing takes its colour from the artwork and gives the rest of the screen back to the music. Big
                  type, honest controls, a visualizer that actually listens.
                </p>
                <p className="mt-4 text-[17px] leading-relaxed text-ink/55">
                  Everything you see on the phone is live: tap the screen to skip a track, and watch the header up top
                  follow along.
                </p>
                <div className="mt-8">
                  <Hint>Drag to turn · Tap screen to skip · Double-click to spin</Hint>
                </div>
              </div>
            </div>
          </Section>

          <Section id="desktop" label="Desktop" n="02">
            <MacScene className="mt-4 h-[min(80vh,760px)]" />
            <div className="mt-6 grid gap-10 md:grid-cols-2">
              <h2 className="font-display display-shape text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.1] text-dot">
                Room to browse. Nothing in the way.
              </h2>
              <div>
                <p className="text-[17px] leading-relaxed text-ink/75">
                  On the Mac, Mineral opens up into a proper library: albums, artists, crates and a track list you can
                  scan in a glance. Media keys, the menu bar and AirPlay all just work.
                </p>
                <div className="mt-6">
                  <Hint>Click the base to open and close the lid · Tap screen to skip</Hint>
                </div>
              </div>
            </div>
          </Section>

          <Section id="features" label="Features" n="03">
            <div className="mt-16 grid gap-x-10 gap-y-16 sm:grid-cols-2 xl:grid-cols-3">
              {features.map((f, i) => (
                <div key={f.t}>
                  <div className="font-display display-shape text-[56px] leading-none text-dot">
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <h3 className="mt-6 text-[19px] font-medium tracking-tight">{f.t}</h3>
                  <p className="mt-2 max-w-[28rem] text-[15px] leading-relaxed text-ink/60">{f.d}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="about" label="About" n="04">
            <div className="mt-16 grid gap-12 md:grid-cols-[1.15fr_1fr] md:pl-[12%]">
              <div>
                <p className="text-[clamp(1.35rem,1.9vw,1.85rem)] leading-[1.45] tracking-[-0.01em]">
                  Mineral started as a simple wish: a music player that treats a library like a collection, not a feed.
                  No algorithmic shelves, no autoplay into something you didn&apos;t choose. Just your records, played
                  properly.
                </p>
                <p className="mt-6 text-[clamp(1.35rem,1.9vw,1.85rem)] leading-[1.45] tracking-[-0.01em] text-ink/70">
                  It&apos;s built slowly and deliberately, one decision at a time, so that each one still makes sense
                  years from now.
                </p>
              </div>
              <div className="text-[15px] leading-relaxed text-ink/60">
                <p>
                  Every screen is designed around a single question: does this help you listen? If it doesn&apos;t, it
                  doesn&apos;t ship. That&apos;s why Mineral feels quiet, and why it stays fast with a library of fifty
                  thousand tracks.
                </p>
                <p className="mt-4">
                  The app is independent and funded by the people who use it. There are no ads, no data brokers and no
                  subscription required to play the music you already own.
                </p>
                <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-ink/15 pt-6">
                  {[
                    ["Since", "2024"],
                    ["Platforms", "2"],
                    ["Trackers", "0"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-mono text-[12px] text-ink/50">{k}</dt>
                      <dd className="font-display mt-2 text-[34px] leading-none text-dot">{v}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </div>
          </Section>

          <Section id="outline" label="Outline" n="05">
            <dl className="mt-16 md:ml-[12%]">
              {outline.map(([k, v]) => (
                <div key={k} className="grid gap-2 border-t border-ink/10 py-5 md:grid-cols-[14rem_1fr]">
                  <dt className="font-mono text-[13px] text-ink/55">{k}</dt>
                  <dd className="text-[17px]">{v}</dd>
                </div>
              ))}
            </dl>
          </Section>

          <Section id="download" label="Download" n="06">
            <DuoScene className="mt-2 h-[min(75vh,680px)]" />
            <div className="flex flex-col items-start justify-between gap-10 md:flex-row md:items-end">
              <div className="font-display display-shape text-[clamp(4.5rem,15vw,15rem)] leading-[0.85] tracking-tight text-dot">
                {site.name}
              </div>
              <div className="flex flex-wrap gap-3 pb-3">
                <a
                  href={site.appStoreUrl}
                  className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-white transition-transform hover:-translate-y-0.5"
                >
                  Download for iPhone
                </a>
                <a
                  href={site.macAppStoreUrl}
                  className="rounded-full border border-ink/80 px-6 py-3 text-[15px] font-medium backdrop-blur-sm transition-transform hover:-translate-y-0.5"
                >
                  Download for Mac
                </a>
              </div>
            </div>
          </Section>
        </div>
      </div>

      {/* --------------------------------------------------------- support */}
      <section id="support" className="relative isolate flex min-h-[100svh] flex-col overflow-hidden bg-[#020406] text-white">
        <WaveBackground />

        <div className="relative flex flex-1 flex-col justify-center px-6 pt-32 md:px-[var(--gutter)]">
          <h2 className="text-[clamp(3rem,5.4vw,5.6rem)] font-normal leading-none tracking-[-0.035em]">Need a hand.</h2>
          <p className="mt-10 max-w-[34rem] text-[clamp(1.1rem,1.45vw,1.5rem)] leading-[1.35]">
            Questions, bugs, or a feature you&apos;d love to see?
            <br />
            Every message is read by a person, and most
            <br />
            get a reply within a day.
          </p>
          <p className="font-display mt-8 text-[15px] tracking-wide text-dot-bright">
            Support · Feedback · Press · Beta testing
          </p>

          <div className="mt-14 flex flex-wrap gap-x-14 gap-y-8">
            <div>
              <div className="font-mono text-[13px] text-white/50">Support</div>
              <a href={`mailto:${site.supportEmail}`} className="mt-3 inline-block text-[20px] underline underline-offset-4 hover:text-white/70">
                {site.supportEmail}
              </a>
            </div>
            <div>
              <div className="font-mono text-[13px] text-white/50">Social</div>
              <div className="mt-3 flex items-baseline gap-4 text-[20px]">
                {site.social.map((s, i) => (
                  <span key={s.label} className="flex items-baseline gap-4">
                    <a href={s.href} className="underline underline-offset-4 hover:text-white/70">
                      {s.label}
                    </a>
                    {i < site.social.length - 1 && <span>,</span>}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="font-mono text-[13px] text-white/50">Resources</div>
              <div className="mt-3 flex items-baseline gap-4 text-[20px]">
                {site.resources.map((s, i) => (
                  <span key={s.label} className="flex items-baseline gap-4">
                    <a href={s.href} className="underline underline-offset-4 hover:text-white/70">
                      {s.label}
                    </a>
                    {i < site.resources.length - 1 && <span>,</span>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <footer className="relative flex items-end justify-between px-6 pb-6 md:px-[var(--gutter)] md:pr-6">
          <div className="text-[clamp(1.8rem,2.6vw,2.6rem)] font-medium leading-[1.05] tracking-[-0.02em]">
            ©2026
            <br />
            Mineral
          </div>
          <a
            href="#top"
            aria-label="Back to top"
            className="font-display grid size-16 place-items-center rounded-full border-2 border-white text-[26px] text-dot-bright transition-colors hover:bg-white hover:text-black"
          >
            M
          </a>
        </footer>
      </section>
    </main>
  );
}

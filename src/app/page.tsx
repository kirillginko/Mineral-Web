import Link from "next/link";
import type { ReactNode } from "react";
import { Header, PaletteSwitch, SectionIndex } from "@/components/Chrome";
import { DuoScene, MacScene, PhoneScene } from "@/components/devices/Devices";
import Intro from "@/components/Intro";
import WaveBackground from "@/components/WaveBackground";
import { site, stations } from "@/content";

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
  return <p className="font-mono text-[12px] text-ink/70">{children}</p>;
}

const features = [
  { t: "Independent radio", d: `Live streams from ${stations.length} stations, with what's on now and each station's shows and archives alongside.` },
  { t: "Dig", d: "Open any artist to see their releases, labels and collaborators, and the radio shows that have played them. One track leads to the next record." },
  { t: "For You", d: "Artists, shows and records you may not know yet, picked from what you play and save. The choosing happens on your device." },
  { t: "Crate", d: "Keep the artists, records and shows you want to come back to. Your crate syncs between iPhone and Mac through your own iCloud." },
  { t: "Archives", d: "Rare sets and uploads from hand-picked channels, played in YouTube's own player." },
  { t: "Your own music", d: "Add a folder of music on your Mac and play it alongside the radio. Tidy up track and album details without leaving the app." },
];

const outline = [
  ["Platforms", "iPhone and iPad (iOS 18+) · Mac (macOS 15+)"],
  ["Radio", stations.join(" · ")],
  ["Players", "SoundCloud, Mixcloud and YouTube, each in its own embedded player"],
  ["Your files", "FLAC, ALAC, WAV, AIFF, MP3, AAC"],
  ["Sync", "iCloud: crate, listening history and For You"],
  ["Privacy", "No account, no ads, no tracking"],
  ["Music data", "Data provided by Discogs · MusicBrainz · Cover Art Archive"],
];

const live = (href: string) => href !== "#";
const social = site.social.filter((l) => live(l.href));
const resources = site.resources.filter((l) => live(l.href));
const downloads = [
  { label: "Download for iPhone", href: site.appStoreUrl },
  { label: "Download for Mac", href: site.macAppStoreUrl },
].filter((d) => live(d.href));

export default function Home() {
  return (
    <main id="top" className="relative">
      <Intro />
      <Header />

      {/* ------------------------------------------------------------ hero */}
      <section id="hero" className="relative flex min-h-[100svh] flex-col px-6 md:px-[var(--gutter)]">
        <div className="grid flex-1 items-center gap-16 pt-32 md:grid-cols-2 md:pt-24">
          <h1 className="reveal text-[clamp(2.6rem,4.4vw,4.6rem)] font-normal leading-[1.03] tracking-[-0.035em]">
            <span className="block">Independent radio,</span>
            <span className="block">and everything</span>
            <span className="block">it leads to.</span>
          </h1>
          <div className="reveal self-end pb-24 md:self-auto md:pb-0 md:pt-56">
            <p className="font-display display-shape text-[clamp(1.2rem,1.7vw,1.6rem)] leading-[1.7] tracking-wide text-dot">
              Tune in live.
              <br />
              Dig into what you hear.
              <br />
              Keep what you find.
            </p>
            <p className="mt-8 max-w-[34rem] text-[clamp(0.95rem,1vw,1.05rem)] leading-snug text-ink/80">
              Mineral brings {stations.length} independent radio stations together on iPhone and Mac. When something catches
              your ear, follow the artist into their records, their labels and the shows that play them.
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
        <div className="min-w-0">
          <Section id="listen" label="Listen" n="01">
            <div className="grid items-center gap-10 md:grid-cols-[1.05fr_1fr]">
              <PhoneScene className="h-[min(78vh,720px)]" />
              <div className="max-w-xl">
                <h2 className="font-display display-shape text-[clamp(2rem,3.4vw,3.2rem)] leading-[1.1] text-dot">
                  The radio, held in the hand.
                </h2>
                <p className="mt-6 text-[17px] leading-relaxed text-ink/75">
                  See what&apos;s live across every station and start listening in a tap. For You, Live, Shows and Crate
                  are always one touch away, and the radio keeps playing when you lock your phone.
                </p>
                <p className="mt-4 text-[17px] leading-relaxed text-ink/80">
                  Try the model: tap its screen to skip a track, and watch the header up top follow along. The screens on
                  this page are illustrations, and the artists on them are made up.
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
                  On the Mac, stations, Dig, your crate and your own music share one window. Shrink it to the mini player
                  while you work, or use your media keys.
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
                  <p className="mt-2 max-w-[28rem] text-[15px] leading-relaxed text-ink/80">{f.d}</p>
                </div>
              ))}
            </div>
          </Section>

          <Section id="about" label="About" n="04">
            <div className="mt-16 grid gap-12 md:grid-cols-[1.15fr_1fr] md:pl-[12%]">
              <div>
                <p className="text-[clamp(1.35rem,1.9vw,1.85rem)] leading-[1.45] tracking-[-0.01em]">
                  The best way to find music is still someone with good taste playing it for you. Mineral starts there, with
                  independent stations and the people who run them, and helps you follow what you hear.
                </p>
                <p className="mt-6 text-[clamp(1.35rem,1.9vw,1.85rem)] leading-[1.45] tracking-[-0.01em] text-ink/70">
                  Every artist is a way in: to a record, a label, another DJ, a show you hadn&apos;t heard of.
                </p>
              </div>
              <div className="text-[15px] leading-relaxed text-ink/80">
                <p>
                  Mineral plays each station&apos;s own public stream and links back to it. It&apos;s an independent app and
                  isn&apos;t affiliated with the stations. All audio and artwork belong to their owners.
                </p>
                <p className="mt-4">
                  There&apos;s no account to make, and no ads or tracking from us. Your crate and listening history stay on
                  your devices and in your own iCloud. The{" "}
                  <Link href="/privacy" className="underline underline-offset-4 hover:text-ink">
                    privacy policy
                  </Link>{" "}
                  explains the rest.
                </p>
                <dl className="mt-10 grid grid-cols-3 gap-6 border-t border-ink/15 pt-6">
                  {[
                    ["Stations", String(stations.length)],
                    ["Platforms", "2"],
                    ["Trackers", "0"],
                  ].map(([k, v]) => (
                    <div key={k}>
                      <dt className="font-mono text-[12px] text-ink/70">{k}</dt>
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
                  <dt className="font-mono text-[13px] text-ink/80">{k}</dt>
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
                {downloads.map((d) => (
                  <a
                    key={d.label}
                    href={d.href}
                    className="rounded-full bg-ink px-6 py-3 text-[15px] font-medium text-white transition-transform hover:-translate-y-0.5"
                  >
                    {d.label}
                  </a>
                ))}
                {downloads.length === 0 && <p className="text-[17px]">Coming soon to the App Store.</p>}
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
            Write to the person who makes Mineral.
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
            {social.length > 0 && (
              <div>
                <div className="font-mono text-[13px] text-white/50">Social</div>
                <div className="mt-3 flex items-baseline gap-4 text-[20px]">
                  {social.map((s, i) => (
                    <span key={s.label} className="flex items-baseline gap-4">
                      <a href={s.href} className="underline underline-offset-4 hover:text-white/70">
                        {s.label}
                      </a>
                      {i < social.length - 1 && <span>,</span>}
                    </span>
                  ))}
                </div>
              </div>
            )}
            <div>
              <div className="font-mono text-[13px] text-white/50">Resources</div>
              <div className="mt-3 flex items-baseline gap-4 text-[20px]">
                {resources.map((s, i) => (
                  <span key={s.label} className="flex items-baseline gap-4">
                    <a href={s.href} className="underline underline-offset-4 hover:text-white/70">
                      {s.label}
                    </a>
                    {i < resources.length - 1 && <span>,</span>}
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

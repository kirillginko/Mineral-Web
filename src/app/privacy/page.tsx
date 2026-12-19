import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/Chrome";
import { site } from "@/content";

export const metadata: Metadata = {
  title: "Privacy Policy — Mineral Music",
  description: "Mineral doesn't have accounts and doesn't collect personal data.",
};

function Block({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-3 border-t border-ink/15 py-8 md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="font-mono text-[13px] text-ink/60">{title}</h2>
      <div className="max-w-[40rem] space-y-4 text-[17px] leading-relaxed">{children}</div>
    </section>
  );
}

export default function PrivacyPage() {
  return (
    <main className="relative min-h-svh">
      <Header />
      <article className="px-6 pb-24 pt-32 md:px-[var(--gutter)]">
        <p className="font-mono text-[13px] text-ink/60">(Privacy)</p>
        <h1 className="mt-6 text-[clamp(2.6rem,4.4vw,4.6rem)] font-normal leading-[1.03] tracking-[-0.035em]">
          Mineral Music: Privacy Policy
        </h1>
        <p className="font-display mt-6 text-[15px] tracking-wide text-dot">Last updated: {site.privacyUpdated}</p>
        <p className="mt-10 max-w-[40rem] text-[clamp(1.2rem,1.6vw,1.5rem)] leading-snug">
          Mineral doesn&apos;t have accounts and doesn&apos;t collect personal data.
        </p>

        <div className="mt-16">
          <Block title="What stays on your devices">
            <p>
              The artists, records and shows you save, your listening history, and the music folder you choose are
              stored on your device. If iCloud is on, they sync through your own private iCloud account. We can&apos;t
              see that data.
            </p>
          </Block>

          <Block title="What the app requests from the internet">
            <p>
              To show stations, schedules, releases and recommendations, Mineral requests public data from radio
              stations&apos; websites and streams, Discogs, MusicBrainz, the Cover Art Archive and Mineral&apos;s own
              catalogue service.
            </p>
            <p>
              These requests contain the id of the artist, release or show being looked up. They don&apos;t contain your
              name, an account or a device identifier. Like any web server, these services may log your IP address for a
              short time to run and protect the service.
            </p>
          </Block>

          <Block title="Embedded players">
            <p>
              YouTube, Mixcloud and SoundCloud content plays in each service&apos;s own player, under that
              service&apos;s terms and privacy policy. YouTube&apos;s is the{" "}
              <a href="https://policies.google.com/privacy" className="underline underline-offset-4 hover:text-ink/60">
                Google Privacy Policy
              </a>
              .
            </p>
          </Block>

          <Block title="Tracking">
            <p>No tracking, no ads, no analytics.</p>
          </Block>

          <Block title="Children">
            <p>Mineral isn&apos;t directed at children under 13.</p>
          </Block>

          <Block title="Contact">
            <p>
              <a href={`mailto:${site.supportEmail}`} className="underline underline-offset-4 hover:text-ink/60">
                {site.supportEmail}
              </a>
            </p>
          </Block>
        </div>

        <div className="mt-8 flex justify-between border-t border-ink/15 pt-6 font-mono text-[13px]">
          <Link href="/" className="hover:text-ink/60">
            ← Back to {site.name}
          </Link>
          <span className="text-ink/60">©2026 {site.name}</span>
        </div>
      </article>
    </main>
  );
}

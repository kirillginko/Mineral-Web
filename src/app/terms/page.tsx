import type { Metadata } from "next";
import Link from "next/link";
import { Header } from "@/components/Chrome";
import { Block } from "@/components/Legal";
import { site } from "@/content";

export const metadata: Metadata = {
  title: "Mineral Terms of Use",
  description: "The terms for using Mineral on iPhone, iPad and Mac, including the terms of the services it plays.",
};

export default function TermsPage() {
  return (
    <main className="relative min-h-svh bg-white/80">
      <Header />
      <article className="px-6 pb-24 pt-32 md:px-[var(--gutter)]">
        <p className="font-mono text-[13px] text-ink/70">(Terms)</p>
        <h1 className="mt-6 text-[clamp(2.6rem,4.4vw,4.6rem)] font-normal leading-[1.03] tracking-[-0.035em]">
          Terms of Use
        </h1>
        <p className="font-display mt-6 text-[15px] tracking-wide text-dot">Effective {site.termsUpdated}</p>
        <p className="mt-10 max-w-[44rem] text-[clamp(1.2rem,1.6vw,1.5rem)] leading-snug">
          Mineral is a way to listen to independent radio and find out more about the music. The stations, players and
          databases it connects to belong to other people, and their terms apply too.
        </p>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed">
          These terms cover Mineral on iPhone, iPad and Mac, listed on the App Store as Mineral Music. Mineral is made
          by Kirill Ginko (“we”, “us”). By using Mineral, you agree to them. If you don’t agree, please don’t use the
          app.
        </p>

        <div className="mt-16">
          <Block id="license" title="Your license">
            <p>
              Your license to use the app is Apple’s{" "}
              <a href="https://www.apple.com/legal/internet-services/itunes/dev/stdeula/">
                standard License Agreement
              </a>
              . These terms add to it. If the two conflict, Apple’s agreement applies.
            </p>
          </Block>

          <Block id="youtube" title="YouTube">
            <p>
              Mineral uses YouTube API Services to show YouTube content. By using Mineral, you also agree to be bound by
              the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a>. The{" "}
              <a href="https://policies.google.com/privacy">Google Privacy Policy</a> applies to YouTube content.
            </p>
          </Block>

          <Block id="services" title="Stations and other services">
            <p>
              Radio streams, shows, tracks, artwork and music information come from radio stations, SoundCloud, Mixcloud,
              Discogs, MusicBrainz and others. When you use their content through Mineral, their own terms apply.
            </p>
            <p>
              Mineral is an independent app. Unless we say otherwise, it isn’t affiliated with or endorsed by any of
              them. We don’t control their content or availability. A station or service may change, go offline or be
              removed from the app at any time.
            </p>
            <p>Live radio isn’t edited by us, and may include explicit language or themes.</p>
          </Block>

          <Block id="content" title="Who owns the content">
            <p>
              Audio, video, artwork, names and logos belong to their owners. Mineral gives you no rights to them beyond
              personal listening and viewing in the app.
            </p>
            <p>
              If you believe something in Mineral infringes your rights, or you run a station and want it changed or
              removed, <a href={`mailto:${site.supportEmail}`}>email us</a> with the details and we’ll look into it.
            </p>
          </Block>

          <Block id="use" title="Using Mineral">
            <p>Mineral is for personal, non-commercial use. Please don’t:</p>
            <ul>
              <li>record, download, copy or redistribute streams or shows from the app without the owner’s permission;</li>
              <li>get around ads, limits or protections in an embedded player;</li>
              <li>copy our catalogue in bulk, or use automated tools to access our server;</li>
              <li>disrupt or overload Mineral, or the services it connects to;</li>
              <li>use Mineral to break the law or infringe anyone’s rights.</li>
            </ul>
          </Block>

          <Block id="library" title="Your own music">
            <p>
              If you add your own music files, you’re responsible for having the right to use them. On a Mac, editing
              track or album details in Mineral can change the files themselves, so keep a backup.
            </p>
          </Block>

          <Block id="privacy" title="Privacy">
            <p>
              The <Link href="/privacy">privacy policy</Link> explains what Mineral stores, what it sends and who
              receives it.
            </p>
          </Block>

          <Block id="changes" title="Changes to Mineral and these terms">
            <p>
              We may add, change or remove features, or stop offering Mineral. If we change these terms, we’ll post the
              new version here with a new date. By continuing to use Mineral after that, you accept the new terms.
            </p>
          </Block>

          <Block id="liability" title="Warranty and liability">
            <p>
              Mineral is provided “as is” and “as available”. As far as the law allows, we make no warranties about it,
              including that it will always work, or that its schedules, credits and other information are accurate.
            </p>
            <p>
              As far as the law allows, we aren’t liable for indirect or consequential losses, for lost data, or for the
              content or actions of the stations and services Mineral connects to.
            </p>
            <p>Nothing in these terms limits rights or liability that the law doesn’t allow to be limited.</p>
          </Block>

          <Block id="contact" title="Contact">
            <p>
              Kirill Ginko
              <br />
              <a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a>
            </p>
          </Block>
        </div>

        <div className="mt-8 flex justify-between border-t border-ink/15 pt-6 font-mono text-[13px]">
          <Link href="/" className="hover:text-ink/60">
            ← Back to {site.name}
          </Link>
          <Link href="/privacy" className="hover:text-ink/60">
            Privacy
          </Link>
          <span className="text-ink/70">©2026 {site.name}</span>
        </div>
      </article>
    </main>
  );
}

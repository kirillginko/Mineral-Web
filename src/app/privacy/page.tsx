import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { Header } from "@/components/Chrome";
import { site } from "@/content";

export const metadata: Metadata = {
  title: "Mineral & Privacy",
  description: "What Mineral for iPhone, iPad and Mac stores, what it sends, who receives it, and how to delete it.",
};

const contents = [
  ["radio", "Radio"],
  ["search", "Search and Dig"],
  ["for-you", "For You"],
  ["crate", "Crate, history and iCloud"],
  ["library", "Your music library"],
  ["players", "YouTube, SoundCloud and Mixcloud"],
  ["service", "Running and protecting Mineral"],
  ["sharing", "Who receives data"],
  ["retention", "How long data is kept"],
  ["choices", "Your choices and deletion"],
  ["rights", "Your rights"],
  ["children", "Children"],
  ["changes", "Changes"],
  ["contact", "Contact"],
];

const retention = [
  ["Crate, listening and Dig history", "Your devices and your iCloud", "Until you delete it"],
  ["Music library list", "Your device", "Until you remove the folder or delete the app’s data"],
  ["Saved catalogue lookups", "Our server, with nothing that says who asked", "As long as the catalogue is in use"],
  ["Server logs, including IP addresses", "Our hosting provider", "Up to 7 days"],
  ["Usage counts, with a hash of the IP address", "Our server", "Normally a few days"],
  ["Data held by stations, players and databases", "Those companies", "Set by their own policies"],
];

const prose =
  "max-w-[40rem] space-y-4 text-[17px] leading-relaxed [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:text-ink/60 " +
  "[&_h3]:pt-3 [&_h3]:font-medium [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_strong]:font-medium";

function Block({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section id={id} className="grid scroll-mt-16 gap-3 border-t border-ink/15 py-8 md:grid-cols-[14rem_1fr] md:gap-10">
      <h2 className="font-mono text-[13px] text-ink/70">{title}</h2>
      <div className={prose}>{children}</div>
    </section>
  );
}

function Retention() {
  return (
    <table className="w-full text-left text-[15px] leading-snug">
      <thead className="max-sm:sr-only">
        <tr className="border-b border-ink/40">
          <th scope="col" className="py-3 pr-4 font-medium">Data</th>
          <th scope="col" className="py-3 pr-4 font-medium">Where</th>
          <th scope="col" className="py-3 font-medium">How long</th>
        </tr>
      </thead>
      <tbody>
        {retention.map(([data, where, howLong]) => (
          <tr key={data} className="border-b border-ink/15 align-top max-sm:block max-sm:py-3">
            <th scope="row" className="font-medium max-sm:block sm:w-[34%] sm:py-3 sm:pr-4">{data}</th>
            <td className="max-sm:block sm:w-[33%] sm:py-3 sm:pr-4">{where}</td>
            <td className="max-sm:block sm:py-3">{howLong}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function PrivacyPage() {
  return (
    <main className="relative min-h-svh bg-white/80">
      <Header />
      <article className="px-6 pb-24 pt-32 md:px-[var(--gutter)]">
        <p className="font-mono text-[13px] text-ink/70">(Privacy)</p>
        <h1 className="mt-6 text-[clamp(2.6rem,4.4vw,4.6rem)] font-normal leading-[1.03] tracking-[-0.035em]">
          Mineral &amp; Privacy
        </h1>
        <p className="font-display mt-6 text-[15px] tracking-wide text-dot">Effective {site.privacyUpdated}</p>
        <p className="mt-10 max-w-[44rem] text-[clamp(1.2rem,1.6vw,1.5rem)] leading-snug">
          Mineral has no accounts, no advertising and no analytics. What you save and listen to stays on your devices and in your own iCloud, where we can’t see it. To find music, the app sends searches, artist names and catalogue numbers to our server and to music databases, without a name or device identifier.
        </p>
        <p className="mt-6 max-w-[40rem] text-[17px] leading-relaxed">
          This is the privacy policy for Mineral on iPhone, iPad and Mac, listed on the App Store as Mineral Music. Mineral is made by Kirill Ginko (“we”, “us”).
        </p>

        <nav aria-label="Contents" className="mt-12 grid max-w-[44rem] gap-x-10 sm:grid-cols-2">
          {contents.map(([id, title]) => (
            <a key={id} href={`#${id}`} className="border-t border-ink/15 py-2.5 text-[15px] hover:text-ink/60">
              {title}
            </a>
          ))}
        </nav>

        <div className="mt-16">
          <Block id="radio" title="Radio">
            <p>When you play a station, your device connects directly to that station’s stream. Schedules, archives and artwork also come from the stations, and from the companies that host them. Like any website you visit, they receive your IP address, basic technical details such as the app’s version, and what you asked for. They handle it under their own privacy policies.</p>
            <p>When you open a show, the app may also ask our server for its details and tracklist. We don’t tell stations who you are, and we don’t keep a record of what you play. Your listening history is described under <a href="#crate">Crate, history and iCloud</a>.</p>
            <p>Rovr broadcasts the same programme at different hours around the world. For that station, the app uses your device’s time zone to choose the right stream and schedule. Mineral never asks for your location.</p>
          </Block>

          <Block id="search" title="Search and Dig">
            <p>When you search, or open an artist, release or label, the app looks it up in our catalogue and in outside music databases. The request can include:</p>
            <ul>
            <li>the text you typed;</li>
            <li>the name or catalogue number of the artist, release, track, label or show;</li>
            <li>your IP address and basic technical details, which come with every internet request.</li>
            </ul>
            <p>Dig also suggests places to start. To do that, it sends the names of some artists from your crate and music library, to find out which of them have been played on the radio.</p>
            
            <h3>Our catalogue</h3>
            <p>The catalogue is shared by everyone who uses Mineral. When a search or lookup is new, we may save its text with the results, so the next person gets a faster answer. We don’t save your IP address, or anything else that says who asked, with it. Other copies of the app can read saved lookups, so please don’t type personal information into search.</p>
            
            <h3>Outside databases</h3>
            <p>The app looks up releases, credits and images from Discogs, <a href="https://metabrainz.org/privacy">MusicBrainz</a>, the Cover Art Archive (hosted by the Internet Archive) and <a href="https://bandcamp.com/privacy">Bandcamp</a>. When your device asks them directly, they receive your IP address. When our server asks for you, they receive the lookup but not your IP address.</p>
          </Block>

          <Block id="for-you" title="For You">
            <p>For You suggests music based on what you play, skip and save, and on the pages you open. The choosing happens on your device. We don’t receive your listening history or keep a profile of your taste.</p>
            <p>To find candidates, the app asks our server and the outside databases about particular artists, releases and shows, including ones from your crate and history. Those requests don’t say why the app is asking, or whether you have played or saved them.</p>
          </Block>

          <Block id="crate" title="Crate, history and iCloud">
            <p>Mineral keeps these on your device:</p>
            <ul>
            <li><strong>Your crate:</strong> the artists, records, tracks and shows you save.</li>
            <li><strong>Your listening history:</strong> what you played, skipped, saved or opened, when, and for how long.</li>
            <li><strong>Your Dig history:</strong> the pages you opened, and how you moved between them.</li>
            </ul>
            <p>If you’re signed in to iCloud, these and your current For You list sync between your devices through your private iCloud storage. The app adds a random identifier so that counts from two devices don’t overwrite each other. It isn’t a hardware or advertising identifier, and we never receive it.</p>
            <p>We can’t open your private iCloud storage. Apple handles it under <a href="https://www.apple.com/legal/privacy/">Apple’s Privacy Policy</a>. If you don’t use iCloud, all of this stays on the one device.</p>
          </Block>

          <Block id="library" title="Your music library">
            <p>You can choose folders of your own music for Mineral to play. The app reads only the folders you pick, and keeps a list of titles, artists, albums, artwork and similar details on your device.</p>
            <p>Your music files are never uploaded, and the list doesn’t sync. Artist and release names from it may be used in lookups, as described under <a href="#search">Search and Dig</a>.</p>
          </Block>

          <Block id="players" title="YouTube, SoundCloud and Mixcloud">
            <p>Some shows and tracks play in these companies’ own embedded players. The players:</p>
            <ul>
            <li>receive your IP address, technical details about your device, and what you play;</li>
            <li>may store and read cookies and similar data on your device;</li>
            <li>may load content, including ads, from the company and its partners.</li>
            </ul>
            <p>SoundCloud’s player loads when the app opens, before you play anything.</p>
            <h3>YouTube</h3>
            <p>Mineral uses YouTube API Services to show YouTube content. The app doesn’t ask you to sign in, and doesn’t access your YouTube or Google account. By playing YouTube content you agree to the <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a>. The <a href="https://policies.google.com/privacy">Google Privacy Policy</a> applies.</p>
            <h3>SoundCloud and Mixcloud</h3>
            <p>See the <a href="https://soundcloud.com/pages/privacy">SoundCloud Privacy Policy</a> and the <a href="https://www.mixcloud.com/privacy/">Mixcloud Privacy Policy</a>.</p>
          </Block>

          <Block id="service" title="Running and protecting Mineral">
            <h3>Server logs</h3>
            <p>Our hosting provider records requests to our server, including IP addresses. We use these logs to fix faults and prevent abuse.</p>
            <h3>Usage limits</h3>
            <p>So that one source can’t overload the service, some radio archive lookups are counted. The count is stored against a scrambled code (a hash) made from your IP address, not the address itself.</p>
            <h3>Crash reports</h3>
            <p>Mineral contains no crash-reporting service. If you’ve chosen in your device settings to share analytics with app developers, Apple may send us crash and performance reports that don’t identify you. If you test Mineral through TestFlight, Apple also sends us your crash reports and any feedback you submit.</p>
            <h3>Security</h3>
            <p>Connections to our server are encrypted, and access to its logs is restricted. No system is completely secure, so we limit the risk mainly by not collecting names, accounts or listening histories.</p>
          </Block>

          <Block id="sharing" title="Who receives data">
            <p>We don’t sell personal information, share it for advertising, or give it to data brokers. We don’t track you across other apps and websites. Data goes only to:</p>
            <ul>
            <li><strong>Companies that run our server for us:</strong> <a href="https://supabase.com/privacy">Supabase</a> (database and server) and <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare</a> (catalogue file storage). They may use it only to provide their service to us, and must protect it to at least the standard in this policy.</li>
            <li><strong>The services the app connects to:</strong> the radio stations, embedded players and music databases described above.</li>
            <li><strong>Authorities,</strong> if the law requires it.</li>
            </ul>
            <p>If Mineral is ever transferred to another owner, this policy will continue to apply to information already collected.</p>
            <p>Links to other websites and apps open under their own policies.</p>
          </Block>

          <Block id="retention" title="How long data is kept">
            <Retention />
          </Block>

          <Block id="choices" title="Your choices and deletion">
            <ul>
            <li><strong>Remove saved items</strong> from your crate at any time in the app.</li>
            <li><strong>Remove a music folder</strong> on a Mac from Mineral’s menu bar item. Your files stay where they are.</li>
            <li><strong>Stop syncing</strong> by switching Mineral off in your device’s iCloud settings.</li>
            <li><strong>Delete the iCloud copy</strong> in your device’s iCloud storage settings: find Mineral in the list of apps and delete its data. This removes it from iCloud for all your devices.</li>
            <li><strong>Delete the data on a device</strong> by deleting the app. On a Mac, some files can remain in your user Library folder. Email us and we’ll tell you how to remove them.</li>
            <li><strong>Stop sharing crash reports</strong> in Settings, under Privacy &amp; Security, then Analytics &amp; Improvements.</li>
            <li><strong>Stop sending data</strong> to our server and the other services by no longer using the app.</li>
            </ul>
            <p>You can also ask us what information we hold about you, or ask us to delete it, by <a href={`mailto:${site.supportEmail}`}>email</a>. Because we have no accounts and don’t store names, we often can’t tell which records, if any, came from you. We’ll delete anything we can identify.</p>
          </Block>

          <Block id="rights" title="Your rights">
            <p>Depending on where you live, you may have the right to access, correct, delete or receive a copy of your personal information, or to object to or restrict its use. Email us to use any of these rights. We won’t treat you differently for doing so.</p>
            <h3>Legal basis</h3>
            <p>If you’re in the European Economic Area, the United Kingdom or Switzerland, we process IP addresses and requests on the basis of our legitimate interests in providing the features you ask for and keeping the service secure. You can complain to your local data protection authority.</p>
            <h3>International transfers</h3>
            <p>Our server is in the United States, so your requests are processed there. Cloudflare and the other services in this policy may process data in other countries.</p>
          </Block>

          <Block id="children" title="Children">
            <p>Mineral isn’t directed at children under 13, and we don’t knowingly collect personal information from them. If you believe a child has sent us personal information, email us and we’ll delete it.</p>
          </Block>

          <Block id="changes" title="Changes">
            <p>If we change this policy, we’ll post the new version here with a new date.</p>
          </Block>

          <Block id="contact" title="Contact">
            <p>Kirill Ginko<br /><a href={`mailto:${site.supportEmail}`}>{site.supportEmail}</a></p>
          </Block>
        </div>

        <div className="mt-8 flex justify-between border-t border-ink/15 pt-6 font-mono text-[13px]">
          <Link href="/" className="hover:text-ink/60">
            ← Back to {site.name}
          </Link>
          <span className="text-ink/70">©2026 {site.name}</span>
        </div>
      </article>
    </main>
  );
}

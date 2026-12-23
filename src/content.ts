// Put your own screen recordings in /public/media and point to them here.
// When a path is set, that device plays the video on its screen instead of
// the built-in animated Mineral UI. Export at the screen's aspect ratio:
//   iPhone  ~ 1179 x 2556 (portrait)
//   MacBook ~ 2880 x 1800 (16:10)
export const screenMedia: { phone: string | null; mac: string | null } = {
  phone: null, // e.g. "/media/iphone.mp4"
  mac: null, // e.g. "/media/macbook.mp4"
};

// Radio stations shown in the header's "Playing" pill and on the phone screen.
export const stations: string[] = [
  "NTS",
  "IDA",
  "The Lot Radio",
  "LYL Radio",
  "Radio 80000",
  "Radio Panik",
  "ROVR",
  "n10.as",
  "Dublab",
  "Cashmere Radio",
  "Kiosk Radio",
  "Noods Radio",
  "Radio alHara",
];

/** Station for a counter that may be negative or past the end of the list. */
export const stationAt = (i: number) => stations[((i % stations.length) + stations.length) % stations.length];

export const site = {
  name: "Mineral",
  appStoreUrl: "#",
  macAppStoreUrl: "#",
  // "#" means not ready yet: the page hides those links, and shows "Coming
  // soon" while both store links are "#".
  // supportEmail is also the contact address on the privacy policy page.
  supportEmail: "kirill@kirill.agency",
  // The "Effective" date on /privacy. Change it whenever the policy changes.
  privacyUpdated: "December 22, 2026",
  // The "Effective" date on /terms.
  termsUpdated: "December 22, 2026",
  social: [
    { label: "Instagram", href: "#" },
    { label: "X", href: "#" },
  ],
  resources: [
    { label: "FAQ", href: "#" },
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
    { label: "Release notes", href: "#" },
  ],
};

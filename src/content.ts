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
  "LYLRadio",
  "Radio 8000",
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
  // Placeholders: replace with your real support address and profiles.
  // supportEmail is also the contact address on the privacy policy page.
  supportEmail: "support@example.com",
  // CONFIRM: the "Last updated" date shown on /privacy.
  privacyUpdated: "December 18, 2026",
  social: [
    { label: "Instagram", href: "#" },
    { label: "X", href: "#" },
  ],
  resources: [
    { label: "FAQ", href: "#" },
    { label: "Privacy", href: "/privacy" },
    { label: "Release notes", href: "#" },
  ],
};

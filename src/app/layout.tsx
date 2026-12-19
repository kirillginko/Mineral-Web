import type { Metadata } from "next";
import { Bitcount_Grid_Single, IBM_Plex_Mono, Inter_Tight } from "next/font/google";
import Background from "@/components/Background";
import "./globals.css";

const bitcount = Bitcount_Grid_Single({
  variable: "--font-bitcount",
  subsets: ["latin"],
  axes: ["CRSV", "ELSH", "ELXP", "slnt"],
});

const interTight = Inter_Tight({
  variable: "--font-inter-tight",
  subsets: ["latin"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Mineral — Music for iPhone and Mac",
  description: "Mineral is a music player for iOS and macOS. Clear, quiet, built to last.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${bitcount.variable} ${interTight.variable} ${plexMono.variable} antialiased`}>
      <body>
        <Background />
        {children}
      </body>
    </html>
  );
}

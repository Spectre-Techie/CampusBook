import type { Metadata } from "next";
import { IBM_Plex_Mono, Newsreader, Public_Sans } from "next/font/google";
import "./globals.css";

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
  display: "swap",
});

const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin"],
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: "--font-ibm-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
  ),
  title: {
    default: "CampusBook — Conflict-Free Campus Venue Booking",
    template: "%s · CampusBook",
  },
  description:
    "Centralized venue reservation and facility oversight platform for university student organizations, with database-enforced 15-minute buffers and transparent administrator approvals.",
  openGraph: {
    type: "website",
    siteName: "CampusBook",
    title: "CampusBook — Conflict-Free Campus Venue Booking",
    description:
      "Self-service venue schedules, database-enforced 15-minute transition buffers, and accountable administrator approvals for student organizations.",
  },
  twitter: {
    card: "summary_large_image",
    title: "CampusBook — Conflict-Free Campus Venue Booking",
    description:
      "Self-service venue schedules, database-enforced 15-minute transition buffers, and accountable administrator approvals.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${publicSans.variable} ${ibmPlexMono.variable}`}
    >
      <head>
        {/* App Router root layout replaces pages/_document; display=block prevents raw ligature text flash on Material Symbols */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font, @next/next/google-font-display */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&display=block"
        />
      </head>
      <body className="font-sans">
        {children}
      </body>
    </html>
  );
}

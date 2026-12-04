import type { Metadata } from "next";
import { Jost, Source_Serif_4 } from "next/font/google";
import type { CSSProperties } from "react";

import { brand } from "@/lib/brand";
import { theme } from "@/lib/brand";
import { themeToCssVars } from "@/lib/theme";

import "./globals.css";

const sans = Jost({
  subsets: ["latin"],
  variable: "--font-jost",
  weight: ["400", "500", "600"],
  display: "swap",
});

const serif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brand.name} — ${brand.tagline}`,
    template: `%s — ${brand.name}`,
  },
  description: brand.description,
  openGraph: {
    type: "website",
    locale: "id_ID",
    siteName: brand.name,
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: [
      {
        url: brand.ogImage,
        width: 1200,
        height: 630,
        alt: brand.logo.alt,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: `${brand.name} — ${brand.tagline}`,
    description: brand.description,
    images: [brand.ogImage],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="id"
      className={`${sans.variable} ${serif.variable}`}
      style={themeToCssVars(theme) as CSSProperties}
    >
      <body className="antialiased">{children}</body>
    </html>
  );
}

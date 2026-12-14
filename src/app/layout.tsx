import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Bebas_Neue, Barlow_Condensed, Inter } from "next/font/google";
import { BRAND } from "@/config/site";
import { getSiteUrl } from "@/config/env";
import "./globals.css";

const bebasNeue = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-bebas-neue",
  display: "swap",
});

const barlowCondensed = Barlow_Condensed({
  weight: ["600", "700"],
  subsets: ["latin"],
  variable: "--font-barlow-condensed",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: `${BRAND.name} — ${BRAND.tagline}`,
    template: `%s | ${BRAND.name}`,
  },
  description:
    "BELOKIRI® Official Website — Independent Dark Streetwear E-Commerce, Journal & Creative Community Platform.",
  openGraph: {
    type: "website",
    siteName: BRAND.name,
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Independent Dark Streetwear E-Commerce, Journal & Creative Community Platform.",
  },
  twitter: {
    card: "summary_large_image",
    title: `${BRAND.name} — ${BRAND.tagline}`,
    description:
      "Independent Dark Streetwear E-Commerce, Journal & Creative Community Platform.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  return (
    <html
      lang="en"
      className={`${bebasNeue.variable} ${barlowCondensed.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#080808] text-white selection:bg-[#C92828] selection:text-white">
        {children}
      </body>
    </html>
  );
}

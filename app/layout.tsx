import type { Metadata, Viewport } from "next";
import { site } from "@/lib/content";
import "./globals.css";

const { seo } = site;

export const metadata: Metadata = {
  metadataBase: new URL(seo.url),
  title: seo.title,
  description: seo.description,
  applicationName: "Cauzlab",
  authors: [{ name: site.name, url: seo.url }],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  alternates: { canonical: "/" },
  openGraph: {
    title: seo.title,
    description: seo.description,
    url: "/",
    siteName: "Cauzlab",
    type: "website",
    images: [{ url: seo.ogImage, width: 1200, height: 630, alt: seo.ogImageAlt }]
  },
  twitter: {
    card: "summary_large_image",
    title: seo.title,
    description: seo.description,
    images: [seo.ogImage]
  }
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#eff2e9" },
    { media: "(prefers-color-scheme: dark)", color: "#0e1b1a" }
  ]
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

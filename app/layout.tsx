import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/700.css";
import "./globals.css";
import { birthday } from "@/content/birthday";

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

const title = `Happy ${birthday.age}th birthday, ${birthday.firstName} 💜`;
const description = `A little surprise made just for you, ${birthday.petName}. Open it with the sound on.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title,
  description,
  applicationName: `${birthday.firstName} ${birthday.age}`,
  openGraph: {
    type: "website",
    title,
    description,
    siteName: `For ${birthday.firstName}`,
    locale: "en_GB",
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `Happy birthday ${birthday.firstName}` }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.jpg"],
  },
  appleWebApp: { capable: true, statusBarStyle: "black-translucent", title: `For ${birthday.petName}` },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#1a0b2e",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

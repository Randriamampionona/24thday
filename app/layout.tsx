import type { Metadata, Viewport } from "next";
import "@fontsource-variable/fraunces/full.css";
import "@fontsource-variable/fraunces/full-italic.css";
import "@fontsource/caveat/500.css";
import "@fontsource/caveat/700.css";
import "./globals.css";
import { profile } from "@/content/birthday";

function siteUrl() {
  if (process.env.NEXT_PUBLIC_SITE_URL) return process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.VERCEL_PROJECT_PRODUCTION_URL) return `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`;
  if (process.env.VERCEL_URL) return `https://${process.env.VERCEL_URL}`;
  return "http://localhost:3000";
}

// The link preview is in French, the default language of the experience.
const title = `Joyeux ${profile.age}e anniversaire, ${profile.firstName} 💜`;
const description = `Une petite surprise rien que pour toi, ${profile.petName}. À ouvrir avec le son.`;

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title,
  description,
  applicationName: `${profile.firstName} ${profile.age}`,
  openGraph: {
    type: "website",
    title,
    description,
    siteName: `Pour ${profile.firstName}`,
    locale: "fr_FR",
    alternateLocale: ["en_US"],
    images: [{ url: "/og.jpg", width: 1200, height: 630, alt: `Joyeux anniversaire ${profile.firstName}` }],
  },
  twitter: {
    card: "summary_large_image",
    title,
    description,
    images: ["/og.jpg"],
  },
  appleWebApp: { capable: true, statusBarStyle: "default", title: `Pour ${profile.petName}` },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  themeColor: "#fff6f9",
  colorScheme: "light",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr-FR">
      <body>{children}</body>
    </html>
  );
}

import { publicPath } from "@/lib/site-path";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  Cormorant_Garamond,
  Inter,
  JetBrains_Mono,
  Space_Grotesk,
} from "next/font/google";
import "@/styles/globals.css";
import { SITE_CONFIG } from "@/data/site";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ScrollProgress } from "@/components/animations/ScrollProgress";
import { PointerEffects } from "@/components/animations/PointerEffects";
import { CursorSlicing } from "@/components/animations/CursorSlicing";
import { ThemeTransition } from "@/components/animations/ThemeTransition";
import { ChromaticTransition } from "@/components/animations/ChromaticTransition";
import { PageGlitch } from "@/components/animations/PageGlitch";
import { TextGlitch } from "@/components/animations/TextGlitch";
import { ScrollTyping } from "@/components/animations/ScrollTyping";
import { WelcomeScreen } from "@/components/animations/WelcomeScreen";
import { welcomeStartupScript } from "@/lib/welcome";
import { AutomaticTheme } from "@/components/animations/AutomaticTheme";
import { appearanceStartupScript } from "@/lib/appearance";
import { themeStartupScript } from "@/lib/theme";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  variable: "--font-space-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: SITE_CONFIG.siteUrl ? new URL(SITE_CONFIG.siteUrl) : undefined,
  robots: SITE_CONFIG.siteUrl ? undefined : { index: false, follow: true },
  title: {
    default: SITE_CONFIG.ownerName,
    template: `%s | ${SITE_CONFIG.ownerName}`,
  },
  description: SITE_CONFIG.description,
  icons: { icon: { url: publicPath("/icons/portfolio-favicon.png"), type: "image/png", sizes: "64x64" } },
  openGraph: {
    type: "website",
    title: SITE_CONFIG.ownerName,
    description: SITE_CONFIG.description,
    siteName: SITE_CONFIG.ownerName,
  },
  twitter: {
    card: "summary_large_image",
    title: SITE_CONFIG.ownerName,
    description: SITE_CONFIG.description,
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  const personStructuredData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: SITE_CONFIG.ownerName,
    jobTitle: SITE_CONFIG.role,
    description: SITE_CONFIG.description,
    url: SITE_CONFIG.siteUrl,
    address: {
      "@type": "PostalAddress",
      addressLocality: SITE_CONFIG.location.city,
      addressRegion: SITE_CONFIG.location.region,
      addressCountry: SITE_CONFIG.location.country,
    },
    sameAs: [SITE_CONFIG.social.github.url, SITE_CONFIG.social.linkedin.url],
  };

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable} ${cormorant.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeStartupScript + appearanceStartupScript + welcomeStartupScript }} />
      </head>
      <body className="min-h-screen bg-obsidian text-ivory antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:border focus:border-gold focus:bg-obsidian focus:px-4 focus:py-2 focus:font-mono-label focus:text-xs focus:text-gold"
        >
          Skip to main content
        </a>

        <AutomaticTheme />
        <WelcomeScreen />
        <ScrollProgress />
        <PointerEffects />
        <CursorSlicing />
        <ThemeTransition />
        <ChromaticTransition />
        <TextGlitch />
        <PageGlitch />
        <SiteHeader />

        <main id="main-content" className="min-h-[calc(100vh-12rem)]">
          {children}
        </main>

        <SiteFooter />
        <ScrollTyping />

        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(personStructuredData).replace(/</g, "\\u003c"),
          }}
        />
      </body>
    </html>
  );
}

import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Inter_Tight, IBM_Plex_Mono } from "next/font/google";
import { Providers } from "@/components/providers";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { ScrollReset } from "@/components/layout/scroll-reset";
import { JsonLd } from "@/components/json-ld";
import { SITE, absoluteUrl } from "@/lib/site";
import "./globals.css";

// Inter Tight: one clean grotesk for headlines, figures and text; tight tracking on the big sizes.
const interTight = Inter_Tight({ variable: "--font-inter-tight", subsets: ["latin"], style: ["normal", "italic"], display: "swap" });
// Numbers and metadata: loaded on demand rather than preloaded.
const mono = IBM_Plex_Mono({ variable: "--font-plex-mono", subsets: ["latin"], weight: ["400", "500"], display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: { default: SITE.title, template: "%s · Gatoterra" },
  description: SITE.description,
  applicationName: SITE.name,
  authors: [{ name: SITE.author, url: "https://github.com/devrafcks" }],
  creator: SITE.author,
  keywords: ["observatório ambiental", "desmatamento", "queimadas", "focos de calor", "biomas", "MapBiomas", "INPE", "dados abertos", "Amazônia", "Cerrado"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: SITE.locale,
    url: SITE.url,
    siteName: SITE.name,
    title: SITE.title,
    description: SITE.description,
    images: [{ url: "/og/default.png", width: 1200, height: 630, alt: SITE.title }],
  },
  twitter: { card: "summary_large_image", title: SITE.title, description: SITE.description, images: ["/og/default.png"] },
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large" } },
  category: "science",
  formatDetection: { telephone: false, address: false, email: false },
};

export const viewport: Viewport = {
  themeColor: "#14231a",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" suppressHydrationWarning className={`${interTight.variable} ${mono.variable} antialiased`}>
      <body>
        {/* The SeeB accessibility widget filters #seeb-content-wrapper. Rendering it here stops the widget from creating its own and moving React-owned nodes. */}
        <div id="seeb-content-wrapper" className="flex min-h-dvh flex-col">
          <a
            href="#conteudo"
            className="sr-only z-50 rounded-full bg-folha px-4 py-2 text-primary-foreground focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
          >
            Pular para o conteúdo
          </a>
          <Providers>
            <ScrollReset />
            <SiteHeader />
            <main id="conteudo" className="sheet flex-1">
              {children}
            </main>
            <SiteFooter />
          </Providers>
          <JsonLd
            data={{
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: SITE.name,
              alternateName: SITE.wordmark,
              url: SITE.url,
              description: SITE.description,
              inLanguage: "pt-BR",
              publisher: {
                "@type": "Organization",
                name: SITE.name,
                url: SITE.url,
                logo: absoluteUrl("/brand/gatoterra-mark.png"),
                sameAs: [SITE.repo],
                parentOrganization: { "@type": "Organization", name: SITE.lab.name, url: SITE.lab.url },
              },
            }}
          />
        </div>
        {/* SeeB: bottom-right on wide screens, middle of the right edge on phones, unless the visitor already chose. */}
        <Script id="seeb-widget" strategy="afterInteractive">
          {`try{if(!localStorage.getItem("seeb.settings"))localStorage.setItem("seeb.settings",JSON.stringify({widgetPositionPreset:matchMedia("(min-width:1024px)").matches?"bottom-right":"right-center"}))}catch(e){}var s=document.createElement("script");s.src="https://seeb-widget.pages.dev/widget.js";s.defer=true;document.body.appendChild(s);`}
        </Script>
      </body>
    </html>
  );
}

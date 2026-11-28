import type { Metadata, Viewport } from "next";
import { Newsreader, Caveat, JetBrains_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import { site } from "@/lib/site";
import { SiteHeader } from "@/components/site-header";
import { OwnerState } from "@/components/owner/owner-state";
import { SiteFooter } from "@/components/site-footer";
import { Lightbox } from "@/components/ui/lightbox";
import { Analytics } from "@/components/analytics";

const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-newsreader",
});
const hand = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-caveat",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: `${site.wordmark} — ${site.tagline}`, template: `%s — ${site.wordmark}` },
  description: site.description,
  applicationName: site.wordmark,
  authors: [{ name: site.author }],
  creator: site.author,
  alternates: {
    canonical: "/",
    types: { "application/rss+xml": [{ url: "/rss.xml", title: `${site.name} — writing` }] },
  },
  openGraph: {
    type: "website",
    siteName: site.name,
    title: site.title,
    description: site.description,
    url: site.url,
    locale: "en_US",
  },
  twitter: { card: "summary_large_image", title: site.title, description: site.description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#fcfbf8" },
    { media: "(prefers-color-scheme: dark)", color: "#1b1c1a" },
  ],
  colorScheme: "light dark",
};

// Runs before paint — flags JS availability and sets the theme to avoid a flash.
const themeScript = `
(function(){try{
  document.documentElement.classList.add('js');
  var s = localStorage.getItem('theme');
  var m = window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (s === 'dark' || (!s && m)) document.documentElement.classList.add('dark');
  document.addEventListener('click', function(e){
    var t = e.target;
    if (!t || !t.closest) return;
    if (!t.closest('[data-theme-toggle]')) return;
    var dark = document.documentElement.classList.toggle('dark');
    try { localStorage.setItem('theme', dark ? 'dark' : 'light'); } catch (err) {}
  });
}catch(e){}})();
`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${serif.variable} ${hand.variable} ${mono.variable}`}>
      <head>
        <Script id="theme-init" strategy="beforeInteractive" dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:border focus:border-border focus:bg-card focus:px-3 focus:py-2 focus:text-sm"
        >
          skip to content
        </a>
        <OwnerState>
          <div id="top" className="mx-auto flex min-h-dvh max-w-3xl flex-col px-5 sm:px-8">
            <SiteHeader />
            <main id="main" className="flex-1">
              {children}
            </main>
            <SiteFooter />
          </div>
        </OwnerState>
        <Lightbox />
        <Analytics />
      </body>
    </html>
  );
}

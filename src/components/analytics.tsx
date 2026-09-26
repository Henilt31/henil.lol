import Script from "next/script";

/**
 * Privacy-friendly Umami analytics.
 * Renders nothing unless BOTH env vars are set, so it's trivially disabled:
 *   NEXT_PUBLIC_UMAMI_SRC          e.g. https://cloud.umami.is/script.js
 *   NEXT_PUBLIC_UMAMI_WEBSITE_ID   your website id (uuid)
 */
export function Analytics() {
  const src = process.env.NEXT_PUBLIC_UMAMI_SRC;
  const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID;
  if (!src || !websiteId) return null;
  return <Script src={src} data-website-id={websiteId} strategy="afterInteractive" defer />;
}

import { ImageResponse } from "next/og";
import { getPostBySlug, getSlugs } from "@/lib/content";
import { site } from "@/lib/site";

export const alt = `A note from ${site.wordmark}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return getSlugs().map((slug) => ({ slug }));
}

/** An 8-spoke mark drawn from rotated bars (Satori renders ✳ as a color emoji). */
function Asterisk({ s = 28, bar = 3.6, color = "#a6c5eb" }: { s?: number; bar?: number; color?: string }) {
  return (
    <div style={{ position: "relative", display: "flex", width: s, height: s }}>
      {[0, 45, 90, 135].map((angle) => (
        <div
          key={angle}
          style={{
            position: "absolute",
            top: (s - bar) / 2,
            left: 0,
            width: s,
            height: bar,
            borderRadius: bar,
            background: color,
            transform: `rotate(${angle}deg)`,
          }}
        />
      ))}
    </div>
  );
}

export default async function OgImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  const title = post?.title ?? site.wordmark;
  const category = post?.category ?? "notes";
  const date = post
    ? new Date(post.date).toLocaleDateString("en-US", { month: "long", year: "numeric" }).toLowerCase()
    : "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px",
          background: "linear-gradient(135deg, #16170f 0%, #1b1c1a 55%, #2a2e28 130%)",
          color: "#e7e6db",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 30, letterSpacing: 4 }}>
          <Asterisk />
          <span style={{ opacity: 0.9 }}>{site.wordmark}</span>
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 40 ? 66 : 82,
            lineHeight: 1.08,
            fontWeight: 500,
            letterSpacing: -1.5,
            maxWidth: 980,
          }}
        >
          {title}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", fontSize: 28, opacity: 0.8 }}>
          <span>{category}</span>
          <span>{date}</span>
        </div>
      </div>
    ),
    { ...size },
  );
}

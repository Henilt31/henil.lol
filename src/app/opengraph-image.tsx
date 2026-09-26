import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = `${site.wordmark} — ${site.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** An 8-spoke mark drawn from rotated bars (Satori renders ✳ as a color emoji). */
function Asterisk({ s = 30, bar = 4, color = "#a6c5eb" }: { s?: number; bar?: number; color?: string }) {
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

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          gap: 24,
          padding: "80px",
          background: "linear-gradient(135deg, #16170f 0%, #1b1c1a 55%, #2a2e28 130%)",
          color: "#e7e6db",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 34, letterSpacing: 4 }}>
          <Asterisk />
          <span>{site.wordmark}</span>
        </div>
        <div style={{ display: "flex", fontSize: 60, lineHeight: 1.1, fontWeight: 500, maxWidth: 900, letterSpacing: -1 }}>
          {site.tagline}
        </div>
        <div style={{ display: "flex", fontSize: 28, opacity: 0.75 }}>{site.role}</div>
      </div>
    ),
    { ...size },
  );
}

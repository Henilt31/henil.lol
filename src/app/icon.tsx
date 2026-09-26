import { ImageResponse } from "next/og";

export const size = { width: 32, height: 32 };
export const contentType = "image/png";

// Drawn as rotated bars rather than the ✳ character, because Satori renders
// that glyph as a color emoji (green square) and ignores `color`.
export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "#1b1c1a",
          borderRadius: 8,
        }}
      >
        {[0, 45, 90, 135].map((angle) => (
          <div
            key={angle}
            style={{
              position: "absolute",
              width: 18,
              height: 2.6,
              borderRadius: 2,
              background: "#a6c5eb",
              transform: `rotate(${angle}deg)`,
            }}
          />
        ))}
      </div>
    ),
    { ...size },
  );
}

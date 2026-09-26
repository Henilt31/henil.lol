// Generates original, abstract "photograph" placeholders for the journal.
// These are procedurally-generated art (gradients + film grain + soft shapes).
// Replace them with real photographs anytime by dropping files into /public/images.
import sharp from "sharp";
import { mkdirSync } from "node:fs";
import path from "node:path";

const OUT = path.join(process.cwd(), "public", "images");
mkdirSync(OUT, { recursive: true });

// Warm, editorial, filmic palettes (cool blues + warm ochres/dusk tones).
const PALETTES = {
  dusk:    ["#2b3a5b", "#6d5a7e", "#c98a63", "#eac89f"],
  paper:   ["#e9dfc9", "#d8c7a6", "#b7a380", "#8a7a5c"],
  ink:     ["#101826", "#22304a", "#3d5375", "#7d93b8"],
  forest:  ["#1c2b24", "#33473a", "#6f7f5c", "#c3b789"],
  ember:   ["#241814", "#5b3320", "#a85a33", "#e0a86a"],
  night:   ["#0d1120", "#1c2740", "#38507e", "#95a7c9"],
  clay:    ["#3a2a24", "#77503c", "#b07a55", "#dcae82"],
  sea:     ["#12252e", "#1f4650", "#3f7d80", "#9ec7b8"],
};

function grad(w, h, colors, angle = 135, comp = "linear") {
  const rad = (angle * Math.PI) / 180;
  const x2 = (Math.cos(rad) * 0.5 + 0.5).toFixed(3);
  const y2 = (Math.sin(rad) * 0.5 + 0.5).toFixed(3);
  const stops = colors
    .map((c, i) => `<stop offset="${((i / (colors.length - 1)) * 100).toFixed(1)}%" stop-color="${c}"/>`)
    .join("");
  const def =
    comp === "radial"
      ? `<radialGradient id="g" cx="35%" cy="30%" r="90%">${stops}</radialGradient>`
      : `<linearGradient id="g" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops}</linearGradient>`;
  // A soft light source (sun/moon) + a faint horizon line for a photographic hint.
  const orbX = 0.28 * w, orbY = 0.26 * h, orbR = Math.min(w, h) * 0.14;
  const horizon = 0.62 * h;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">
    <defs>${def}
      <radialGradient id="orb" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="#ffffff" stop-opacity="0.55"/>
        <stop offset="60%" stop-color="#ffffff" stop-opacity="0.10"/>
        <stop offset="100%" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="vig" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="#000000" stop-opacity="0.18"/>
        <stop offset="45%" stop-color="#000000" stop-opacity="0"/>
        <stop offset="100%" stop-color="#000000" stop-opacity="0.28"/>
      </linearGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#g)"/>
    <circle cx="${orbX}" cy="${orbY}" r="${orbR}" fill="url(#orb)"/>
    <rect x="0" y="${horizon}" width="${w}" height="1.5" fill="#ffffff" opacity="0.06"/>
    <rect width="${w}" height="${h}" fill="url(#vig)"/>
  </svg>`;
}

// Filmic grain as an RGBA noise layer composited with soft-light.
async function grain(w, h, strength = 26) {
  const channels = 4;
  const buf = Buffer.allocUnsafe(w * h * channels);
  for (let i = 0; i < w * h; i++) {
    const v = 110 + Math.floor(Math.random() * 40);
    const o = i * channels;
    buf[o] = v; buf[o + 1] = v; buf[o + 2] = v; buf[o + 3] = strength;
  }
  return sharp(buf, { raw: { width: w, height: h, channels } }).png().toBuffer();
}

async function make(name, w, h, paletteKey, angle = 135, comp = "linear") {
  const svg = Buffer.from(grad(w, h, PALETTES[paletteKey], angle, comp));
  const base = await sharp(svg).png().toBuffer();
  const noise = await grain(w, h);
  await sharp(base)
    .composite([{ input: noise, blend: "soft-light" }])
    .webp({ quality: 82 })
    .toFile(path.join(OUT, `${name}.webp`));
  console.log("✓", name, `${w}x${h}`, paletteKey);
}

const L = [1600, 1067]; // landscape 3:2
const P = [1067, 1600]; // portrait 2:3
const S = [1200, 1200]; // square
const W = [1600, 900];  // wide 16:9

const jobs = [
  ["welcome-desk", ...W, "dusk", 120],
  ["welcome-window", ...P, "paper", 160],
  ["local-ai-terminal", ...L, "ink", 110],
  ["local-ai-setup", ...L, "night", 200, "radial"],
  ["local-ai-notes", ...S, "sea", 135],
  ["vadodara-street", ...L, "ember", 90],
  ["vadodara-sky", ...W, "dusk", 200],
  ["vadodara-tea", ...S, "clay", 135],
  ["weekend-code", ...P, "forest", 160],
  ["weekend-desk", ...L, "ink", 130],
  ["weekend-break", ...S, "sea", 210, "radial"],
  ["month-desk", ...L, "clay", 120],
  ["month-walk", ...W, "forest", 200],
  ["scratch-01", ...S, "night", 135],
  ["scratch-02", ...S, "ember", 160],
  ["about-portrait", ...P, "dusk", 150, "radial"],
  ["og-texture", 1200, 630, "ink", 120],
];

for (const [name, w, h, key, angle, comp] of jobs) {
  await make(name, w, h, key, angle, comp);
}
console.log("Done:", jobs.length, "images");

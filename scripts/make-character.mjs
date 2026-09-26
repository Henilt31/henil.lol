import sharp from "sharp";

// Source: a two-up light/dark illustration (696x461) with a "good evening."
// thought bubble baked in. We crop the bubble off each side (our greeting
// bubble is rendered live in React) and lift each drawing off its ground:
//   • character-clean.png — light side: white paper -> transparent, dark ink kept
//   • character-dark.png  — dark side:  the illustration sits on a near-uniform
//     charcoal ground. The black hoodie/hair are DARKER than that ground, so a
//     luminance key (keep-light / drop-dark) erased the hoodie and left only a
//     faint outline. Instead we key by COLOR DISTANCE from the sampled ground:
//     only pixels close to the charcoal are dropped, so the whole shaded drawing
//     (hoodie, hair, grey laptop, white mug, halftone dots) stays intact and
//     reads against the matching charcoal page background.
const SRC = "assets/character-source.png";
const LIGHT = { left: 18, top: 176, width: 312, height: 262 };
const DARK = { left: 360, top: 176, width: 312, height: 262 };

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
// smoothstep between two edges -> 0..1
function smooth(x, lo, hi) {
  const t = clamp((x - lo) / (hi - lo), 0, 1);
  return t * t * (3 - 2 * t);
}

async function build(crop, mode, out) {
  const { data, info } = await sharp(SRC)
    .extract(crop)
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;
  const rgba = Buffer.alloc(width * height * 4);

  // Dark: sample the charcoal ground from the four corners so the key adapts to
  // the exact source tone rather than a hard-coded guess.
  let bg = [0, 0, 0];
  if (mode === "dark") {
    const at = (x, y) => {
      const i = (y * width + x) * channels;
      return [data[i], data[i + 1], data[i + 2]];
    };
    const corners = [at(1, 1), at(width - 2, 1), at(1, height - 2), at(width - 2, height - 2)];
    bg = [0, 1, 2].map((c) => Math.round(corners.reduce((s, p) => s + p[c], 0) / corners.length));
  }

  for (let i = 0; i < width * height; i++) {
    const r = data[i * channels];
    const g = data[i * channels + 1];
    const b = data[i * channels + 2];
    let a;
    if (mode === "light") {
      // keep the dark ink, drop the white paper.
      const L = Math.round(0.299 * r + 0.587 * g + 0.114 * b);
      a = 255 - L;
    } else {
      // drop the charcoal ground by colour distance; keep the drawing (darks
      // and lights alike). Transparent areas reveal the identical charcoal page.
      const d = Math.sqrt((r - bg[0]) ** 2 + (g - bg[1]) ** 2 + (b - bg[2]) ** 2);
      a = Math.round(smooth(d, 3, 14) * 255);
    }
    rgba[i * 4 + 0] = r;
    rgba[i * 4 + 1] = g;
    rgba[i * 4 + 2] = b;
    rgba[i * 4 + 3] = a;
  }
  await sharp(rgba, { raw: { width, height, channels: 4 } }).png().toFile(out);
  console.log(`wrote ${out} (${width}x${height}, ${mode}${mode === "dark" ? `, ground rgb(${bg})` : ""})`);
}

await build(LIGHT, "light", "public/images/character-clean.png");
await build(DARK, "dark", "public/images/character-dark.png");

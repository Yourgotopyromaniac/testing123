// Turns the raw lifted artwork in docs/assets/ into the optimized assets the
// landing page renders — hero layers, strategy silhouettes and the map
// (docs/design-requirements.md §10).
//
// The one non-obvious step: `peaks_FRONT.webp` ships with an OPAQUE WHITE sky
// and its transparency in a separate luminance mask, `peaks_FRONT_alpha.webp`
// (the reference site is WebGL and samples the two as textures). Dropped into
// the DOM as-is, that white box paints a hard horizontal edge across the hero.
// We join the mask in as a real alpha channel so the layer composites in CSS.
//
// `peaks_MIDDLE.webp` and `cloud.webp` already carry alpha — re-encode only.
// `peaks_FRONT_bump.webp` is a WebGL displacement map with no DOM equivalent;
// intentionally unused.
//
// The four strategy silhouettes (§4.4) have the same problem in a different
// form: they are dark plant forms sitting on a flat #D5D5D5 field, no alpha.
// `mix-blend-mode: darken` hides that field against the grey bands but not
// against paper, where it would paint a visible grey rectangle — so we
// unmultiply it into a real alpha channel instead.
//
// The map arrives as a 1.9MB inline SVG pasted out of devtools (743KB even
// gzipped) — far too heavy to ship for a decorative backdrop that fades in.
// It is 265 flat #E5E5E5 paths behind a radial-gradient alpha mask, so it
// rasterises almost losslessly: ~40KB of WebP with the vignette already baked
// in. The reference's own red markers are separate overlay SVGs of textured
// splatter, ~180KB between them; §4.5 allows pinning our own dots instead, so
// they are dropped.
//
//   node scripts/prepare-assets.mjs

import { existsSync } from "node:fs";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, "../../../docs/assets");
const OUT = path.resolve(here, "../public/hero");
const OUT_STRATEGY = path.resolve(here, "../public/strategy");
const OUT_MAP = path.resolve(here, "../public/map");
const OUT_TEAM = path.resolve(here, "../public/team");
const OUT_APP = path.resolve(here, "../public/app");

// The four portraits arrive at 0.67, 0.70, 0.75 and 1.18 — the last one is
// landscape. Normalising them to one portrait ratio here means the grid's
// object-cover is a no-op crop and every card renders identically, and it lets
// sharp pick the crop window by salience rather than blindly taking the centre,
// which is what a landscape source into a tall box would otherwise do.
// 0.861 — matches the card's image box exactly (a 0.62 card, image occupying
// the lower 72%), so the browser's object-cover is a no-op and the alignment
// computed here is the alignment that renders.
const PORTRAIT = { width: 880, height: 1022 };
const MAP_SNIPPET = path.resolve(
  here,
  "../../../docs/assets/inspect-snippets/map.html",
);

// Every landscape layer is a registered frame of the same canvas — the hero
// relies on this to stack them as plain full-bleed object-cover images.
const CANVAS = { width: 3200, height: 1282 };

const src = (f) => path.join(SRC, f);
const out = (f) => path.join(OUT, f);

async function alphaFromMask(rgbFile, maskFile, outFile) {
  const { width, height } = CANVAS;

  const rgb = await sharp(src(rgbFile))
    .resize(width, height, { fit: "fill" })
    .removeAlpha()
    .raw()
    .toBuffer();

  // The mask is a plain B/W image: white = mountain, black = sky.
  const mask = await sharp(src(maskFile))
    .resize(width, height, { fit: "fill" })
    .greyscale()
    .raw()
    .toBuffer();

  // Interleave by hand. `joinChannel` appends a 4th band without marking the
  // colourspace as having alpha, so the encoder silently discards it.
  const rgba = Buffer.allocUnsafe(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    rgba[p * 4] = rgb[p * 3];
    rgba[p * 4 + 1] = rgb[p * 3 + 1];
    rgba[p * 4 + 2] = rgb[p * 3 + 2];
    rgba[p * 4 + 3] = mask[p];
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 86, alphaQuality: 92, effort: 5 })
    .toFile(out(outFile));
}

async function reencode(file, outFile, opts = {}) {
  await sharp(src(file))
    .webp({ quality: 86, alphaQuality: 92, effort: 5, ...opts })
    .toFile(out(outFile));
}

/**
 * Turn a dark subject on a flat light field into straight alpha.
 *
 * Each pixel is ink at some coverage `a` over the field: p = a·ink + (1−a)·FIELD.
 * That's underdetermined, so we pin ink to black, which gives a = (FIELD−p)/FIELD
 * and reproduces the source exactly when composited back over FIELD — while
 * still behaving over any other background.
 */
async function alphaFromField(file, outFile, field = 213) {
  const { data, info } = await sharp(src(file))
    .removeAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width, height, channels } = info;

  const rgba = Buffer.allocUnsafe(width * height * 4);
  for (let p = 0; p < width * height; p++) {
    const i = p * channels;
    const luma = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const a = Math.max(0, Math.min(1, (field - luma) / field));
    rgba[p * 4] = 0;
    rgba[p * 4 + 1] = 0;
    rgba[p * 4 + 2] = 0;
    rgba[p * 4 + 3] = Math.round(a * 255);
  }

  await sharp(rgba, { raw: { width, height, channels: 4 } })
    .webp({ quality: 82, alphaQuality: 92, effort: 5 })
    .toFile(path.join(OUT_STRATEGY, outFile));
}

/**
 * Pull the map body out of the pasted devtools snippet and rasterise it.
 *
 * Only the first <svg> is the map itself; the ones after it are the reference's
 * per-office marker overlays, which we don't use. The noise filter goes too —
 * librsvg won't reproduce it and §8 rules out SVG filters anyway.
 */
async function buildMap() {
  const raw = await readFile(MAP_SNIPPET, "utf8");
  const svg = raw
    .slice(raw.indexOf("<svg"), raw.indexOf("</svg>") + 6)
    .replace(/\sfilter="url\(#filter0_n_[^"]*\)"/g, "");

  await sharp(Buffer.from(svg), { density: 96 })
    .resize(2000)
    .webp({ quality: 88, alphaQuality: 90, effort: 5 })
    .toFile(path.join(OUT_MAP, "europe.webp"));
}

/**
 * Align the portraits on the subject, not on the frame.
 *
 * They are cut-outs, so alpha gives the subject's exact bounds — no guessing
 * and no face detection needed. Crop to that box first (top = crown of the
 * head, and every subject already runs to the bottom edge of its own frame),
 * then cover into the target. The result is that all four heads land on the
 * same line and all four are centred on the subject rather than on the image.
 *
 * `attention` did neither: it picks the most salient region per image, which is
 * a different crop window each time — heads ended up at four different heights
 * and the landscape source sat off-centre.
 *
 * Gravity is `north`: for the tall sources cover trims the bottom (waist),
 * never the head; for the landscape one it trims the sides, centred.
 */
async function buildPortrait(file, outFile) {
  const src = path.resolve(SRC, "team", file);
  const { data, info } = await sharp(src)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const { width: W, height: H, channels: C } = info;

  let x0 = W,
    x1 = -1,
    y0 = H;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      if (data[(y * W + x) * C + 3] > 40) {
        if (x < x0) x0 = x;
        if (x > x1) x1 = x;
        if (y < y0) y0 = y;
      }
    }
  }

  await sharp(src)
    .extract({ left: x0, top: y0, width: x1 - x0 + 1, height: H - y0 })
    .resize({ ...PORTRAIT, fit: "cover", position: "top" })
    .grayscale()
    .webp({ quality: 84, alphaQuality: 90, effort: 5 })
    .toFile(path.join(OUT_TEAM, outFile));

  return { x0, x1, y0, w: x1 - x0 + 1, h: H - y0 };
}

await mkdir(OUT, { recursive: true });
await mkdir(OUT_STRATEGY, { recursive: true });
await mkdir(OUT_MAP, { recursive: true });
await mkdir(OUT_TEAM, { recursive: true });
await mkdir(OUT_APP, { recursive: true });

// The app background is a single 329KB path of wireframe mesh. Rasterising is
// worse on both counts — 161KB of WebP at 1600px AND aliasing on 1px lines — so
// it ships as SVG, copied verbatim.
//
// It is NOT worth trimming coordinate precision with a regex. The obvious one,
// /-?\d+\.\d+/g, reads the compact pair ".137.137" as the single number
// 137.137, rounds it to 137.1 and writes back ".137.1" — quietly deleting an
// argument from every elliptical arc in the file. A malformed arc kills the
// whole `d`, so the mesh rendered as a blank rectangle. Doing this safely means
// tokenising path data properly, and it buys ~45KB. Not the trade.
{
  const raw = await readFile(path.resolve(SRC, "app-bg.svg"), "utf8");
  await writeFile(path.join(OUT_APP, "bg.svg"), raw, "utf8");
  console.log(`app/bg.svg`.padEnd(30) + ` ${(raw.length / 1024) | 0}KB`);
}

await alphaFromMask("peaks_FRONT.webp", "peaks_FRONT_alpha.webp", "peaks-front.webp");
await reencode("peaks_MIDDLE.webp", "peaks-middle.webp");
await reencode("background.webp", "background.webp");
await reencode("cloud.webp", "cloud.webp");

for (const [file, name] of [
  ["dried_flower.webp", "dried-flower.webp"],
  ["dandelion.webp", "dandelion.webp"],
  ["seed_head.webp", "seed-head.webp"],
  ["thistle.webp", "thistle.webp"],
]) {
  await alphaFromField(file, name);
}

for (const f of ["peaks-front.webp", "peaks-middle.webp", "background.webp", "cloud.webp"]) {
  const m = await sharp(out(f)).metadata();
  console.log(
    `hero/${f.padEnd(20)} ${m.width}x${m.height}  alpha=${!!m.hasAlpha}  ${(m.size / 1024) | 0}KB`,
  );
}
for (const f of ["dried-flower.webp", "dandelion.webp", "seed-head.webp", "thistle.webp"]) {
  const m = await sharp(path.join(OUT_STRATEGY, f)).metadata();
  console.log(
    `strategy/${f.padEnd(16)} ${m.width}x${m.height}  alpha=${!!m.hasAlpha}  ${(m.size / 1024) | 0}KB`,
  );
}

// The portraits are the one input that gets replaced by hand, so the raw
// sources may simply not be here — public/team is then already final. Skip
// rather than throw: this step sits in the middle of the run, and an
// exception here took the map step down with it.
if (existsSync(path.join(SRC, "team"))) {
  for (let i = 1; i <= 4; i++) {
    const b = await buildPortrait(`member-${i}.png`, `member-${i}.webp`);
    console.log(`  member-${i} subject bbox ${b.w}x${b.h} at ${b.x0},${b.y0}  aspect=${(b.w/b.h).toFixed(2)}`);
  }
  for (let i = 1; i <= 4; i++) {
    const m = await sharp(path.join(OUT_TEAM, `member-${i}.webp`)).metadata();
    console.log(
      `team/member-${i}.webp`.padEnd(30) +
        ` ${m.width}x${m.height}  ${(m.size / 1024) | 0}KB`,
    );
  }
} else {
  console.log(`team/`.padEnd(30) + ` skipped — no ${path.join(SRC, "team")}`);
}

// Same story as the portraits — the snippet is hand-pasted reference material
// that may not be checked out.
if (existsSync(MAP_SNIPPET)) {
  await buildMap();
  const m = await sharp(path.join(OUT_MAP, "europe.webp")).metadata();
  console.log(
    `map/${"europe.webp".padEnd(21)} ${m.width}x${m.height}  alpha=${!!m.hasAlpha}  ${(m.size / 1024) | 0}KB`,
  );
} else {
  console.log(`map/`.padEnd(30) + ` skipped — no ${MAP_SNIPPET}`);
}

// Generates src/components/glyph-paths.ts from the four lifted identity SVGs
// in docs/assets/ (docs/design-requirements.md §4.4).
//
//   node scripts/build-glyphs.mjs
//
// Why this exists. The assets are wildly mismatched as morph keyframes:
//
//   private-equity   7 / 7 commands        0 cubic segments
//   direct-lending   4 / 5 / 4 / 6         0
//   fund-of-funds    11 / 11               8      <- the only curved one
//   fund-financing   4 / 4                 0
//
// Handed to MorphSVG as-is, morphing a 4-command pentagon into an 11-command,
// 8-cubic semicircle forces it to invent points, and it places them along the
// straight edges with collinear handles. The in-between frames are therefore a
// faceted polygon impersonating a circle — visibly low-poly. §4.4 says to
// "draw keyframe paths with matched point counts"; this is that step.
//
// Every path is resampled to exactly POINTS anchors, corner-preserving (all
// original vertices are kept, the remainder distributed along edges by length),
// with a common winding direction and a start point at the same angular
// position. Matched counts in matched order means MorphSVG interpolates
// one-to-one and never has to guess.

import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.resolve(here, "../../../docs/assets");
const OUT = path.resolve(here, "../src/components/glyph-paths.ts");

/** Anchors per path. A 160-unit circle at this count has ~0.2px of sagitta at
 *  render size — smooth to the eye, and cheap enough to morph four at a time. */
const POINTS = 80;
/** Flattening resolution for cubic segments before resampling. */
const CURVE_STEPS = 48;

const IDENTITIES = [
  { file: "private-equity.svg", name: "SLABS" },
  { file: "direct-lending.svg", name: "BLOCKS" },
  { file: "fund-of-funds.svg", name: "SEGMENTS" },
  { file: "fund-financing.svg", name: "PENTAGONS" },
];

/** Flatten one absolute-command path into a closed polyline, flagging which
 *  points came from the source (corners) versus curve sampling. */
function flatten(d) {
  const tokens = d.match(/[MLHVCZ][^MLHVCZ]*/gi) ?? [];
  const pts = [];
  const corner = [];
  let x = 0;
  let y = 0;

  const push = (px, py, isCorner) => {
    const last = pts[pts.length - 1];
    if (last && Math.hypot(last[0] - px, last[1] - py) < 1e-6) {
      if (isCorner) corner[corner.length - 1] = true;
      return;
    }
    pts.push([px, py]);
    corner.push(isCorner);
  };

  for (const t of tokens) {
    const cmd = t[0].toUpperCase();
    const n = (t.slice(1).match(/-?\d*\.?\d+(?:e[-+]?\d+)?/gi) ?? []).map(Number);

    if (cmd === "M") {
      x = n[0];
      y = n[1];
      push(x, y, true);
    } else if (cmd === "L") {
      for (let i = 0; i + 1 < n.length; i += 2) {
        x = n[i];
        y = n[i + 1];
        push(x, y, true);
      }
    } else if (cmd === "H") {
      for (const v of n) {
        x = v;
        push(x, y, true);
      }
    } else if (cmd === "V") {
      for (const v of n) {
        y = v;
        push(x, y, true);
      }
    } else if (cmd === "C") {
      for (let i = 0; i + 5 < n.length; i += 6) {
        const [x1, y1, x2, y2, x3, y3] = n.slice(i, i + 6);
        const x0 = x;
        const y0 = y;
        for (let s = 1; s <= CURVE_STEPS; s++) {
          const u = s / CURVE_STEPS;
          const m = 1 - u;
          const px =
            m * m * m * x0 + 3 * m * m * u * x1 + 3 * m * u * u * x2 + u * u * u * x3;
          const py =
            m * m * m * y0 + 3 * m * m * u * y1 + 3 * m * u * u * y2 + u * u * u * y3;
          // Only the curve's own endpoint counts as a corner to preserve.
          push(px, py, s === CURVE_STEPS);
        }
        x = x3;
        y = y3;
      }
    }
    // Z needs nothing: the polyline is treated as closed throughout.
  }

  // Drop a duplicated closing point if present.
  if (pts.length > 1) {
    const a = pts[0];
    const b = pts[pts.length - 1];
    if (Math.hypot(a[0] - b[0], a[1] - b[1]) < 1e-6) {
      pts.pop();
      corner.pop();
    }
  }
  return { pts, corner };
}

const signedArea = (pts) => {
  let a = 0;
  for (let i = 0; i < pts.length; i++) {
    const [x1, y1] = pts[i];
    const [x2, y2] = pts[(i + 1) % pts.length];
    a += x1 * y2 - x2 * y1;
  }
  return a / 2;
};

const centroid = (pts) => {
  let cx = 0;
  let cy = 0;
  for (const [x, y] of pts) {
    cx += x;
    cy += y;
  }
  return [cx / pts.length, cy / pts.length];
};

/** Resample a closed polyline to exactly `total` points, keeping every corner
 *  and distributing the rest along edges in proportion to their length. */
function resample(pts, corner, total) {
  const idx = corner.map((c, i) => (c ? i : -1)).filter((i) => i >= 0);
  const anchors = idx.length ? idx : [0];
  if (anchors.length > total) {
    throw new Error(`more corners (${anchors.length}) than target points (${total})`);
  }

  // Edge = corner i -> corner i+1, walking the polyline between them.
  const edges = anchors.map((start, i) => {
    const end = anchors[(i + 1) % anchors.length];
    const walk = [];
    let k = start;
    do {
      walk.push(pts[k]);
      k = (k + 1) % pts.length;
    } while (k !== end);
    walk.push(pts[end]);
    let len = 0;
    for (let j = 1; j < walk.length; j++) {
      len += Math.hypot(walk[j][0] - walk[j - 1][0], walk[j][1] - walk[j - 1][1]);
    }
    return { walk, len };
  });

  const totalLen = edges.reduce((s, e) => s + e.len, 0) || 1;
  const spare = total - anchors.length;

  // Largest-remainder apportionment, so the counts sum to `spare` exactly.
  const exact = edges.map((e) => (e.len / totalLen) * spare);
  const extra = exact.map(Math.floor);
  let used = extra.reduce((s, v) => s + v, 0);
  const order = exact
    .map((v, i) => ({ i, frac: v - Math.floor(v) }))
    .sort((a, b) => b.frac - a.frac);
  for (let k = 0; used < spare; k++, used++) extra[order[k % order.length].i]++;

  const out = [];
  edges.forEach((e, i) => {
    out.push(e.walk[0]); // the corner itself
    const n = extra[i];
    if (!n) return;
    // Cumulative length along this edge, so inserts are evenly spaced by arc.
    const cum = [0];
    for (let j = 1; j < e.walk.length; j++) {
      cum.push(
        cum[j - 1] +
          Math.hypot(e.walk[j][0] - e.walk[j - 1][0], e.walk[j][1] - e.walk[j - 1][1]),
      );
    }
    for (let s = 1; s <= n; s++) {
      const target = (e.len * s) / (n + 1);
      let j = 1;
      while (j < cum.length - 1 && cum[j] < target) j++;
      const span = cum[j] - cum[j - 1] || 1;
      const u = (target - cum[j - 1]) / span;
      out.push([
        e.walk[j - 1][0] + (e.walk[j][0] - e.walk[j - 1][0]) * u,
        e.walk[j - 1][1] + (e.walk[j][1] - e.walk[j - 1][1]) * u,
      ]);
    }
  });
  return out;
}

/** Rotate so the first point is the one nearest 12 o'clock from the centroid,
 *  and force a common winding. Without this MorphSVG has to find the pairing
 *  itself and can settle on one that twists the shape inside out. */
function orient(pts) {
  let ring = signedArea(pts) < 0 ? [...pts].reverse() : [...pts];
  const [cx, cy] = centroid(ring);
  let best = 0;
  let bestAngle = Infinity;
  ring.forEach(([x, y], i) => {
    // atan2 measured from straight up, wrapped to [0, 2pi)
    let a = Math.atan2(x - cx, -(y - cy));
    if (a < 0) a += Math.PI * 2;
    if (a < bestAngle) {
      bestAngle = a;
      best = i;
    }
  });
  return [...ring.slice(best), ...ring.slice(0, best)];
}

const toPath = (pts) =>
  `M${pts.map(([x, y]) => `${+x.toFixed(2)},${+y.toFixed(2)}`).join("L")}Z`;

/** Same point count, all collapsed onto one spot — a spare actor that shrinks
 *  into its partner instead of lingering as a ghost duplicate. */
const collapsed = (pts) => {
  const [cx, cy] = centroid(pts);
  return toPath(Array.from({ length: pts.length }, () => [cx, cy]));
};

const out = [];
const meta = [];

/** Normalise a raw polygon (every vertex a corner) the same way as the assets. */
const fromPolygon = (pts) => orient(resample(pts, pts.map(() => true), POINTS));

/** Pad a shape list out to four actors, the spares collapsed onto `anchor`. */
function toActors(shapes, anchor = shapes[0]) {
  const padded = [...shapes];
  while (padded.length < 4) padded.push(anchor);
  return padded.map((s, i) => (i < shapes.length ? toPath(s) : collapsed(anchor)));
}

function emit(name, actors, note) {
  out.push(
    `/** ${note} */\nexport const ${name}: readonly [string, string, string, string] = [\n` +
      actors.map((d) => `  "${d}",`).join("\n") +
      `\n];\n`,
  );
}

// ---- the four lifted identities -------------------------------------------
for (const { file, name } of IDENTITIES) {
  const svg = await readFile(path.join(SRC, file), "utf8");
  const ds = [...svg.matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);

  const shapes = ds.map((d) => {
    const { pts, corner } = flatten(d);
    return orient(resample(pts, corner, POINTS));
  });

  emit(name, toActors(shapes), `${file} — ${shapes.length} shape(s)`);
  meta.push(`${file.padEnd(22)} ${shapes.length} shape(s) -> ${POINTS} anchors each`);
}

// ---- procedural in-between keyframes --------------------------------------
//
// §4.4: "transition passes through a 2×2 square swarm". The reference does not
// morph identity straight to identity — it steps through plain intermediate
// shapes, which is why its transitions read as shape → shape → shape → shape
// rather than a single dissolve. These are those steps, built here so they get
// the identical anchor count, winding and start position as the lifted ones.

const rect = fromPolygon([
  [14, 50],
  [146, 50],
  [146, 110],
  [14, 110],
]);
const square = (x, y, s) => [
  [x, y],
  [x + s, y],
  [x + s, y + s],
  [x, y + s],
];
const diamond = (cx, cy, r) => [
  [cx, cy - r],
  [cx + r, cy],
  [cx, cy + r],
  [cx - r, cy],
];

const SQ = 52;
const squares = [
  square(16, 16, SQ),
  square(92, 16, SQ),
  square(16, 92, SQ),
  square(92, 92, SQ),
].map(fromPolygon);

const diamonds = [
  diamond(42, 42, 34),
  diamond(118, 42, 34),
  diamond(42, 118, 34),
  diamond(118, 118, 34),
].map(fromPolygon);

emit("RECT", toActors([rect]), "merged slab — one shape, three spares collapsed into it");
emit("SQUARES", toActors(squares), "the 2×2 swarm (§4.4)");
emit("DIAMONDS", toActors(diamonds), "swarm rotated 45°, a second step through the swarm");

meta.push(`procedural            rect / 2x2 squares / 2x2 diamonds`);

const header = `// GENERATED by scripts/build-glyphs.mjs — do not edit by hand.
//
// The four strategy identities (§4.4), lifted from docs/assets/*.svg and
// resampled to a common ${POINTS}-anchor count with matched winding and start
// position, so MorphSVG interpolates one-to-one. The raw assets range from 4 to
// 11 commands and only one of them is curved; morphing between them directly
// produces visibly faceted in-between frames.
//
// Every export is a four-actor tuple. Identities needing fewer than four shapes
// pad with collapsed copies (all anchors on one centroid) so the spare actors
// shrink away instead of sitting on screen as ghost duplicates.
//
// RECT / SQUARES / DIAMONDS are procedural in-between keyframes, not identities:
// the reference steps through plain shapes between each pair (§4.4 calls out the
// 2x2 square swarm), which is what makes its transitions read as a sequence
// rather than a single dissolve.

`;

await writeFile(OUT, header + out.join("\n"), "utf8");
console.log(meta.join("\n"));
console.log(`\nwrote ${path.relative(process.cwd(), OUT)}`);

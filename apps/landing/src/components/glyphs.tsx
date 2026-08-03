import {
  SLABS,
  BLOCKS,
  SEGMENTS,
  PENTAGONS,
  RECT,
  SQUARES,
  DIAMONDS,
} from "@/components/glyph-paths";

/**
 * Red glyph system — spec §4.4, reference 0:105–0:215.
 *
 * Four identity shapes, one per strategy panel, lifted from the reference's own
 * 160×160 SVGs (docs/assets/*.svg) and normalised by scripts/build-glyphs.mjs
 * to a common 80-anchor count with matched winding and start position — without
 * that, morphing a 4-command pentagon into an 8-cubic semicircle makes MorphSVG
 * invent points along straight edges and the in-betweens come out faceted.
 *
 * The identities are only the resting states. The reference does NOT morph one
 * straight into the next: each hand-off steps through plain intermediate
 * shapes, which is why it reads as shape → shape → shape → shape rather than a
 * single dissolve. §4.4 names one of them outright ("transition passes through
 * a 2×2 square swarm"), and the reference's own frames show a single merged
 * rectangle on the way out of Private Equity and a four-square swarm — plain
 * squares, not chamfered blocks — through Direct Lending.
 *
 * Every keyframe is a four-actor tuple. Identities needing fewer than four
 * shapes pad with collapsed copies (all 80 anchors on one centroid), so a spare
 * actor shrinks into its partner rather than lingering as an offset ghost.
 */

export type Keyframe = readonly [string, string, string, string];

/** Resting state per panel. */
export const GLYPH_IDENTITIES: Keyframe[] = [SLABS, BLOCKS, SEGMENTS, PENTAGONS];

/**
 * Steps taken across each boundary, in order, ending on the next identity.
 * Boundary i runs from identity i to identity i+1.
 */
export const GLYPH_CHAINS: Keyframe[][] = [
  // Two slabs merge to a single bar, the bar breaks into the swarm, the swarm
  // squares off into the chamfered blocks.
  [RECT, SQUARES, BLOCKS],
  // Blocks loosen back into the swarm, the swarm pivots, then closes into the
  // circle segments.
  [SQUARES, DIAMONDS, SEGMENTS],
  // Segments flatten to a bar, split, then settle as the stacked pentagons.
  [RECT, SQUARES, PENTAGONS],
];

/** Group transform at each resting state — the segments "rotate as they
 *  travel" (§4.4). */
export const GLYPH_POSE = [
  { rotate: 0, scale: 1 },
  { rotate: 0, scale: 1 },
  { rotate: 180, scale: 0.95 },
  { rotate: 0, scale: 1 },
];

export const GLYPH_ACTORS = [0, 1, 2, 3] as const;

/**
 * The fixed actor layer (z 20). `darken` is how the reference composites it —
 * it is on the source SVG's own group — and it is what makes the grey display
 * text read as dark red where the two overlap rather than simply covering it.
 */
export function GlyphLayer() {
  return (
    <div
      data-glyph-layer
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-20 grid place-items-center mix-blend-darken"
    >
      <svg
        data-glyph-svg
        viewBox="0 0 160 160"
        // 44vw: measured 837px across on a 1920 reference frame. The old
        // min(52vh,38vw) resolved to ~26vw, so the glyph read as an accent
        // rather than the thing the panel is built around.
        className="h-[min(78vh,44vw)] w-[min(78vh,44vw)] overflow-visible"
      >
        <g data-glyph-group style={{ transformOrigin: "80px 80px" }}>
          {GLYPH_ACTORS.map((i) => (
            <path
              key={i}
              data-glyph-actor={i}
              d={GLYPH_IDENTITIES[0][i]}
              fill="var(--red)"
            />
          ))}
        </g>
      </svg>
    </div>
  );
}

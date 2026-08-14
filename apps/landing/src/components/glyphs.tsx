// The strategy glyph is played by a small cast of geometric actors inside one
// 160×160 stage, mirroring the reference (docs/assets/reference.mp4 and the
// frame-by-frame notes in strat-animation-better-described/Animations.md):
//
//   - four <polygon> actors cover every straight-edged state (squares, bars,
//     slabs, chamfered blocks, pentagons). Each state is authored with the
//     same six points in the same clockwise order, so a plain attribute tween
//     produces exactly the described motion — corners chamfer or straighten
//     because individual points travel, never because a path resamples.
//   - one <rect> actor plays the square↔circle beat (corner radius 0 → 50%).
//   - two semicircle <path> actors play the circle split, driven purely by
//     transforms (scale / translate / rotate about the shared chord centre).
//
// Actors outside their scene are hidden; swaps happen at states where the
// incoming cast covers the outgoing cast exactly, so cuts are invisible.

/** 6-point clockwise polygon for a rectangle, with top/bottom edge midpoints. */
const rect6 = (x1: number, y1: number, x2: number, y2: number) => {
  const xm = (x1 + x2) / 2;
  return `${x1},${y1} ${xm},${y1} ${x2},${y1} ${x2},${y2} ${xm},${y2} ${x1},${y2}`;
};

export const GLYPH = {
  // — entry (Animations 1–2): stacked column → offset steps → slabs
  stackTop: rect6(60, 40, 100, 80),
  stackBot: rect6(60, 80, 100, 120),
  stepTop: rect6(80, 40, 160, 80),
  stepBot: rect6(0, 80, 80, 120),
  slabTop: "0,0 80.8,0 160,39.3 160,79.9 80.8,80.1 0,39.3",
  slabBot: "0,80.1 80.8,80.1 160,119.4 160,160 80.8,160 0,119.4",

  // — Animation 3: slabs contract/straighten into separated rectangles
  sepTop: rect6(0, 0, 80, 30),
  sepBot: rect6(80, 120, 160, 150),

  // — Animation 4: rectangles converge vertically into one full-width bar
  barLeft: rect6(0, 65, 80, 95),
  barRight: rect6(80, 65, 160, 95),

  // — Animation 5 end / 9 end / 13 start: the shared centre square
  square: rect6(65, 65, 95, 95),

  // — Animation 6: quadrants of the square → spread 2×2 grid
  quadTL: rect6(65, 65, 80, 80),
  quadTR: rect6(80, 65, 95, 80),
  quadBL: rect6(65, 80, 80, 95),
  quadBR: rect6(80, 80, 95, 95),
  gridTL: rect6(51, 51, 73, 73),
  gridTR: rect6(87, 51, 109, 73),
  gridBL: rect6(51, 87, 73, 109),
  gridBR: rect6(87, 87, 109, 109),

  // — Animation 7 end: the direct-lending blocks (top-left and bottom-right
  //   corners chamfered; columns read as two diagonal bands)
  blockTL: "42.95,0 79.95,0 79.95,39.27 39.58,80.12 0,79.88 0,39.27",
  blockTR: "122.95,0 159.95,0 159.95,39.27 119.58,80.12 80,79.88 80,39.27",
  blockBL: "42.95,80.12 80,80.12 80,119.39 39.58,160 0.05,160 0.05,119.39",
  blockBR: "122.95,80.12 160,80.12 160,119.39 119.58,160 80.05,160 80.05,119.39",

  // — Animation 8 end: staggered diagonal cluster (a 2×2 lattice sheared by
  //   basis vectors ≈ (25.3, 8.3) and (8.8, 24.8), measured off the reference)
  clusterTL: rect6(56, 56.5, 70, 70.5),
  clusterTR: rect6(81.3, 64.8, 95.3, 78.8),
  clusterBL: rect6(64.8, 81.3, 78.8, 95.3),
  clusterBR: rect6(90, 89.5, 104, 103.5),

  // — Animation 13: square halves → parted rectangles → pentagon peaks
  halfTop: rect6(65, 65, 95, 80),
  halfBot: rect6(65, 80, 95, 95),
  splitTop: rect6(65, 57.5, 95, 72.5),
  splitBot: rect6(65, 87.5, 95, 102.5),
  pentTop: "0,28.26 80,0 160,28.26 160,80 80,80 0,80",
  pentBot: "0,108.26 80,80 160,108.26 160,160 80,160 0,160",

  // — disc actor (Animations 10 / 12): square ↔ circle via corner radius.
  //   The circle is slightly larger than the square, per the reference.
  discSquare: { x: 65, y: 65, width: 30, height: 30, rx: 0 },
  discCircle: { x: 59, y: 59, width: 42, height: 42, rx: 21 },

  // — semicircle actors (Animations 11 / 12), authored at circle size r=21
  //   with the chord on y=80; every state beyond that is a transform.
  semiRadius: 21,
  semiTopD: "M59,80 A21,21 0 0 1 101,80 Z",
  semiBotD: "M101,80 A21,21 0 0 1 59,80 Z",
} as const;

const HIDDEN = { opacity: 0, visibility: "hidden" } as const;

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
        className="h-[min(62vh,78vw)] w-[min(62vh,78vw)] overflow-visible md:h-[min(78vh,44vw)] md:w-[min(78vh,44vw)]"
      >
        <g data-glyph-group style={{ transformOrigin: "80px 80px" }}>
          <polygon data-glyph-poly="0" points={GLYPH.slabTop} fill="var(--red)" />
          <polygon data-glyph-poly="1" points={GLYPH.slabBot} fill="var(--red)" />
          <polygon
            data-glyph-poly="2"
            points={GLYPH.quadBL}
            fill="var(--red)"
            style={HIDDEN}
          />
          <polygon
            data-glyph-poly="3"
            points={GLYPH.quadBR}
            fill="var(--red)"
            style={HIDDEN}
          />
          <rect
            data-glyph-disc
            {...GLYPH.discSquare}
            fill="var(--red)"
            style={HIDDEN}
          />
          <path
            data-glyph-semi="t"
            d={GLYPH.semiTopD}
            fill="var(--red)"
            style={HIDDEN}
          />
          <path
            data-glyph-semi="b"
            d={GLYPH.semiBotD}
            fill="var(--red)"
            style={HIDDEN}
          />
        </g>
      </svg>
    </div>
  );
}

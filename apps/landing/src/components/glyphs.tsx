import {
  SLABS,
  BLOCKS,
  SEGMENTS,
  PENTAGONS,
  RECT,
  SQUARES,
  DIAMONDS,
} from "@/components/glyph-paths";


export type Keyframe = readonly [string, string, string, string];
export const GLYPH_IDENTITIES: Keyframe[] = [SLABS, BLOCKS, SEGMENTS, PENTAGONS];

export const GLYPH_CHAINS: Keyframe[][] = [
  [RECT, SQUARES, BLOCKS],
  [SQUARES, DIAMONDS, SEGMENTS],
  [RECT, SQUARES, PENTAGONS],
];

export const GLYPH_POSE = [
  { rotate: 0, scale: 1 },
  { rotate: 0, scale: 1 },
  { rotate: 180, scale: 0.95 },
  { rotate: 0, scale: 1 },
];

export const GLYPH_ACTORS = [0, 1, 2, 3] as const;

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

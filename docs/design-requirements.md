# Testing123 Landing — Design Requirements

**Reference:** [tresmarescapital.com/en](https://www.tresmarescapital.com/en) (Awwwards SOTD).
**Goal:** replicate its color system, motion language, and signature interactions to pixel perfection on the Testing123 landing page. Once the theme is locked, the app (`apps/web`) inherits an inferred version of it.
**Source of truth:** `docs/screen-recording.mp4` — 35s full-page scroll, 1080p60. Frame-level timeline in §2. All timings below were measured from it.

**Ground rule (revised):** this is a demo build for a task assignment — it will never ship to production or be publicly hosted. On that basis we **will lift visual assets** (imagery, textures, the hero landscape art, silhouettes, photos) from the reference where recreation would cost fidelity; the user sources and supplies these (list in §10). Copy/text content is still Testing123's own, and the demo-only scope is the explicit justification — if this ever moves toward anything public, every lifted asset gets replaced first.

---

## 1. Design Tokens

> Provisional values eyeballed from screenshots/frames; each gets **eyedropper-verified** before we call anything pixel-perfect. Tokens live in `globals.css` under `@theme`.

### Color

| Token | Value (provisional) | Usage |
|---|---|---|
| `--color-red` | `#EC0000` | The signature red: glyphs, cursor, accent spans, stat numerals |
| `--color-red-deep` | `#D40000` | Glyph overlap moments |
| `--color-paper` | `#FAFAF7` | Primary background (warm off-white, *not* pure white) |
| `--color-concrete` | `#CBCBC9` | Strategy-section light gray band |
| `--color-concrete-deep` | `#9A9A98` | Strategy-section dark gray band (bands stack per §4.4) |
| `--color-ink` | `#2E3138` | Headings/body — dark warm charcoal, never `#000` |
| `--color-ink-muted` | `#9C9C9A` | Kickers, inactive nav, captions, knocked-back display text |
| `--color-hairline` | `#E4E4E1` | 1px card borders, stat separators, section rules |

Notes: stat cards white with **1px hairline, no shadow, no radius**; nav state = color only; links are ink with thin offset underline; large display text inside strategy sections is *gray* (`--color-ink-muted`-ish at display size), knocked over the red glyphs.

### Typography

| Role | Reference look | Free stand-in (via `next/font/google`) — used unless lifted WOFF2s are supplied (§10) |
|---|---|---|
| Grotesque sans — everything | Neue Haas Grotesk / Helvetica Now: tight tracking, large solid headlines | **Archivo** (variable), tracking `-0.02em`…`-0.04em` at display sizes |
| Didone serif — stat numerals only | High-contrast serif ("2014", "4 – 75", "+3.500") | **Playfair Display** |

Scale (desktop): hero display ~`clamp(4rem, 8vw, 7rem)`; section headlines ~`clamp(2.5rem, 4.5vw, 4rem)`, weight 500–600, line-height 1.1, centered, `text-balance`; strategy display text ~`clamp(4rem, 9vw, 8rem)` gray; serif numerals ~`clamp(3.5rem, 6vw, 5.5rem)` weight 400 (note the European decimal style: `+3.500` = 3,500); kicker `0.875rem` muted; body `1.0625–1.125rem`, lh 1.5, max ~`34ch`.

Hero headline is **staircase-indented**: each line indents further right (`Drive / to / grow` pattern — ours e.g. `Learn / to / test`). Mixed-color headline pattern (red span inline in ink headline) appears once mid-page ("We join forces with **Banco Santander**…" → ours: "Know **what to test** before you see a line of code").

### Space & Geometry

- Full-viewport (`100dvh`) staged panels; content in the center ~60% with dramatic margins.
- Radius 0 everywhere; only cursor discs are circles.
- Z-layers: `0` section bg/bands → `10` silhouettes & media → `20` red glyphs → `30` text content → `40` fixed nav → `50` cursor.
- Fixed top nav: wordmark left, menu links center-right, solid dark CTA block flush top-right corner.

---

## 2. Video Timeline Map (reference for build & QA)

| Time | Section | What happens |
|---|---|---|
| 0:00–0:04 | Hero | "Drive to grow" over grayscale mountain; idle ambient drift; scroll starts mountain/headline parallax |
| 0:04–0:055 | Intro headline | Ghost-reveal headline over the mountain's fading tail |
| 0:055–0:09 | Stats | Sticky left text; 2×3 stat cards slide through, right column faster |
| 0:09–0:105 | Strategies headline | Ghost-reveal, centered |
| 0:105–0:14 | Strategy: Private Equity | Gray bands + botanical silhouette + red slab glyphs + gray display text |
| 0:14–0:16 | Strategy: Direct Lending | Glyph morphs via 2×2 squares → hex cluster; silhouette & bands swap |
| 0:16–0:19 | Strategy: Fund of Funds | Glyph = circle segments (pie/pac-man forms) rotating as they travel |
| 0:19–0:215 | Strategy: Fund Financing | Glyph = pentagon/house blocks; thistle silhouette |
| 0:215–0:265 | Partner + carousel | Ghost-reveal mixed-color headline; polaroid arc wheel rotates left with scroll |
| 0:265–0:29 | Map | Cards scatter upward; light-gray Europe map fades in; red location dots pop in |
| 0:29–0:32 | Team | Ghost-reveal headline; B/W portrait grid slides up; hover = red "LinkedIn" cursor disc; caption above hovered portrait |
| 0:32–0:35 | Footer | Ghost-reveal closing headline, contact link, photo strip, social icons, legal row |

---

## 3. Recurring Motion Patterns (the house style)

These repeat across sections — build once, reuse:

1. **Ghost-reveal headline** — every section headline enters at ~5% opacity, translated down ~60px, and scrubs to full opacity/position as the section arrives. Visible at 0:04, 0:09, 0:22, 0:295, 0:325. One component (`GhostHeadline`), scrub-linked, per-line stagger ~80ms.
2. **Scrub everything** — all motion is scroll-scrubbed (reverses perfectly on scroll-up), except idle ambients and cursor.
3. **Layered speeds** — any section with depth runs 2–3 layers at different scroll multipliers (hero mountain vs headline; stat columns; strategy bands vs glyphs vs silhouettes).
4. **Idle ambient** — hero landscape (and subtly, the glyphs) drift slowly even with no input: ±6–10px translate/scale loops, 8–14s periods, `sine.inOut` yoyo.

---

## 4. Section Specs

### 4.1 Hero — mountain landscape, idle + parallax

**Reference:** grayscale mountain/clouds artwork fills the viewport under a white content frame; staircase headline left, kicker paragraph right-center, scroll hint bottom-left.

- Landscape as 2–3 stacked layers (mountain far, mountain near, cloud/haze) for true depth — see §10 assets; single-image fallback: subtle `scale(1.05)` slow drift.
- **Idle:** layers drift independently (cloud layer x-drift ~20px/12s; mountain scale 1.0→1.03/10s, yoyo, `sine.inOut`).
- **On scroll:** mountain layers translate up at ~0.4×/0.6× scroll speed while headline exits at 1× and the intro headline ghost-reveals over it — the mountain visibly *rises past* the text (0:035–0:05).
- Headline staircase indent steps ~`0.6em` per line.

### 4.2 Custom cursor

- **Dot:** ~10px solid red disc trailing the pointer. GSAP `quickTo`, `duration ~0.35–0.45`, `ease: "power3"`.
- **Label disc:** inflates to ~72–96px with centered white uppercase 11px letterspaced label. Trails slightly more than the dot.
- States via `data-cursor` + `data-cursor-label` on targets — labels observed in reference: **DRAG** (carousel), **VIEW** (strategy panels), **LinkedIn** (team portraits); plain ~40px inflate for links/buttons.
- Scale transitions `0.3s power2.out`, label fades in ~60ms behind the disc. `cursor: none` only while a custom state is active.
- **Touch/coarse pointers: absent entirely** (`pointer: fine` gate, no listeners).

Acceptance: no visible catch-up lag >150ms at 120Hz; transforms only; exits cleanly at viewport edge.

### 4.3 Stats — differential-speed columns

**Reference (0:055–0:09):** sticky left text block ("Founded in 2014…" + underlined link); right side, **two columns × three cards** slide vertically, right column ~1.5–1.7× faster, cards overlapping as they pass.

- Section ~`250vh`, inner viewport sticky; both columns driven by **one** ScrollTrigger (two triggers = jitter).
- Cards: white, hairline border, radius 0, very tall; **serif red numeral top-left, sans label pinned bottom-left**, the emptiness between is the design.
- Six stats, European number formatting (`+3.500` style). Testing123 mapping: `2026` founded · `4` testing libraries · `+1.000` cases generated · `+100` components pasted · `0` lines shown pre-predict · `+60` concepts taught.
- Tiny red `•` accent parallaxes at a third speed (~0.8×).

Acceptance: columns settle baseline-aligned; perfect scroll-up mirror; single trigger.

### 4.4 Strategy panels — gray bands, silhouettes, red glyph system

**Reference (0:105–0:215):** four sub-sections (we map to Testing123's four pillars, e.g. *Paste Anything / Predict First / Reveal On Demand / Switch Libraries*). Each has: left sidebar list (active item ink, rest muted), huge gray display text, botanical silhouette, right-edge stat stack with hairline separators, small body block + "Know more" link bottom-left.

The star: **the red glyph system** — *not* one soft blob. Each sub-section owns a distinct angular red identity shape:

| Sub-section | Glyph (reference) |
|---|---|
| 1 | Two broad chamfered slabs, offset diagonally |
| 2 | Cluster of chamfered hexagon blocks (transition passes through a 2×2 square swarm) |
| 3 | Circle segments — pie/pac-man forms that rotate as they travel |
| 4 | Pentagon "house/arrow" blocks stacked |

- One fixed SVG actor layer (z 20) carries the glyphs; **GSAP MorphSVG** morphs between identity shapes scrubbed across each sub-section boundary, with simultaneous translate/scale/rotate repositioning. Shapes are angular — draw keyframe paths with matched point counts; segments that split (2×2 swarm, pie pieces) are 3–4 sub-paths choreographed together.
- Glyphs sit **over** silhouette/bands, **under** the gray display text (text knocks over red — verify vs blend-mode in build).
- Background is 2–3 horizontal gray bands (`--color-concrete`, `--color-concrete-deep`, paper) sliding at different speeds as sub-sections hand off — this is the "sections parallaxing into one another" effect.
- Each sub-section has its own grayscale botanical silhouette (dry flower / dandelion / seed head / thistle) parallaxing at ~0.9×.
- Whole zone is `data-cursor="view"`.

Acceptance: scrub-reversible morphs, no point-popping; 60fps with 4× CPU throttle; band handoffs land exactly on sub-section boundaries.

### 4.5 Circular carousel → map handoff

**Reference (0:215–0:29):** ghost-reveal headline, then a polaroid arc-wheel (9–11 tilted photo cards, caption under the crown card) rotating **left** as you scroll; at section end the cards **scatter/fly upward** and a light-gray Europe map fades in beneath, red office dots popping in.

- Cards on a circle, radius ~`0.9 × vw`, center far below viewport — only the top arc visible. Single rotating parent, scrubbed ~60–80° across a pinned ~`250vh` section; per-card seeded tilt ±8°.
- Caption (muted gray) belongs to whichever card crests center; crossfade captions on handoff.
- **Exit:** cards fling upward with stagger (still scrubbed), map crossfades in, dots pop `scale 0→1` `back.out` with ~80ms stagger.
- Zone is `data-cursor="drag"`; stretch: Draggable + Inertia sharing the rotation proxy.
- Testing123 mapping: cards = testing-library/framework tiles (Jest, Vitest, RTL, Playwright, Cypress…) with a "supported stack" map-equivalent or constellation as the handoff target (or lift the map per §10 and pin our own dots).

Acceptance: one rotating parent (no per-card tweens per frame); captions never upside-down; scatter reverses on scroll-up.

### 4.6 Team grid

**Reference (0:29–0:32):** ghost-reveal headline → full-width B/W portrait row slides up; hovering a portrait shows the red cursor disc labeled **LinkedIn** and a name/role caption above the portrait.

- Portraits desaturated (`grayscale(1)`), edge-to-edge columns, hairline gaps.
- Row slides up at ~1.2× while headline exits — brief overlap moment.
- Hover: caption (role muted, name ink) fades in above; `data-cursor-label="LinkedIn"`.
- Testing123 mapping: "the team" can be tongue-in-cheek (the four testing libraries as headshots, or contributors).

### 4.7 Footer

**Reference (0:32–0:35):** ghost-reveal closing headline ("The opportunity to create, grow, and look ahead" → ours: "Ready to know what to test?"), underlined contact link, strip of 4–5 small photos, two circular icon buttons, hairline-separated legal row.

---

## 5. Motion System Foundation

- **Lenis**: `lerp: 0.1`, synced to GSAP ticker (`lenis.on('scroll', ScrollTrigger.update)` + `gsap.ticker.add`).
- **ScrollTrigger**: every scroll effect is a scrubbed timeline (`scrub: true`–`1`); snapping only where the reference snaps (hero→intro, section headlines): `snap` duration `0.8`, `power2.inOut`.
- **Easings**: `power2/3.out` entrances; `power1.inOut` scrubs; `back.out` map dots; `sine.inOut` idles.
- **House rule**: only `transform`/`opacity` animate on scroll. `will-change` is GSAP's job, not ours.

## 6. Input Modes & Responsiveness

- Coarse pointers: no cursor; carousel drag-first; columns/bands work unchanged (scroll-driven); Lenis native touch.
- Mobile: stat columns → single column, alternating offsets; carousel radius shrinks (~3 visible cards); glyphs scale up and bleed off-canvas; staircase indent collapses to left-align at `sm`; type via `clamp()`.
- Short viewports (`max-height: 700px`): trim panel padding before type.

## 7. Accessibility

- `prefers-reduced-motion`: native scroll, no snap, glyphs static per section (opacity crossfades), carousel → static grid, idle ambients off, cursor default. First-class mode, built alongside.
- All cursor targets keyboard-focusable, red 2px offset `:focus-visible` rings; keyboard scroll passes through pinned regions.
- Red-on-paper is AA for large text only — body stays ink. Gray display text on concrete needs a contrast check (it's decorative display, but verify).

## 8. Performance Budget

- 60fps scroll mid-tier; no long tasks >50ms during scroll; CLS 0 (layout shift breaks ScrollTrigger).
- Images `next/image`, AVIF/WebP, explicit dimensions; hero layers preloaded; silhouettes/portraits lazy.
- Glyph SVG ≤ ~12 points per keyframe path, no SVG filters.
- One Lenis instance; ScrollTrigger refresh debounced on resize.

## 9. Stack

| Package | Why |
|---|---|
| `gsap` | ScrollTrigger (scrub/pin/snap), MorphSVG (glyphs — free since 3.13), `quickTo` (cursor), Draggable+Inertia (carousel stretch) |
| `lenis` | Smooth-scroll layer; `lenis/react` binding |
| Fonts | `next/font` — Google stand-ins or lifted WOFF2s via `next/font/local` |

Not installed: `motion` (one animation system only), extra scroll libs, canned cursor/carousel components.

## 10. Assets Needed (user supplies — lifted from reference, demo-only)

Grab via DevTools → Network → Img (or right-click where possible) at the largest served size. WordPress serves originals under `/wp-content/uploads/`. Drop everything in `docs/assets/` (any names — I'll sort, rename, and optimize into the app):

1. **Hero landscape** — the grayscale mountain/clouds artwork. *If it ships as separate layers (check for 2–3 stacked images/PNGs in Network), grab all layers — that unlocks true idle parallax. If it's one flat image, grab that.*
2. **Botanical silhouettes ×4** — the black dried-flower/dandelion/seed-head/thistle images from the strategy sections (transparent PNGs most likely).
3. **Carousel photos** — the ~9–11 country polaroid images.
4. **Europe map** — the light-gray map graphic (may be inline SVG — if so, copy the `<svg>` outerHTML into a file; SVG beats PNG here).
5. **Team portraits** — a handful of the B/W portraits (4–6 is enough; we tile).
6. **Footer photo strip** — the 4–5 small interior shots.
7. **Fonts (optional but big for pixel-perfection)** — DevTools → Network → Font: the WOFF2 files (likely a Neue Haas Grotesk variant + a Didone serif). With them we use `next/font/local`; without, the Google stand-ins from §1.
8. ~~Screen recording~~ — already have it (`docs/screen-recording.mp4`).

Not needed: their logo, copy, favicons, or any JS/CSS — behavior is rebuilt from scratch per this spec.

## 11. File Plan

```
apps/landing/src/
  components/
    smooth-scroll.tsx     Lenis provider + GSAP ticker sync
    cursor.tsx            custom cursor (pointer-fine only)
    ghost-headline.tsx    recurring ghost-reveal headline
    hero.tsx              landscape layers, idle + parallax, staircase headline
    stats-columns.tsx     sticky text + differential columns
    strategy-panels.tsx   bands + silhouettes + sidebar + stat stacks
    glyphs.tsx            fixed SVG actor + MorphSVG timeline
    carousel.tsx          arc wheel + scatter-to-map handoff
    team-grid.tsx         portraits + hover captions
    footer.tsx            closing headline + strip + legal
  lib/
    gsap.ts               registerPlugin + defaults
    scroll.ts             shared ScrollTrigger/snap helpers
  app/
    layout.tsx            fonts + SmoothScroll + Cursor + nav
    page.tsx              section sequence
public/ (landing)         optimized lifted assets
```

## 12. Build Order

1. **Foundation** — tokens, fonts, Lenis+GSAP wiring, panel skeleton with snap.
2. **Cursor** — self-contained, instantly demoable.
3. **Hero** — landscape idle + parallax (needs asset #1).
4. **Ghost-headline** component — unlocks every section's entrance.
5. **Stats columns**.
6. **Strategy panels** — bands/silhouettes first, then the glyph morph timeline (hardest to perfect).
7. **Carousel → map**.
8. **Team + footer**.
9. **Polish pass** — eyedropper verification, frame-by-frame timing match against `screen-recording.mp4`, reduced-motion audit, perf profiling.

Each step lands demoable on `localhost:3000` before the next begins.

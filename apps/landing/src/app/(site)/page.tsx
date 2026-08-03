import { Carousel } from "@/components/carousel";
import { Footer } from "@/components/footer";
import { GhostHeadline } from "@/components/ghost-headline";
import { TeamGrid } from "@/components/team-grid";
import { Hero } from "@/components/hero";
import { StatsColumns } from "@/components/stats-columns";
import { StrategyPanels } from "@/components/strategy-panels";

/**
 * Panel sequence per docs/design-requirements.md §2. Sections below the
 * hero are placeholders — each gets replaced by its real component as the
 * build order (§12) progresses. [data-panel] marks snap points.
 */
export default function Home() {
  return (
    <main>
      <Hero />

      {/* Background is deliberately transparent: the hero landscape parallaxes
          down over this panel and has to show through. */}
      <section
        data-panel
        className="relative z-10 grid h-dvh place-items-center"
      >
        <GhostHeadline
          kicker="About Testing123"
          text="A learning-first guide to what you should test — before you see a single line of test code."
          className="max-w-4xl px-6 text-center text-[clamp(2rem,3.98vw,5rem)] leading-tight font-medium tracking-tight"
        />
      </section>

      <StatsColumns />

      {/* Strategies headline (§2, 0:09–0:105) — the entrance for the strategy
          panels below, on paper before the grey bands start. */}
      <section
        data-panel
        className="relative z-10 grid h-dvh place-items-center"
      >
        <GhostHeadline
          kicker="How it works"
          text="Our four steps are prediction-first, turning any component you paste into the test cases you should write"
          className="max-w-5xl px-6 text-center text-[clamp(2rem,3.98vw,5rem)] leading-tight font-medium tracking-tight"
        />
      </section>

      <StrategyPanels />

      {/* The mixed-colour headline (§1) lives INSIDE Carousel — the reference
          keeps it in the same frame as the arc and the body copy. */}
      <Carousel />

      <TeamGrid />

      <Footer />
    </main>
  );
}

import { Carousel } from "@/components/carousel";
import { Footer } from "@/components/footer";
import { GhostHeadline } from "@/components/ghost-headline";
import { TeamGrid } from "@/components/team-grid";
import { Hero } from "@/components/hero";
import { StatsColumns } from "@/components/stats-columns";
import { StrategyPanels } from "@/components/strategy-panels";

export default function Home() {
  return (
    <main>
      <Hero />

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

      <section
        data-panel
        id="how-it-works"
        className="relative z-10 grid h-dvh place-items-center"
      >
        <GhostHeadline
          kicker="How it works"
          text="Our four steps are prediction-first, turning any component you paste into the test cases you should write"
          className="max-w-5xl px-6 text-center text-[clamp(2rem,3.98vw,5rem)] leading-tight font-medium tracking-tight"
        />
      </section>

      <StrategyPanels />
      <Carousel />

      <TeamGrid />

      <Footer />
    </main>
  );
}

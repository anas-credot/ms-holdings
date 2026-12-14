import { GlowField } from "@/components/glow-field";
import { HomeEntities } from "@/components/home-entities";
import { HomeFaq } from "@/components/home-faq";
import { HomeFlow } from "@/components/home-flow";
import { HomeHero } from "@/components/home-hero";
import { HomeFilm } from "@/components/home-film";
import { HomeInsights } from "@/components/home-insights";
import { HomeProcess } from "@/components/home-process";
import { HomeReach } from "@/components/home-reach";
import { HomeTestimonials } from "@/components/home-testimonials";

export default function HomePage() {
  return (
    <main>
      <HomeFlow>
        <HomeHero />
      </HomeFlow>
      <div>
        <GlowField />
        <HomeEntities />
        <HomeProcess />
        <HomeReach />
        <HomeTestimonials />
        <HomeFilm />
        <HomeInsights />
        <HomeFaq />
      </div>
    </main>
  );
}

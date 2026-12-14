import { GlowField } from "@/components/glow-field";
import { HomeEntities } from "@/components/home-entities";
import { HomeFlow } from "@/components/home-flow";
import { HomeHero } from "@/components/home-hero";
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
        <HomeTestimonials />
      </div>
    </main>
  );
}

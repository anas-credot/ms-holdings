import Image from "next/image";
import { HomeHeroLink } from "@/components/home-hero-link";
import { HomeHeroTitle } from "@/components/home-hero-title";

export function HomeHero() {
  return (
    <section className="home-hero relative h-svh overflow-hidden">
      <div className="home-hero-scene">
        <HomeHeroTitle />
        <Image
          src="/images/home-hero-burj-khalifa-cutout.webp"
          alt=""
          width={1242}
          height={2076}
          loading="eager"
          fetchPriority="high"
          draggable={false}
          sizes="(min-aspect-ratio: 3/2) 36vw, (min-aspect-ratio: 1/1) 54vw, 100vw"
          className="home-hero-tower"
        />
      </div>
      <div className="home-hero-cta">
        <HomeHeroLink />
      </div>
    </section>
  );
}

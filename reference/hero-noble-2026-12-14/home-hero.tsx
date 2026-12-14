import Image from "next/image";
import { HomeHeroLink } from "@/components/home-hero-link";
import { HomeHeroTitle } from "@/components/home-hero-title";

export function HomeHero() {
  return (
    <section className="home-hero relative isolate h-svh">
      <div className="home-hero-scene">
        <div className="home-hero-photo">
          <Image
            data-still
            src="/images/home-hero-burj-khalifa-night.jpg"
            alt=""
            fill
            preload
            fetchPriority="high"
            draggable={false}
            sizes="(max-aspect-ratio: 16/9) 178vh, 100vw"
            className="home-hero-img"
          />
          <i data-still aria-hidden="true" className="home-hero-shade" />
        </div>
        <div className="home-hero-meta">
          <ul>
            <li>Capital</li>
            <li>Advisory</li>
            <li>Technology</li>
          </ul>
          <p>Managing a diverse portfolio, driving growth, innovation, and lasting impact.</p>
        </div>
        <HomeHeroTitle />
      </div>
      <div className="home-hero-cta">
        <HomeHeroLink />
      </div>
    </section>
  );
}
